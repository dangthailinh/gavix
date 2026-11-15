package com.gavix.progression;

import com.gavix.identity.api.ApiProblems;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import java.io.IOException;
import org.springframework.context.annotation.*;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.context.SecurityContextHolderFilter;
import org.springframework.web.filter.OncePerRequestFilter;

/** Server SDK channel: bearer credentials only; browser sessions/CSRF rules stay in the existing chain. */
@Configuration
class GameServerSecurity {
    @Bean @Order(1) SecurityFilterChain gameServers(HttpSecurity http,ApiProblems problems) throws Exception {
        return http.securityMatcher("/api/v1/game-services/**")
            .csrf(AbstractHttpConfigurer::disable).cors(AbstractHttpConfigurer::disable)
            .formLogin(AbstractHttpConfigurer::disable).httpBasic(AbstractHttpConfigurer::disable)
            .logout(AbstractHttpConfigurer::disable).requestCache(AbstractHttpConfigurer::disable)
            .sessionManagement(s->s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .addFilterAfter(new OncePerRequestFilter() {
                @Override protected void doFilterInternal(HttpServletRequest request,HttpServletResponse response,FilterChain chain) throws ServletException,IOException {
                    response.setHeader("Cache-Control","no-store");response.setHeader("Referrer-Policy","no-referrer");
                    if(request.getHeader("Origin")!=null || request.getHeader("Cookie")!=null) {problems.write(request,response,403,"SERVER_CHANNEL_REQUIRED");return;}
                    if(java.util.Collections.list(request.getHeaders("Authorization")).size()!=1) {problems.write(request,response,401,"INVALID_GAME_SERVER_KEY");return;}
                    chain.doFilter(request,response);
                }
            },SecurityContextHolderFilter.class)
            .exceptionHandling(e->e.authenticationEntryPoint((req,res,ex)->problems.write(req,res,401,"INVALID_GAME_SERVER_KEY"))
                .accessDeniedHandler((req,res,ex)->problems.write(req,res,403,"ACCESS_DENIED")))
            .authorizeHttpRequests(a->a.requestMatchers(HttpMethod.POST,"/api/v1/game-services/sessions","/api/v1/game-services/heartbeat","/api/v1/game-services/end","/api/v1/game-services/events").permitAll().anyRequest().denyAll()).build();
    }
}
