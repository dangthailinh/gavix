package com.gavix.identity.infrastructure;

import com.gavix.identity.domain.AccountPrincipal;
import com.gavix.identity.domain.UserAccount;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.stereotype.Component;

@Component
public class SessionLogin {
    public void establish(UserAccount user, HttpServletRequest request, HttpServletResponse response) {
        var previous = request.getSession(false);
        if (previous != null) previous.invalidate();
        var session = request.getSession(true);
        session.setMaxInactiveInterval(user.roles().stream().anyMatch(r -> r.equals("ADMIN") || r.equals("MODERATOR")) ? 900 : 1800);
        var authorities = user.roles().stream().map(role -> new SimpleGrantedAuthority("ROLE_"+role)).toList();
        var authentication = UsernamePasswordAuthenticationToken.authenticated(AccountPrincipal.from(user), null, authorities);
        var context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);
        new HttpSessionSecurityContextRepository().saveContext(context, request, response);
    }
    public void logout(HttpServletRequest request) {
        var session = request.getSession(false);
        if (session != null) session.invalidate();
        SecurityContextHolder.clearContext();
    }
}
