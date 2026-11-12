package com.gavix.identity.api;

import java.time.Duration;
import java.util.List;
import java.util.Map;
import com.gavix.identity.infrastructure.AuthRateLimiter;
import com.gavix.identity.infrastructure.OAuthFlow;
import com.gavix.identity.infrastructure.OAuthProviders;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth/oauth2")
public class OAuthController {
    private final OAuthProviders providers;
    private final OAuthFlow flow;
    private final AuthRateLimiter limits;
    public OAuthController(OAuthProviders providers,OAuthFlow flow,AuthRateLimiter limits) {
        this.providers=providers; this.flow=flow; this.limits=limits;
    }
    @GetMapping("/providers")
    Map<String,List<String>> providers() { return Map.of("providers",providers.enabled()); }
    @PostMapping("/{provider}/authorization")
    Map<String,String> start(@PathVariable String provider,@Valid @RequestBody AuthDtos.OAuthStart input,
            HttpServletRequest request,HttpServletResponse response) {
        long retry=limits.acquire("oauth:"+request.getRemoteAddr(),20,Duration.ofMinutes(15));
        if (retry>0) {
            response.setHeader("Retry-After",Long.toString(retry)); throw new AuthException(429,"RATE_LIMITED");
        }
        return Map.of("authorizationUrl",flow.start(provider,input.link(),input.locale(),request));
    }
}
