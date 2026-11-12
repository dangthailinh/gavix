package com.gavix.security;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import static org.assertj.core.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
class SecurityBoundaryTest {
    @Autowired WebApplicationContext context;
    MockMvc mvc;
    @BeforeEach void setup() { mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build(); }
    @Test void anonymousSessionIsHonestAndPrivateProfileIsProtected() throws Exception {
        mvc.perform(get("/api/v1/auth/session")).andExpect(status().isOk()).andExpect(jsonPath("$.authenticated").value(false));
        mvc.perform(get("/api/v1/me")).andExpect(status().isUnauthorized());
    }
    @Test void disabledProvidersCannotCreateLoginAndRequireCsrf() throws Exception {
        mvc.perform(get("/api/v1/auth/providers")).andExpect(status().isOk()).andExpect(jsonPath("$[0].enabled").value(false));
        mvc.perform(post("/api/v1/auth/oauth/google").contentType("application/json").content("{}"))
            .andExpect(status().isForbidden());
        mvc.perform(post("/api/v1/auth/oauth/google").with(csrf()).contentType("application/json").content("{}"))
            .andExpect(status().isServiceUnavailable()).andExpect(jsonPath("$.code").value("PROVIDER_NOT_CONFIGURED"));
    }
    @Test void redirectAllowlistRejectsExternalAndEncodedTargets() {
        assertThat(SafeReturnPath.normalize("https://evil.example", "vi")).isEqualTo("/vi/account");
        assertThat(SafeReturnPath.normalize("//evil.example", "en")).isEqualTo("/en/account");
        assertThat(SafeReturnPath.normalize("/vi/%2f%2fevil", "vi")).isEqualTo("/vi/account");
        assertThat(SafeReturnPath.normalize("/vi/studio", "vi")).isEqualTo("/vi/studio");
    }
    @Test void sessionsUseTheDatabaseRepository() {
        assertThat(context.getBeansOfType(org.springframework.session.jdbc.JdbcIndexedSessionRepository.class)).hasSize(1);
    }
}
