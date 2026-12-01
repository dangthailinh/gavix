package com.gavix.identity.infrastructure;

import java.io.IOException;
import java.io.Serializable;
import java.time.Duration;
import java.time.Instant;
import java.util.UUID;
import com.gavix.identity.api.ApiProblems;
import com.gavix.identity.api.AuthException;
import com.gavix.identity.application.IdentityService;
import com.gavix.identity.domain.AccountPrincipal;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.client.web.DefaultOAuth2AuthorizationRequestResolver;
import org.springframework.security.oauth2.client.web.OAuth2AuthorizationRequestResolver;
import org.springframework.security.oauth2.client.web.OAuth2AuthorizationRequestCustomizers;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.endpoint.OAuth2AuthorizationRequest;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.stereotype.Component;
import org.springframework.dao.DataAccessException;

@Component
public class OAuthFlow implements OAuth2AuthorizationRequestResolver {
    private static final String INTENT = OAuthFlow.class.getName()+".intent";
    private final DefaultOAuth2AuthorizationRequestResolver delegate;
    private final OAuthProviders providers;
    private final IdentityService identity;
    private final SessionLogin sessions;
    private final ApiProblems problems;
    private record Intent(String provider, String locale, UUID linkTo, Long authVersion, Instant expiresAt,
            String returnTo, boolean browserFlow) implements Serializable {}
    public OAuthFlow(OAuthProviders providers, IdentityService identity, SessionLogin sessions, ApiProblems problems) {
        this.providers=providers; this.identity=identity; this.sessions=sessions; this.problems=problems;
        delegate=new DefaultOAuth2AuthorizationRequestResolver(providers,"/oauth2/authorization");
        delegate.setAuthorizationRequestCustomizer(OAuth2AuthorizationRequestCustomizers.withPkce());
    }
    public String start(String provider, boolean link, String locale, HttpServletRequest request) {
        return start(provider, link, locale, null, false, request);
    }
    public String startWeb(String provider, String locale, String returnTo, HttpServletRequest request) {
        return start(provider, false, SafeReturnPath.locale(locale), returnTo, true, request);
    }
    private String start(String provider, boolean link, String locale, String returnTo, boolean browserFlow, HttpServletRequest request) {
        if (providers.findByRegistrationId(provider)==null) throw new AuthException(404,"OAUTH_PROVIDER_DISABLED");
        UUID id=null; Long version=null;
        var current = SecurityContextHolder.getContext().getAuthentication();
        if (!link && current != null && current.getPrincipal() instanceof AccountPrincipal)
            throw new AuthException(409,"ALREADY_SIGNED_IN");
        if (link) {
            var auth=SecurityContextHolder.getContext().getAuthentication();
            if (auth==null || !(auth.getPrincipal() instanceof AccountPrincipal principal)) throw new AuthException(401,"AUTHENTICATION_REQUIRED");
            if (principal.authenticatedAt().plus(Duration.ofMinutes(10)).isBefore(Instant.now())) throw new AuthException(403,"REAUTHENTICATION_REQUIRED");
            id=principal.id(); version=principal.authVersion();
        }
        request.getSession().setAttribute(INTENT,new Intent(provider,locale,id,version,Instant.now().plusSeconds(300),
                SafeReturnPath.normalize(returnTo,locale),browserFlow));
        return "/oauth2/authorization/"+provider;
    }
    private Intent intent(HttpServletRequest request, String provider) {
        Object value=request.getSession(false)==null ? null : request.getSession(false).getAttribute(INTENT);
        if (!(value instanceof Intent intent) || !intent.provider().equals(provider) || !intent.expiresAt().isAfter(Instant.now()))
            throw new OAuth2AuthenticationException(new OAuth2Error("authorization_request_not_found"));
        return intent;
    }
    public boolean hasValidIntent(HttpServletRequest request,String provider) {
        try { intent(request,provider); return true; }
        catch (OAuth2AuthenticationException ex) { return false; }
    }
    @Override public OAuth2AuthorizationRequest resolve(HttpServletRequest request) {
        var resolved=delegate.resolve(request);
        if (resolved!=null) intent(request,resolved.getAttribute("registration_id"));
        return resolved;
    }
    @Override public OAuth2AuthorizationRequest resolve(HttpServletRequest request,String client) {
        intent(request,client);
        return delegate.resolve(request,client);
    }
    public void success(HttpServletRequest request, HttpServletResponse response, Authentication authentication) throws IOException {
        try {
            var oauth=(OAuth2AuthenticationToken) authentication;
            String provider=oauth.getAuthorizedClientRegistrationId();
            var intent=intent(request,provider);
            String email;
            String subject;
            boolean authoritativeEmail;
            if ("google".equals(provider) && oauth.getPrincipal() instanceof OidcUser oidc) {
                var token = oidc.getIdToken();
                email=Boolean.TRUE.equals(token.getEmailVerified()) ? token.getEmail() : null;
                subject=token.getSubject();
                // Third-party email addresses on Google accounts can remain verified after ownership changes.
                String hostedDomain = token.getClaimAsString("hd");
                authoritativeEmail=email != null && (AccountRepository.normalize(email).endsWith("@gmail.com")
                        || (hostedDomain != null && !hostedDomain.isBlank()));
            } else if ("github".equals(provider)) {
                email=oauth.getPrincipal().getAttribute("gavix_verified_email");
                subject=oauth.getPrincipal().getName();
                authoritativeEmail=true;
            } else throw new AuthException(401,"OAUTH_LOGIN_FAILED");
            var user=identity.oauth(provider,subject,email,intent.locale(),intent.linkTo(),intent.authVersion(),authoritativeEmail);
            sessions.establish(user,request,response);
            redirectToPage(response,intent.returnTo());
        } catch (AuthException ex) {
            if (browserFailure(request,response)) return;
            sessions.logout(request);
            problems.write(request,response,ex.status(),ex.code());
        } catch (OAuth2AuthenticationException ex) {
            failure(request,response);
        } catch (DataAccessException ex) {
            if (browserFailure(request,response)) return;
            sessions.logout(request);
            response.setHeader("Retry-After","5");
            problems.write(request,response,503,"DEPENDENCY_UNAVAILABLE");
        }
    }
    public void failure(HttpServletRequest request,HttpServletResponse response) throws IOException {
        if (browserFailure(request,response)) return;
        sessions.logout(request);
        problems.write(request,response,401,"OAUTH_LOGIN_FAILED");
    }
    private boolean browserFailure(HttpServletRequest request,HttpServletResponse response) throws IOException {
        Object value = request.getSession(false)==null ? null : request.getSession(false).getAttribute(INTENT);
        if (!(value instanceof Intent intent) || !intent.browserFlow()) return false;
        sessions.logout(request);
        String locale = SafeReturnPath.locale(intent.locale());
        String desktop = "/" + locale + "/desktop-connect";
        String destination = intent.returnTo();
        String retry = desktop.equals(destination) || SafeReturnPath.isAiGame(destination, locale)
                ? "&returnTo=" + destination : "";
        redirectToPage(response,"/" + locale + "/login?error=oauth_failed" + retry);
        return true;
    }
    private static void redirectToPage(HttpServletResponse response,String path) {
        // Paths are allowlisted above. Keep Location relative: sendRedirect may expand it to
        // the internal API host/port when the frontend proxies the OAuth callback.
        response.setStatus(HttpServletResponse.SC_FOUND);
        response.setHeader("Location",path);
    }
}
