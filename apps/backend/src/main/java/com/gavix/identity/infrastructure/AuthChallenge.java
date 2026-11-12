package com.gavix.identity.infrastructure;

import com.gavix.identity.api.AuthException;
import com.gavix.identity.application.IdentityService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class AuthChallenge {
    private final TurnstileClient client;
    private final JdbcTemplate jdbc;
    public AuthChallenge(TurnstileClient client, JdbcTemplate jdbc) { this.client = client; this.jdbc = jdbc; }

    public void require(HttpServletRequest request, String action) {
        String token = request.getHeader("X-Turnstile-Token");
        if (token == null || token.isBlank() || token.length() > 2048) throw new AuthException(403, "CHALLENGE_REQUIRED");
        client.verify(token, action, request.getRemoteAddr());
        // Siteverify redemption is eventually consistent. The DB unique key closes concurrent replay.
        // This autocommit must survive a later business transaction rollback (e.g. wrong password).
        int claimed = jdbc.update("INSERT INTO auth_challenge_uses(token_hash,expires_at) VALUES (?,now()+interval '6 minutes') ON CONFLICT DO NOTHING",
                IdentityService.tokenHash(token));
        if (claimed != 1) throw new AuthException(403, "CHALLENGE_FAILED");
    }

    @Scheduled(fixedDelay=300000)
    public void cleanup() { jdbc.update("DELETE FROM auth_challenge_uses WHERE expires_at < now()"); }
}
