package com.gavix.identity.api;

import java.time.Duration;
import java.util.List;
import java.util.Map;
import com.gavix.identity.domain.AccountPrincipal;
import com.gavix.identity.infrastructure.AuthRateLimiter;
import com.gavix.identity.infrastructure.OAuthFlow;
import com.gavix.identity.infrastructure.OAuthProviders;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
public class WebOAuthController {
    private final OAuthProviders providers;
    private final OAuthFlow flow;
    private final AuthRateLimiter limits;
    public WebOAuthController(OAuthProviders providers, OAuthFlow flow, AuthRateLimiter limits) {
        this.providers=providers; this.flow=flow; this.limits=limits;
    }
    public record Provider(String id, boolean enabled) {}
    public record Start(String locale, String returnTo) {}
    @GetMapping("/providers")
    List<Provider> providers() {
        return List.of("google","github").stream().map(id -> new Provider(id,providers.enabled().contains(id))).toList();
    }
    @PostMapping("/oauth/{provider}")
    Map<String,String> start(@PathVariable String provider, @RequestBody Start input,
            @AuthenticationPrincipal AccountPrincipal principal, HttpServletRequest request, HttpServletResponse response) {
        if (!List.of("google","github").contains(provider)) throw new AuthException(404,"PROVIDER_NOT_FOUND");
        if (!providers.enabled().contains(provider)) throw new AuthException(503,"PROVIDER_NOT_CONFIGURED");
        if (principal != null) throw new AuthException(409,"ALREADY_SIGNED_IN");
        long retry = limits.acquire("oauth:"+request.getRemoteAddr(),20,Duration.ofMinutes(15));
        if (retry > 0) {
            response.setHeader("Retry-After",Long.toString(retry)); throw new AuthException(429,"RATE_LIMITED");
        }
        return Map.of("authorizationUrl",flow.startWeb(provider,input.locale(),input.returnTo(),request));
    }
}
