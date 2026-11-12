package com.gavix;

import java.nio.file.Files;
import java.nio.file.Path;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@SpringBootTest(properties = "gavix.docs.enabled=true")
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SwaggerUiTests extends PostgresTestSupport {
    @Autowired MockMvc mvc;

    @Test void servesTheCanonicalContractByteForByte() throws Exception {
        var response = mvc.perform(get("/v3/api-docs.yaml")).andReturn().getResponse();
        assertThat(response.getStatus()).isEqualTo(200);
        assertThat(response.getContentType()).startsWith("application/yaml");
        assertThat(response.getContentAsByteArray()).isEqualTo(Files.readAllBytes(Path.of("../../packages/api-contract/openapi.yaml")));
    }

    @Test void servesLocalSwaggerAssetsAndRedirectsWithoutAuthentication() throws Exception {
        for (String url : new String[]{"/swagger-ui", "/swagger-ui/", "/swagger-ui.html"}) {
            var response = mvc.perform(get(url)).andReturn().getResponse();
            assertThat(response.getStatus()).isEqualTo(302);
            assertThat(response.getRedirectedUrl()).isEqualTo("/swagger-ui/index.html");
        }
        var page = mvc.perform(get("/swagger-ui/index.html")).andReturn().getResponse();
        assertThat(page.getStatus()).isEqualTo(200);
        assertThat(page.getContentAsString()).contains("GAVIX API", "./swagger-ui-bundle.js");
        assertThat(page.getHeader("Content-Security-Policy")).contains("connect-src 'self'", "script-src 'self'");
        for (String asset : new String[]{"swagger-ui-bundle.js", "swagger-ui.css", "swagger-initializer.js", "favicon-32x32.png"}) {
            var response = mvc.perform(get("/swagger-ui/" + asset)).andReturn().getResponse();
            assertThat(response.getStatus()).as(asset).isEqualTo(200);
            assertThat(response.getContentAsByteArray()).isNotEmpty();
        }
        assertThat(mvc.perform(get("/swagger-ui/unknown.js")).andReturn().getResponse().getStatus()).isEqualTo(404);
    }

    @Test void documentationDoesNotMakePrivateApiPublicOrBypassCsrf() throws Exception {
        assertThat(mvc.perform(get("/api/v1/me")).andReturn().getResponse().getStatus()).isEqualTo(401);
        assertThat(mvc.perform(post("/api/v1/auth/sessions").header("Origin", "http://localhost:8080")
                .contentType("application/json").content("{}")).andReturn().getResponse().getStatus()).isEqualTo(403);
        assertThat(mvc.perform(get("/webjars/swagger-ui/swagger-ui-bundle.js")).andReturn().getResponse().getStatus()).isEqualTo(401);
    }
}
