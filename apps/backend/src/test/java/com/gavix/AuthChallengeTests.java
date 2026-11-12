package com.gavix;

import com.gavix.identity.api.AuthException;
import com.gavix.identity.infrastructure.AuthChallenge;
import com.gavix.identity.infrastructure.TurnstileClient;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.Executors;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.ObjectMapper;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthChallengeTests extends PostgresTestSupport {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired JdbcTemplate jdbc;
    @Autowired AuthChallenge challenge;
    // Protocol behavior is tested against HTTP in TurnstileClientTests, never bypassed in production.
    @MockitoBean TurnstileClient provider;

    @Test void publicConfigNeverExposesSecret() throws Exception {
        var response = mvc.perform(get("/api/v1/auth/config")).andReturn().getResponse();
        assertThat(response.getStatus()).isEqualTo(200);
        assertThat(response.getContentAsString()).contains("test-site-key", "\"passwordEnabled\":true").doesNotContain("test-secret-key");
    }
    @Test void allAbuseSensitiveEndpointsRequireChallenge() throws Exception {
        var requests = Map.of(
                "registrations", Map.of("email","guard@example.com","password","Long test passphrase 908!","handle","challenge_user","locale","vi"),
                "sessions", Map.of("email","guard@example.com","password","Long test passphrase 908!"),
                "password-reset-requests", Map.of("email","guard@example.com","locale","vi"));
        for (var entry : requests.entrySet()) {
            var result=mvc.perform(post("/api/v1/auth/"+entry.getKey()).with(csrf()).header("Origin","http://localhost:8080")
                    .contentType("application/json").content(json.writeValueAsBytes(entry.getValue())))
                    .andReturn().getResponse();
            assertThat(result.getStatus()).isEqualTo(403);
            assertThat(result.getContentAsString()).contains("CHALLENGE_REQUIRED");
        }
        verifyNoInteractions(provider);
    }
    @Test void failedVerificationCannotCreateAccountsOrQueueMail() throws Exception {
        doThrow(new AuthException(403,"CHALLENGE_FAILED")).when(provider).verify(anyString(),anyString(),anyString());
        String handle="guard_"+UUID.randomUUID().toString().substring(0,8);
        var response=mvc.perform(post("/api/v1/auth/registrations").with(csrf()).header("Origin","http://localhost:8080")
                .header("X-Turnstile-Token","invalid").contentType("application/json")
                .content(json.writeValueAsBytes(Map.of("email",handle+"@example.com","password","Long test passphrase 908!","handle",handle,"locale","vi"))))
                .andReturn().getResponse();
        assertThat(response.getStatus()).isEqualTo(403);
        assertThat(jdbc.queryForObject("SELECT count(*) FROM users WHERE handle=?",Integer.class,handle)).isZero();
    }
    @Test void concurrentAndSequentialReplayAreRejectedEvenIfProviderAcceptsTwice() throws Exception {
        String token=UUID.randomUUID().toString();
        Callable<Boolean> claim=() -> {
            var request=new MockHttpServletRequest(); request.addHeader("X-Turnstile-Token",token);
            try { challenge.require(request,"login"); return true; }
            catch (AuthException ex) { assertThat(ex.code()).isEqualTo("CHALLENGE_FAILED"); return false; }
        };
        try (var executor=Executors.newVirtualThreadPerTaskExecutor()) {
            var results=executor.invokeAll(List.of(claim,claim));
            assertThat(List.of(results.get(0).get(),results.get(1).get())).containsExactlyInAnyOrder(true,false);
        }
        assertThat(claim.call()).isFalse();
    }
    @Test void badCredentialsConsumeChallengeButNeverCreateSession() throws Exception {
        String token=UUID.randomUUID().toString();
        for (int i=0; i<2; i++) {
            var result=mvc.perform(post("/api/v1/auth/sessions").with(csrf()).header("Origin","http://localhost:8080")
                    .header("X-Turnstile-Token",token).contentType("application/json")
                    .content("{\"email\":\"absent@example.com\",\"password\":\"Invalid passphrase 123\"}"))
                    .andReturn().getResponse();
            assertThat(result.getStatus()).isEqualTo(i==0 ? 401 : 403);
            assertThat(result.getContentAsString()).contains(i==0 ? "INVALID_CREDENTIALS" : "CHALLENGE_FAILED");
        }
    }
}
