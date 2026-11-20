package com.gavix.identity.application;

import com.gavix.identity.api.AuthException;
import com.gavix.identity.domain.AccountPrincipal;
import com.gavix.identity.domain.UserAccount;
import com.gavix.identity.infrastructure.AccountRepository;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DesktopGrants {
    private final JdbcTemplate db;
    private final AccountRepository accounts;
    private final SecureRandom random = new SecureRandom();
    public DesktopGrants(JdbcTemplate db, AccountRepository accounts) { this.db=db; this.accounts=accounts; }

    @Transactional
    public String issue(AccountPrincipal principal, String challenge, String state) {
        if (!valid(challenge) || !valid(state)) throw new AuthException(400,"INVALID_REQUEST");
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        String code = encode(bytes);
        db.update("""
            INSERT INTO desktop_login_grants(code_hash,user_id,auth_version,challenge,state,expires_at)
            VALUES (?,?,?,?,?,now()+interval '2 minutes')
            """, IdentityService.tokenHash(code),principal.id(),principal.authVersion(),challenge,state);
        return code;
    }

    @Transactional
    public UserAccount exchange(String code,String verifier,String state) {
        if (!valid(code) || !valid(verifier) || !valid(state)) throw invalid();
        String challenge;
        try { challenge=encode(MessageDigest.getInstance("SHA-256").digest(verifier.getBytes(StandardCharsets.US_ASCII))); }
        catch (NoSuchAlgorithmException impossible) { throw new IllegalStateException(impossible); }
        var grants=db.query("""
            DELETE FROM desktop_login_grants WHERE code_hash=? AND challenge=? AND state=? AND expires_at>now()
            RETURNING user_id,auth_version
            """,(rs,n)->new Grant(rs.getObject(1,UUID.class),rs.getLong(2)),IdentityService.tokenHash(code),challenge,state);
        if(grants.isEmpty()) throw invalid();
        var grant=grants.getFirst();
        return accounts.lock(grant.userId()).filter(u->u.active() && u.authVersion()==grant.version()).orElseThrow(DesktopGrants::invalid);
    }
    private record Grant(UUID userId,long version) {}
    private static boolean valid(String text) { return text!=null && text.matches("[A-Za-z0-9_-]{43}"); }
    private static String encode(byte[] bytes) { return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes); }
    private static AuthException invalid(){return new AuthException(401,"DESKTOP_GRANT_INVALID");}
    @Scheduled(fixedDelay=300000)
    public void expire(){db.update("DELETE FROM desktop_login_grants WHERE expires_at<=now()");}
}
