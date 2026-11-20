package com.gavix.identity.infrastructure;

import com.gavix.identity.AuthProperties;
import com.gavix.identity.api.ApiProblems;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.session.web.http.DefaultCookieSerializer;
import org.springframework.http.HttpMethod;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.core.Authentication;
import org.springframework.security.authorization.AuthorizationDecision;
import org.springframework.security.crypto.argon2.Argon2PasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClient;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClientService;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.context.SecurityContextHolderFilter;
import org.springframework.security.web.context.RequestAttributeSecurityContextRepository;

@Configuration
@EnableScheduling
@EnableMethodSecurity
@EnableConfigurationProperties({AuthProperties.class, com.gavix.identity.TurnstileProperties.class})
public class SecurityConfig {
    @Bean PasswordEncoder passwords() { return new Argon2PasswordEncoder(16,32,1,19456,2); }
    @Bean GithubUserService githubUserService() { return new GithubUserService(); }
    @Bean DefaultCookieSerializer sessionCookie(@Value("${server.servlet.session.cookie.secure:true}") boolean secure,
            @Value("${server.servlet.session.cookie.name:__Host-gavix-session}") String name) {
        if (name.startsWith("__Host-") && !secure) throw new IllegalArgumentException("__Host- session cookies require HTTPS");
        var serializer=new DefaultCookieSerializer();
        serializer.setCookieName(name);
        serializer.setCookiePath("/");
        serializer.setUseHttpOnlyCookie(true);
        serializer.setUseSecureCookie(secure);
        serializer.setSameSite("Lax");
        return serializer;
    }

    @Bean OAuth2AuthorizedClientService authorizedClients() {
        // Social login only: never retain provider access/refresh tokens in sessions or a token cache.
        return new OAuth2AuthorizedClientService() {
            @Override public <T extends OAuth2AuthorizedClient> T loadAuthorizedClient(String registrationId,String principalName) { return null; }
            @Override public void saveAuthorizedClient(OAuth2AuthorizedClient client,Authentication principal) {}
            @Override public void removeAuthorizedClient(String registrationId,String principalName) {}
        };
    }
    @Bean SecurityFilterChain security(HttpSecurity http,AuthProperties properties,AccountRepository accounts,
            ApiProblems problems,OAuthProviders providers,OAuthFlow flow,OAuth2AuthorizedClientService clients,
            GithubUserService githubUserService, @Value("${gavix.docs.enabled:false}") boolean docsEnabled) throws Exception {
        http.formLogin(AbstractHttpConfigurer::disable).httpBasic(AbstractHttpConfigurer::disable)
            .logout(AbstractHttpConfigurer::disable).requestCache(AbstractHttpConfigurer::disable)
            .csrf(Customizer.withDefaults())
            .securityContext(context -> context.requireExplicitSave(true))
            .exceptionHandling(errors -> errors
                .authenticationEntryPoint((request,response,ex) -> problems.write(request,response,401,"AUTHENTICATION_REQUIRED"))
                .accessDeniedHandler((request,response,ex) -> problems.write(request,response,403,"ACCESS_DENIED")))
            .addFilterAfter(new RequestPolicyFilter(properties,accounts,problems,flow),SecurityContextHolderFilter.class)
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(HttpMethod.GET,"/api/v1/profiles/*/progression","/api/v1/profiles/*/progression/games",
                        "/api/v1/profiles/*/progression/games/*/achievements","/api/v1/profiles/*/badges","/api/v1/games/*/achievements").permitAll()
                .requestMatchers(HttpMethod.GET,"/api/v1/admin/overview","/api/v1/admin/users","/api/v1/admin/users/*","/api/v1/admin/audit").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PATCH,"/api/v1/admin/users/*/roles").hasRole("ADMIN")
                .requestMatchers("/api/v1/admin/game-builds", "/api/v1/admin/game-builds/*", "/api/v1/admin/game-builds/*/review").hasAnyRole("ADMIN","MODERATOR")
                .requestMatchers("/api/v1/admin/community/reports", "/api/v1/admin/community/reports/*").hasAnyRole("ADMIN","MODERATOR")
                .requestMatchers(HttpMethod.GET,"/api/v1/admin/profile-reports","/api/v1/admin/profile-reports/*/media/*").hasAnyRole("ADMIN","MODERATOR")
                .requestMatchers(HttpMethod.POST,"/api/v1/admin/profile-reports/*/resolve","/api/v1/admin/profiles/*/restore").hasAnyRole("ADMIN","MODERATOR")
                .requestMatchers("/api/v1/admin/ai-games", "/api/v1/admin/ai-games/**").hasRole("ADMIN")
                .requestMatchers("/api/v1/admin/game-builds/*/desktop").hasAnyRole("MODERATOR","ADMIN")
                .requestMatchers(HttpMethod.GET,"/api/v1/desktop/packages").permitAll()
                .requestMatchers("/api/v1/admin/**").denyAll()
                .requestMatchers(HttpMethod.GET,"/api/v1/ai-games","/api/v1/ai-games/*","/api/v1/ai-games/*/embed-policy").permitAll()
                .requestMatchers(HttpMethod.GET,"/api/v1/profiles/*","/api/v1/profiles/by-handle/*",
                        "/api/v1/profiles/*/games","/api/v1/profiles/*/library","/api/v1/profiles/*/reviews",
                        "/api/v1/profiles/*/friends","/api/v1/profiles/*/followers","/api/v1/profiles/*/following",
                        "/api/v1/profiles/*/activity","/api/v1/profiles/*/comments","/api/v1/profile-media/*").permitAll()
                .requestMatchers(HttpMethod.GET,"/api/v1/discovery/games","/api/v1/storage/config","/api/v1/games","/api/v1/games/*/download", "/api/v1/games/*", "/api/v1/games/*/ratings", "/api/v1/games/*/reviews", "/api/v1/games/*/comments", "/api/v1/creators/*", "/api/v1/play-access/*", "/api/v1/play-preview-access/*", "/api/v1/game-media/*").permitAll()
                .requestMatchers(HttpMethod.GET, "/swagger-ui", "/swagger-ui.html", "/swagger-ui/**", "/v3/api-docs.yaml")
                    .access((authentication, context) -> new AuthorizationDecision(docsEnabled))
                .requestMatchers(HttpMethod.GET,"/actuator/health","/api/v1/auth/csrf","/api/v1/auth/oauth2/providers",
                        "/api/v1/auth/session","/api/v1/auth/providers","/api/v1/auth/config",
                        "/oauth2/authorization/*","/login/oauth2/code/*").permitAll()
                .requestMatchers(HttpMethod.DELETE,"/api/v1/auth/session").permitAll()
                .requestMatchers(HttpMethod.POST,"/api/v1/auth/desktop/exchange","/api/v1/auth/registrations","/api/v1/auth/sessions",
                        "/api/v1/auth/email-verifications","/api/v1/auth/password-reset-requests","/api/v1/auth/password-resets",
                        "/api/v1/auth/oauth2/*/authorization","/api/v1/auth/oauth/*").permitAll()
                .requestMatchers("/api/**").authenticated()
                .anyRequest().denyAll());
        if (!providers.enabled().isEmpty()) {
            http.oauth2Login(oauth -> oauth.clientRegistrationRepository(providers).authorizedClientService(clients)
                .securityContextRepository(new RequestAttributeSecurityContextRepository())
                .authorizationEndpoint(endpoint -> endpoint.authorizationRequestResolver(flow))
                .userInfoEndpoint(info -> info.userService(githubUserService))
                .successHandler(flow::success)
                .failureHandler((request,response,ex) -> flow.failure(request,response)));
        }
        return http.build();
    }
}
