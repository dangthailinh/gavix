package com.gavix.identity.infrastructure;

import java.io.IOException;
import java.time.Duration;
import java.time.Instant;
import java.util.Set;
import com.gavix.identity.AuthProperties;
import com.gavix.identity.api.ApiProblems;
import com.gavix.identity.domain.AccountPrincipal;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.dao.DataAccessException;

public class RequestPolicyFilter extends OncePerRequestFilter {
    private static final Set<String> SAFE = Set.of("GET", "HEAD", "OPTIONS", "TRACE");
    private static final Set<String> PASSWORD_PATHS = Set.of("/api/v1/auth/registrations", "/api/v1/auth/sessions",
            "/api/v1/auth/verification-requests", "/api/v1/auth/email-verifications", "/api/v1/auth/password-reset-requests",
            "/api/v1/auth/password-resets");
    private final AuthProperties properties;
    private final AccountRepository accounts;
    private final ApiProblems problems;
    private final OAuthFlow oauth;
    public RequestPolicyFilter(AuthProperties properties, AccountRepository accounts, ApiProblems problems, OAuthFlow oauth) {
        this.properties=properties; this.accounts=accounts; this.problems=problems; this.oauth=oauth;
    }
    @Override protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        response.setHeader("Cache-Control", "no-store");
        response.setHeader("Referrer-Policy", "no-referrer");
        if (!properties.passwordAuthEnabled() && PASSWORD_PATHS.contains(request.getRequestURI())) {
            problems.write(request,response,404,"FEATURE_DISABLED"); return;
        }
        if (!SAFE.contains(request.getMethod()) && (!properties.origin().equals(request.getHeader("Origin"))
                || java.util.Collections.list(request.getHeaders("Origin")).size()!=1)) {
            problems.write(request, response, 403, "ORIGIN_NOT_ALLOWED"); return;
        }
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated()) {
            if (!(auth.getPrincipal() instanceof AccountPrincipal principal)) {
                invalidate(request);
            } else {
                com.gavix.identity.domain.UserAccount user;
                try { user = accounts.byId(principal.id()).orElse(null); }
                catch (DataAccessException ex) {
                    response.setHeader("Retry-After","5");
                    problems.write(request,response,503,"DEPENDENCY_UNAVAILABLE"); return;
                }
                boolean privileged = principal.roles().contains("ADMIN") || principal.roles().contains("MODERATOR");
                var ttl = privileged ? Duration.ofHours(8) : properties.absoluteSessionTtl();
                if (user == null || !user.active() || user.authVersion() != principal.authVersion()
                        || !user.roles().equals(principal.roles()) || !principal.authenticatedAt().plus(ttl).isAfter(Instant.now())) {
                    invalidate(request);
                }
            }
        }
        String authorizationPrefix="/oauth2/authorization/";
        if (request.getRequestURI().startsWith(authorizationPrefix)
                && !oauth.hasValidIntent(request,request.getRequestURI().substring(authorizationPrefix.length()))) {
            problems.write(request,response,403,"OAUTH_START_REQUIRED"); return;
        }
        chain.doFilter(request, response);
    }
    private void invalidate(HttpServletRequest request) {
        if (request.getSession(false) != null) request.getSession(false).invalidate();
        SecurityContextHolder.clearContext();
    }
}
