package com.gavix.security;

import com.gavix.account.AccountException;
import com.gavix.account.AccountService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.util.List;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.authentication.logout.SecurityContextLogoutHandler;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {
    private final OAuthProviders providers;
    private final AccountService accounts;
    public AuthController(OAuthProviders providers, AccountService accounts) { this.providers = providers; this.accounts = accounts; }
    public record Provider(String id, boolean enabled) {}
    public record Session(boolean authenticated, AccountService.Account user) {}
    public record LoginRequest(String returnTo, String locale) {}
    @GetMapping("/providers") List<Provider> providers() {
        return List.of(new Provider("google", providers.enabled("google")), new Provider("github", providers.enabled("github")));
    }
    @GetMapping("/csrf") Map<String,String> csrf(CsrfToken csrf) { return Map.of("headerName", csrf.getHeaderName(), "token", csrf.getToken()); }
    @GetMapping("/session") Session session(Authentication auth) {
        if (auth == null || !(auth.getPrincipal() instanceof GavixPrincipal principal)) return new Session(false, null);
        return new Session(true, accounts.get(principal.userId()));
    }
    @PostMapping("/oauth/{provider}") Map<String,String> start(@PathVariable String provider, @RequestBody LoginRequest body,
        HttpServletRequest request, Authentication auth) {
        if (!List.of("google", "github").contains(provider)) throw new AccountException(404, "PROVIDER_NOT_FOUND");
        if (!providers.enabled(provider)) throw new AccountException(503, "PROVIDER_NOT_CONFIGURED");
        if (auth != null && auth.getPrincipal() instanceof GavixPrincipal) throw new AccountException(409, "ALREADY_SIGNED_IN");
        request.getSession().setAttribute("GAVIX_RETURN_TO", SafeReturnPath.normalize(body.returnTo(), body.locale()));
        return Map.of("authorizationUrl", "/oauth2/authorization/" + provider);
    }
    @DeleteMapping("/session") ResponseEntity<Void> logout(HttpServletRequest request, HttpServletResponse response, Authentication auth) {
        new SecurityContextLogoutHandler().logout(request, response, auth);
        return ResponseEntity.noContent().build();
    }
}
