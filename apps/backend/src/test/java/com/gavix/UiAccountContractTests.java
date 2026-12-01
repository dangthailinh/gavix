package com.gavix;

import java.util.Map;
import java.util.UUID;
import com.gavix.identity.api.AuthDtos;
import com.gavix.identity.application.IdentityService;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.mock.web.MockCookie;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;
import org.springframework.http.HttpMethod;
import tools.jackson.databind.ObjectMapper;
import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class UiAccountContractTests extends PostgresTestSupport {
    @org.springframework.test.context.bean.override.mockito.MockitoBean
    com.gavix.identity.infrastructure.TurnstileClient turnstile;
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired IdentityService identity;
    @Autowired org.springframework.jdbc.core.JdbcTemplate jdbc;
    @Autowired com.gavix.identity.application.ProfileService profiles;
    private static final String PASSWORD = "A private test passphrase 804!";

    private class Browser {
        final String ip = "192.0.2." + UUID.randomUUID();
        Cookie cookie;
        String csrf;
        MvcResult call(String method, String path, Object body, String match) throws Exception {
            var request = MockMvcRequestBuilders.request(HttpMethod.valueOf(method), path)
                    .with(r -> { r.setRemoteAddr(ip); return r; });
            if (cookie != null) request.cookie(cookie);
            if (!method.equals("GET")) {
                request.header("Origin", "http://localhost:8080");
                if (csrf != null) request.header("X-CSRF-TOKEN", csrf);
            }
            request.header("X-Turnstile-Token", UUID.randomUUID().toString());
            if (body != null) request.contentType("application/json").content(json.writeValueAsBytes(body));
            if (match != null) request.header("If-Match", match);
            var result = mvc.perform(request).andReturn();
            for (String value : result.getResponse().getHeaders("Set-Cookie")) {
                var received = MockCookie.parse(value);
                if (received.getName().equals("GAVIX_SESSION")) cookie = received.getMaxAge() == 0 ? null : received;
            }
            return result;
        }
        void csrf() throws Exception {
            csrf = json.readTree(call("GET", "/api/v1/auth/csrf", null, null).getResponse().getContentAsString()).get("token").asText();
        }
        void login() throws Exception {
            String handle = "test_" + UUID.randomUUID().toString().substring(0, 16).replace("-", "");
            String email = handle + "@example.com";
            identity.register(new AuthDtos.Registration(email, PASSWORD, handle, "vi"));
            csrf();
            assertThat(call("POST", "/api/v1/auth/sessions", Map.of("email", email, "password", PASSWORD), null)
                    .getResponse().getStatus()).isEqualTo(200);
            csrf();
        }
    }

    @Test void desktopExchangeIsSingleUseBoundToProofAndCreatesAnIndependentSession() throws Exception {
        var web = new Browser(); web.login();
        String state = "s".repeat(43), verifier = "v".repeat(43);
        String challenge = java.util.Base64.getUrlEncoder().withoutPadding().encodeToString(
                java.security.MessageDigest.getInstance("SHA-256").digest(verifier.getBytes(java.nio.charset.StandardCharsets.US_ASCII)));
        var grant = Map.of("challenge",challenge,"state",state);
        var desktop = new Browser(); desktop.csrf();
        assertThat(desktop.call("POST","/api/v1/auth/desktop/grants",grant,null).getResponse().getStatus()).isEqualTo(401);
        String userId=json.readTree(web.call("GET","/api/v1/me",null,null).getResponse().getContentAsString()).get("id").asText();
        var selection = new java.util.HashMap<>(grant);
        selection.put("expectedAccountId", java.util.UUID.randomUUID().toString());
        var changed=web.call("POST","/api/v1/auth/desktop/grants",selection,null).getResponse();
        assertThat(changed.getStatus()).isEqualTo(409);
        assertThat(json.readTree(changed.getContentAsString()).get("code").asText()).isEqualTo("ACCOUNT_CHANGED");
        selection.put("expectedAccountId", userId);
        var issue = web.call("POST","/api/v1/auth/desktop/grants",selection,null).getResponse();
        assertThat(issue.getStatus()).isEqualTo(200);
        var code = json.readTree(issue.getContentAsString()).get("code").asText();
        var proof = Map.of("code",code,"state",state,"verifier",verifier);
        for (var wrong : java.util.List.of(Map.of("code",code,"state","a".repeat(43),"verifier",verifier),
                Map.of("code",code,"state",state,"verifier","a".repeat(43)))) {
            assertThat(desktop.call("POST","/api/v1/auth/desktop/exchange",wrong,null).getResponse().getStatus()).isEqualTo(401);
        }
        assertThat(desktop.call("POST","/api/v1/auth/desktop/exchange",proof,null).getResponse().getStatus()).isEqualTo(200);
        desktop.csrf();
        assertThat(desktop.call("POST","/api/v1/auth/desktop/exchange",proof,null).getResponse().getStatus()).isEqualTo(401);
        assertThat(json.readTree(desktop.call("GET","/api/v1/me",null,null).getResponse().getContentAsString()).get("id").asText()).isEqualTo(userId);
        assertThat(desktop.call("DELETE","/api/v1/auth/session",null,null).getResponse().getStatus()).isEqualTo(204);
        assertThat(desktop.call("GET","/api/v1/me",null,null).getResponse().getStatus()).isEqualTo(401);
        assertThat(web.call("GET","/api/v1/me",null,null).getResponse().getStatus()).isEqualTo(200);
        var expired=json.readTree(web.call("POST","/api/v1/auth/desktop/grants",grant,null).getResponse().getContentAsString()).get("code").asText();
        jdbc.update("UPDATE desktop_login_grants SET expires_at=now()-interval '1 second' WHERE code_hash=?",IdentityService.tokenHash(expired));
        desktop.csrf();
        assertThat(desktop.call("POST","/api/v1/auth/desktop/exchange",Map.of("code",expired,"state",state,"verifier",verifier),null).getResponse().getStatus()).isEqualTo(401);
    }

    @Test void guestSessionAndProviderShapesMatchTheWebClient() throws Exception {
        var b = new Browser();
        var session = b.call("GET", "/api/v1/auth/session", null, null).getResponse();
        assertThat(session.getStatus()).isEqualTo(200);
        assertThat(json.readTree(session.getContentAsString()).get("authenticated").asBoolean()).isFalse();
        assertThat(json.readTree(session.getContentAsString()).get("user").isNull()).isTrue();
        var providers = b.call("GET", "/api/v1/auth/providers", null, null).getResponse();
        assertThat(providers.getStatus()).isEqualTo(200);
        assertThat(json.readTree(providers.getContentAsString()).get(0).get("id").asText()).isEqualTo("google");
        assertThat(json.readTree(providers.getContentAsString()).get(0).get("enabled").asBoolean()).isTrue();
    }

    @Test void profileUsesVersionPreconditionsAndDoesNotAcceptMassAssignment() throws Exception {
        var b = new Browser(); b.login();
        var session = b.call("GET", "/api/v1/auth/session", null, null).getResponse();
        assertThat(session.getStatus()).isEqualTo(200);
        var user = json.readTree(session.getContentAsString()).get("user");
        assertThat(user.has("createdAt") && user.has("locale") && user.has("version")).isTrue();
        assertThat(user.has("passwordHash") || user.has("authVersion")).isFalse();
        var edit = Map.of("handle", user.get("handle").asText(), "displayName", "GAVIX creator", "bio", "Hello", "locale", "en");
        assertThat(b.call("PATCH", "/api/v1/me", edit, null).getResponse().getStatus()).isEqualTo(428);
        var saved = b.call("PATCH", "/api/v1/me", edit, "\"0\"").getResponse();
        assertThat(saved.getStatus()).as(saved.getContentAsString()).isEqualTo(200);
        assertThat(saved.getHeader("ETag")).isEqualTo("\"1\"");
        assertThat(json.readTree(saved.getContentAsString()).get("locale").asText()).isEqualTo("en");
        assertThat(b.call("PATCH", "/api/v1/me", edit, "\"0\"").getResponse().getStatus()).isEqualTo(412);
        assertThat(b.call("PATCH", "/api/v1/me", Map.of("id", UUID.randomUUID()), "\"1\"").getResponse().getStatus()).isEqualTo(400);
        var connections = b.call("GET", "/api/v1/me/connections", null, null).getResponse();
        assertThat(connections.getStatus()).isEqualTo(200);
        assertThat(connections.getContentAsString()).isEqualTo("[]");
    }

    @Test void uiOAuthStartRequiresCsrfAndDoesNotSwitchAnExistingAccount() throws Exception {
        var b = new Browser();
        var start = Map.of("locale", "en", "returnTo", "https://attacker.invalid/");
        assertThat(b.call("POST", "/api/v1/auth/oauth/google", start, null).getResponse().getStatus()).isEqualTo(403);
        b.csrf();
        var accepted = b.call("POST", "/api/v1/auth/oauth/google", start, null).getResponse();
        assertThat(accepted.getStatus()).isEqualTo(200);
        assertThat(accepted.getContentAsString()).contains("/oauth2/authorization/google").doesNotContain("attacker");
        b.login();
        assertThat(b.call("POST", "/api/v1/auth/oauth/google", start, null).getResponse().getStatus()).isEqualTo(409);
    }

    @Test void anonymousLogoutWithCsrfIsIdempotent() throws Exception {
        var b = new Browser(); b.csrf();
        assertThat(b.call("DELETE", "/api/v1/auth/session", null, null).getResponse().getStatus()).isEqualTo(204);
    }

    @Test void legacyIdentityWithoutEmailCanStillAuthenticateItsOriginalOwner() {
        UUID id = UUID.randomUUID();
        String subject = "legacy-" + id;
        jdbc.update("INSERT INTO users(id,handle,display_name,preferred_locale) VALUES (?,?,?,'vi')",
                id,"legacy_"+id.toString().substring(0,8),"Legacy user");
        jdbc.update("INSERT INTO user_roles(user_id,role) VALUES (?,'USER')",id);
        jdbc.update("INSERT INTO oauth_identities(provider,subject,user_id) VALUES ('github',?,?)",subject,id);
        var user = identity.oauth("github",subject,null,"vi",null,null);
        assertThat(user.id()).isEqualTo(id);
        assertThat(user.email()).isNull();
        assertThat(user.emailVerified()).isFalse();
    }

    @Test void concurrentProfileUpdatesHaveOneWinnerAndADurableVersion() throws Exception {
        String key = UUID.randomUUID().toString();
        var user = identity.oauth("google",key,key+"@example.com","vi",null,null);
        var edit = new com.gavix.identity.application.ProfileService.Edit(user.handle(),"Concurrent","","vi");
        java.util.concurrent.Callable<Integer> update = () -> {
            try { assertThat(profiles.update(user.id(),0,edit).version()).isEqualTo(1); return 200; }
            catch (com.gavix.identity.api.AuthException ex) { return ex.status(); }
        };
        try (var executor = java.util.concurrent.Executors.newFixedThreadPool(2)) {
            var results = executor.invokeAll(java.util.List.of(update,update));
            assertThat(java.util.List.of(results.get(0).get(),results.get(1).get())).containsExactlyInAnyOrder(200,412);
        }
        assertThat(jdbc.queryForObject("SELECT lock_version FROM users WHERE id=?",Long.class,user.id())).isEqualTo(1);
    }
}
