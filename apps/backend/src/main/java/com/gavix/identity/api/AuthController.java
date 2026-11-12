package com.gavix.identity.api;

import java.time.Duration;
import java.util.Map;
import com.gavix.identity.application.IdentityService;
import com.gavix.identity.domain.AccountPrincipal;
import com.gavix.identity.domain.UserAccount;
import com.gavix.identity.infrastructure.AccountRepository;
import com.gavix.identity.infrastructure.AuthRateLimiter;
import com.gavix.identity.infrastructure.SessionLogin;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1")
public class AuthController {
    private final IdentityService identity;
    private final SessionLogin sessions;
    private final AuthRateLimiter limits;
    private final AccountRepository accounts;
    public AuthController(IdentityService identity, SessionLogin sessions, AuthRateLimiter limits, AccountRepository accounts) {
        this.identity=identity; this.sessions=sessions; this.limits=limits; this.accounts=accounts;
    }
    private void limit(String key, int count, Duration duration, HttpServletResponse response) {
        long retry = limits.acquire(key, count, duration);
        if (retry > 0) {
            response.setHeader("Retry-After", Long.toString(retry));
            throw new AuthException(429, "RATE_LIMITED");
        }
    }
    @GetMapping("/auth/csrf")
    Map<String,String> csrf(CsrfToken token) { return Map.of("token",token.getToken(),"headerName",token.getHeaderName()); }

    public record SessionView(boolean authenticated, UserAccount.PrivateView user) {}
    @GetMapping("/auth/session")
    SessionView session(@AuthenticationPrincipal AccountPrincipal principal) {
        if (principal == null) return new SessionView(false, null);
        var user = accounts.byId(principal.id()).filter(UserAccount::active).orElse(null);
        return new SessionView(user != null, user == null ? null : user.privateView());
    }

    @PostMapping("/auth/registrations")
    ResponseEntity<AuthDtos.Message> register(@Valid @RequestBody AuthDtos.Registration input, HttpServletRequest request, HttpServletResponse response) {
        limit("register:"+request.getRemoteAddr(),5,Duration.ofHours(1),response);
        identity.register(input);
        return ResponseEntity.accepted().body(new AuthDtos.Message("CHECK_EMAIL"));
    }
    @PostMapping("/auth/sessions")
    UserAccount.PrivateView login(@Valid @RequestBody AuthDtos.Login input, HttpServletRequest request, HttpServletResponse response) {
        String ipKey="login-ip:"+request.getRemoteAddr();
        String accountKey="login-account:"+IdentityService.tokenHash(AccountRepository.normalize(input.email()));
        limit(ipKey,20,Duration.ofMinutes(15),response);
        limit(accountKey,5,Duration.ofMinutes(15),response);
        var user=identity.login(input.email(),input.password());
        sessions.establish(user,request,response);
        limits.refund(ipKey); limits.refund(accountKey);
        return user.privateView();
    }
    @DeleteMapping("/auth/session")
    ResponseEntity<Void> logout(HttpServletRequest request) {
        sessions.logout(request);
        return ResponseEntity.noContent().build();
    }
    @GetMapping("/me")
    ResponseEntity<UserAccount.PrivateView> me(@AuthenticationPrincipal AccountPrincipal principal) {
        var user=accounts.byId(principal.id()).orElseThrow(() -> new AuthException(401,"AUTHENTICATION_REQUIRED"));
        return ResponseEntity.ok().eTag(Long.toString(user.lockVersion())).body(user.privateView());
    }
    @PostMapping("/auth/verification-requests")
    ResponseEntity<AuthDtos.Message> verification(@AuthenticationPrincipal AccountPrincipal principal, HttpServletRequest request, HttpServletResponse response) {
        limit("verify-ip:"+request.getRemoteAddr(),5,Duration.ofHours(1),response);
        limit("verify-user:"+principal.id(),5,Duration.ofHours(1),response);
        identity.requestVerification(principal.id());
        return ResponseEntity.accepted().body(new AuthDtos.Message("CHECK_EMAIL"));
    }
    @PostMapping("/auth/email-verifications")
    ResponseEntity<Void> verify(@Valid @RequestBody AuthDtos.Token input, HttpServletRequest request, HttpServletResponse response) {
        limit("token:"+request.getRemoteAddr(),30,Duration.ofMinutes(1),response);
        identity.consume(input.token(),"VERIFY_EMAIL",null);
        return ResponseEntity.noContent().build();
    }
    @PostMapping("/auth/password-reset-requests")
    ResponseEntity<AuthDtos.Message> resetRequest(@Valid @RequestBody AuthDtos.ResetRequest input, HttpServletRequest request, HttpServletResponse response) {
        limit("reset:"+request.getRemoteAddr(),5,Duration.ofHours(1),response);
        identity.requestReset(input);
        return ResponseEntity.accepted().body(new AuthDtos.Message("CHECK_EMAIL"));
    }
    @PostMapping("/auth/password-resets")
    ResponseEntity<Void> reset(@Valid @RequestBody AuthDtos.Reset input, HttpServletRequest request, HttpServletResponse response) {
        limit("token:"+request.getRemoteAddr(),30,Duration.ofMinutes(1),response);
        identity.consume(input.token(),"RESET_PASSWORD",input.newPassword());
        return ResponseEntity.noContent().build();
    }
}
