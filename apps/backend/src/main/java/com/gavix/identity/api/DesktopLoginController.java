package com.gavix.identity.api;

import com.gavix.identity.application.DesktopGrants;
import com.gavix.identity.domain.AccountPrincipal;
import com.gavix.identity.domain.UserAccount;
import com.gavix.identity.infrastructure.AuthRateLimiter;
import com.gavix.identity.infrastructure.SessionLogin;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.time.Duration;
import java.util.UUID;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth/desktop")
public class DesktopLoginController {
    public record GrantRequest(String challenge,String state,UUID expectedAccountId) {}
    public record Code(String code) {}
    public record ExchangeRequest(String code,String verifier,String state) {}
    private final DesktopGrants grants;
    private final SessionLogin sessions;
    private final AuthRateLimiter limits;
    public DesktopLoginController(DesktopGrants grants,SessionLogin sessions,AuthRateLimiter limits){
        this.grants=grants;this.sessions=sessions;this.limits=limits;
    }
    @PostMapping("/grants")
    public Code grant(@AuthenticationPrincipal AccountPrincipal principal,@RequestBody GrantRequest body) {
        limit("desktop-grant:"+principal.id(),12);
        if (body.expectedAccountId() != null && !principal.id().equals(body.expectedAccountId())) {
            throw new AuthException(409, "ACCOUNT_CHANGED");
        }
        return new Code(grants.issue(principal,body.challenge(),body.state()));
    }
    @PostMapping("/exchange")
    public UserAccount.PrivateView exchange(@RequestBody ExchangeRequest body,HttpServletRequest req,HttpServletResponse res) {
        limit("desktop-exchange:"+req.getRemoteAddr(),40);
        var user=grants.exchange(body.code(),body.verifier(),body.state());
        sessions.establish(user,req,res);
        return user.privateView();
    }
    private void limit(String key,int max) {
        if(limits.acquire(key,max,Duration.ofMinutes(1))>0)throw new AuthException(429,"RATE_LIMITED");
    }
}
