package com.gavix;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.mock.web.MockCookie;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.ObjectMapper;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(properties={"gavix.auth.password-auth-enabled=false", "gavix.auth.google-client-id=",
        "gavix.auth.google-client-secret=", "gavix.auth.github-client-id=", "gavix.auth.github-client-secret=",
        "server.servlet.session.cookie.name=__Host-gavix-session", "server.servlet.session.cookie.secure=true"})
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SafeDefaultsTests extends PostgresTestSupport {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Test void swaggerIsNotPublicByDefault() throws Exception {
        for (String path : new String[]{"/swagger-ui.html", "/swagger-ui/index.html", "/swagger-ui/swagger-ui-bundle.js", "/v3/api-docs.yaml"}) {
            assertThat(mvc.perform(get(path)).andReturn().getResponse().getStatus()).as(path).isEqualTo(401);
        }
    }
    @Test void unconfiguredProvidersAndPasswordFeaturesAreNotPretendLogins() throws Exception {
        var config=mvc.perform(get("/api/v1/auth/config")).andReturn().getResponse();
        assertThat(config.getContentAsString()).contains("\"passwordEnabled\":false", "\"turnstileSiteKey\":null");
        var providers = mvc.perform(get("/api/v1/auth/providers")).andReturn().getResponse();
        assertThat(providers.getStatus()).isEqualTo(200);
        assertThat(json.readTree(providers.getContentAsString()).get(0).get("enabled").asBoolean()).isFalse();
        assertThat(mvc.perform(post("/api/v1/auth/registrations")).andReturn().getResponse().getStatus()).isEqualTo(404);
        var csrf = mvc.perform(get("/api/v1/auth/csrf")).andReturn().getResponse();
        var cookie = MockCookie.parse(csrf.getHeader("Set-Cookie"));
        assertThat(cookie.getName()).isEqualTo("__Host-gavix-session");
        assertThat(cookie.getSecure() && cookie.isHttpOnly()).isTrue();
        assertThat(cookie.getDomain()).isNull();
        assertThat(cookie.getPath()).isEqualTo("/");
        assertThat(cookie.getSameSite()).isEqualTo("Lax");
        var response = mvc.perform(post("/api/v1/auth/oauth/google").cookie(cookie)
                .header("Origin","http://localhost:8080").header("X-CSRF-TOKEN",json.readTree(csrf.getContentAsString()).get("token").asText())
                .contentType("application/json").content("{\"locale\":\"vi\"}")).andReturn().getResponse();
        assertThat(response.getStatus()).isEqualTo(503);
        assertThat(response.getContentAsString()).contains("PROVIDER_NOT_CONFIGURED");
    }
}
