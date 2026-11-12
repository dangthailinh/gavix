package com.gavix.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClient;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClientService;
import org.springframework.security.oauth2.client.web.DefaultOAuth2AuthorizationRequestResolver;
import org.springframework.security.oauth2.client.web.OAuth2AuthorizationRequestCustomizers;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;

@Configuration
public class SecurityConfig {
    @Bean OAuth2AuthorizedClientService discardProviderTokens() {
        return new OAuth2AuthorizedClientService() {
            public <T extends OAuth2AuthorizedClient> T loadAuthorizedClient(String registration, String principal) { return null; }
            public void saveAuthorizedClient(OAuth2AuthorizedClient client, Authentication principal) {}
            public void removeAuthorizedClient(String registration, String principal) {}
        };
    }
    @Bean SecurityFilterChain security(HttpSecurity http, OAuthProviders providers, GitHubUserService users,
        OAuthSuccessHandler success, OAuth2AuthorizedClientService clients) throws Exception {
        http.authorizeHttpRequests(auth -> auth
            .requestMatchers("/api/v1/auth/**", "/oauth2/**", "/login/oauth2/**", "/error").permitAll()
            .requestMatchers("/api/**").authenticated().anyRequest().denyAll())
            .securityContext(c -> c.securityContextRepository(new HttpSessionSecurityContextRepository()))
            .requestCache(c -> c.disable())
            .exceptionHandling(e -> e
                .authenticationEntryPoint((req,res,error) -> { res.setStatus(401); res.setContentType("application/problem+json"); res.getWriter().write("{\"status\":401,\"code\":\"AUTH_REQUIRED\"}"); })
                .accessDeniedHandler((req,res,error) -> { res.setStatus(403); res.setContentType("application/problem+json"); res.getWriter().write("{\"status\":403,\"code\":\"FORBIDDEN\"}"); }))
            .logout(c -> c.disable());
        if (providers.anyEnabled()) {
            var resolver = new DefaultOAuth2AuthorizationRequestResolver(providers, "/oauth2/authorization");
            resolver.setAuthorizationRequestCustomizer(OAuth2AuthorizationRequestCustomizers.withPkce());
            http.oauth2Login(o -> o.clientRegistrationRepository(providers).authorizedClientService(clients)
                .authorizationEndpoint(e -> e.authorizationRequestResolver(resolver))
                .userInfoEndpoint(e -> e.userService(users))
                .successHandler(success)
                .failureHandler((req,res,error) -> {
                    var session = req.getSession(false);
                    String path = session == null ? "/vi/account" : SafeReturnPath.normalize((String) session.getAttribute("GAVIX_RETURN_TO"), "vi");
                    if (session != null) session.removeAttribute("GAVIX_RETURN_TO");
                    res.sendRedirect((path.startsWith("/en/") ? "/en" : "/vi") + "/login?error=oauth_failed");
                }));
        }
        return http.build();
    }
}
