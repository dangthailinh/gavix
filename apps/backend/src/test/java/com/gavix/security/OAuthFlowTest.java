package com.gavix.security;

import com.gavix.account.AccountService;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.oidc.OidcIdToken;
import org.springframework.security.oauth2.core.oidc.user.DefaultOidcUser;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import static org.assertj.core.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;

@SpringBootTest(properties={"gavix.oauth.google.client-id=test-client", "gavix.oauth.google.client-secret=test-only-not-a-secret"})
@ActiveProfiles("test")
class OAuthFlowTest {
    @Autowired WebApplicationContext context;
    @Autowired OAuthSuccessHandler success;
    @Autowired AccountService accounts;
    MockMvc mvc;
    @BeforeEach void setup() { mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build(); SecurityContextHolder.clearContext(); }

    @Test void authorizationUsesPkceStateNonceAndFixedCallback() throws Exception {
        var response = mvc.perform(get("/oauth2/authorization/google").header("X-Forwarded-Host", "evil.example"))
            .andExpect(status().is3xxRedirection()).andReturn().getResponse();
        assertThat(response.getRedirectedUrl()).contains("code_challenge_method=S256", "code_challenge=", "state=", "nonce=")
            .contains("127.0.0.1").doesNotContain("evil.example");
    }
    @Test void callbackWithoutStateCannotAuthenticate() throws Exception {
        mvc.perform(get("/login/oauth2/code/google?code=invalid&state=not-issued"))
            .andExpect(status().is3xxRedirection()).andExpect(redirectedUrl("/vi/login?error=oauth_failed"));
        mvc.perform(get("/api/v1/auth/session")).andExpect(jsonPath("$.authenticated").value(false));
    }
    @Test void validatedProviderPrincipalBecomesMinimalSessionAndProfileIsOwned() throws Exception {
        // Framework validates OIDC before this boundary. This is NOT a live provider login.
        var request = new MockHttpServletRequest(); var response = new MockHttpServletResponse();
        request.getSession().setAttribute("GAVIX_RETURN_TO", "//evil.example");
        var token = new OidcIdToken("test-id-token", Instant.now(), Instant.now().plusSeconds(60),
            Map.of("sub", "flow-subject", "name", "Flow Creator", "email", "flow@example.com", "email_verified", true));
        var user = new DefaultOidcUser(List.of(new SimpleGrantedAuthority("OIDC_USER")), token);
        success.onAuthenticationSuccess(request, response, new OAuth2AuthenticationToken(user, user.getAuthorities(), "google"));
        var session = (MockHttpSession) request.getSession();
        var saved = (org.springframework.security.core.context.SecurityContext) session.getAttribute(HttpSessionSecurityContextRepository.SPRING_SECURITY_CONTEXT_KEY);
        assertThat(saved.getAuthentication().getPrincipal()).isInstanceOf(GavixPrincipal.class);
        assertThat(saved.getAuthentication().getCredentials()).isNull();
        assertThat(response.getRedirectedUrl()).isEqualTo("/vi/account");
        var id = ((GavixPrincipal) saved.getAuthentication().getPrincipal()).userId();
        var second = accounts.signIn("github", "other-owner", "Other", null);
        mvc.perform(patch("/api/v1/me").session(session).with(csrf()).header("If-Match", "\"0\"")
            .contentType("application/json").content("{\"handle\":\"flow_creator\",\"displayName\":\"Updated\",\"bio\":\"Hi\",\"locale\":\"en\"}"))
            .andExpect(status().isOk()).andExpect(jsonPath("$.id").value(id.toString())).andExpect(header().string("ETag", "\"1\""));
        assertThat(accounts.get(second.id()).displayName()).isEqualTo("Other");
        mvc.perform(patch("/api/v1/me").session(session).with(csrf()).header("If-Match", "\"1\"")
            .contentType("application/json").content("{\"handle\":\"flow_creator\",\"displayName\":\"Updated\",\"bio\":\"Hi\",\"locale\":\"en\",\"id\":\"" + second.id() + "\"}"))
            .andExpect(status().isBadRequest());
        mvc.perform(patch("/api/v1/me").session(session).with(csrf()).header("If-Match", "\"1\"")
            .contentType("application/json").content("{\"handle\":\"INVALID HANDLE\",\"displayName\":\"\",\"bio\":\"Hi\",\"locale\":\"xx\"}"))
            .andExpect(status().isBadRequest());
        mvc.perform(patch("/api/v1/me").session(session).contentType("application/json").content("{}"))
            .andExpect(status().isForbidden());
        mvc.perform(delete("/api/v1/auth/session").session(session).with(csrf())).andExpect(status().isNoContent());
        assertThat(session.isInvalid()).isTrue();
        mvc.perform(get("/api/v1/me")).andExpect(status().isUnauthorized());
    }
}
