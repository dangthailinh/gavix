package com.gavix.identity.application;

import com.gavix.shared.ApiException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

/** Opaque internal session reference for revocable integrations; never expose cookie values. */
@Service
public class SessionPresence {
    private final JdbcTemplate db;
    public SessionPresence(JdbcTemplate db) {this.db=db;}
    public String reference(String sessionId) {
        return db.query("SELECT primary_id FROM spring_session WHERE session_id=? AND expiry_time>?",(r,n)->r.getString(1),sessionId,System.currentTimeMillis())
            .stream().findFirst().orElseThrow(()->new ApiException(401,"AUTHENTICATION_REQUIRED"));
    }
    public boolean active(String reference) {
        return reference!=null && Boolean.TRUE.equals(db.queryForObject("SELECT EXISTS(SELECT 1 FROM spring_session WHERE primary_id=? AND expiry_time>?)",Boolean.class,reference,System.currentTimeMillis()));
    }
}
