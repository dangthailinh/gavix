package com.gavix.security;

import com.gavix.account.AccountService;
import com.gavix.account.AccountException;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.stereotype.Component;

@Component
public class OAuthSuccessHandler implements AuthenticationSuccessHandler {
    private final AccountService accounts;
    public OAuthSuccessHandler(AccountService accounts) { this.accounts = accounts; }
    @Override public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response, Authentication authentication)
        throws IOException, ServletException {
        var oauth = (OAuth2AuthenticationToken) authentication;
        var user = oauth.getPrincipal();
        String provider = oauth.getAuthorizedClientRegistrationId();
        String email = user instanceof OidcUser oidc && Boolean.TRUE.equals(oidc.getEmailVerified()) ? oidc.getEmail() : user.getAttribute("gavix_verified_email");
        String name = user.getAttribute("name");
        if (name == null) name = user.getAttribute("login");
        String returnTo = SafeReturnPath.normalize((String) request.getSession().getAttribute("GAVIX_RETURN_TO"), "vi");
        request.getSession().removeAttribute("GAVIX_RETURN_TO");
        try {
            var account = accounts.signIn(provider, user.getName(), name, email);
            var context = SecurityContextHolder.createEmptyContext();
            context.setAuthentication(UsernamePasswordAuthenticationToken.authenticated(new GavixPrincipal(account.id()), null,
                List.of(new SimpleGrantedAuthority("ROLE_USER"))));
            SecurityContextHolder.setContext(context);
            new HttpSessionSecurityContextRepository().saveContext(context, request, response);
            response.sendRedirect(returnTo);
        } catch (AccountException error) {
            request.getSession().invalidate();
            SecurityContextHolder.clearContext();
            response.sendRedirect("/vi/login?error=account_unavailable");
        }
    }
}
