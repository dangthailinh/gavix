package com.gavix.security;

import com.gavix.account.AccountService;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.session.jdbc.JdbcIndexedSessionRepository;
import org.springframework.test.context.ActiveProfiles;
import static org.assertj.core.api.Assertions.*;

@SpringBootTest(webEnvironment=SpringBootTest.WebEnvironment.RANDOM_PORT, properties={
    "server.servlet.session.cookie.name=gavix-test-session", "spring.datasource.url=jdbc:h2:mem:gavix-http-test;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE;DB_CLOSE_DELAY=-1"})
@ActiveProfiles("test")
class PersistentSessionTest {
    @Autowired JdbcIndexedSessionRepository sessions;
    @Autowired AccountService accounts;
    @Value("${local.server.port}") int port;
    @Test void databaseSessionSurvivesSerializationAndLogoutRevokesIt() throws Exception { verifySession(sessions); }
    private <S extends org.springframework.session.Session> void verifySession(org.springframework.session.SessionRepository<S> repository) throws Exception {
        var user = accounts.signIn("google", "http-session-user", "HTTP Test", null);
        var context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(UsernamePasswordAuthenticationToken.authenticated(new GavixPrincipal(user.id()), null, List.of(new SimpleGrantedAuthority("ROLE_USER"))));
        var session = repository.createSession();
        session.setAttribute(HttpSessionSecurityContextRepository.SPRING_SECURITY_CONTEXT_KEY, context);
        repository.save(session);
        String cookie = "gavix-test-session=" + Base64.getEncoder().encodeToString(session.getId().getBytes(StandardCharsets.UTF_8));
        var client = HttpClient.newHttpClient();
        String base = "http://127.0.0.1:" + port;
        var profile = client.send(HttpRequest.newBuilder(URI.create(base + "/api/v1/me")).header("Cookie", cookie).GET().build(), HttpResponse.BodyHandlers.ofString());
        assertThat(profile.statusCode()).isEqualTo(200);
        assertThat(profile.body()).contains(user.id().toString());
        assertThat(profile.headers().firstValue("Cache-Control").orElse("")).contains("no-store");
        var csrf = client.send(HttpRequest.newBuilder(URI.create(base + "/api/v1/auth/csrf")).header("Cookie", cookie).GET().build(), HttpResponse.BodyHandlers.ofString());
        String csrfToken = com.jayway.jsonpath.JsonPath.read(csrf.body(), "$.token");
        String csrfHeader = com.jayway.jsonpath.JsonPath.read(csrf.body(), "$.headerName");
        var logout = client.send(HttpRequest.newBuilder(URI.create(base + "/api/v1/auth/session")).header("Cookie", cookie).header(csrfHeader, csrfToken).DELETE().build(), HttpResponse.BodyHandlers.ofString());
        assertThat(logout.statusCode()).isEqualTo(204);
        assertThat(repository.findById(session.getId())).isNull();
        var replay = client.send(HttpRequest.newBuilder(URI.create(base + "/api/v1/me")).header("Cookie", cookie).GET().build(), HttpResponse.BodyHandlers.ofString());
        assertThat(replay.statusCode()).isEqualTo(401);
    }
    @Test void anonymousCsrfSessionHasExpectedCookieAttributes() throws Exception {
        var response = HttpClient.newHttpClient().send(HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/api/v1/auth/csrf")).GET().build(), HttpResponse.BodyHandlers.ofString());
        assertThat(response.statusCode()).isEqualTo(200);
        assertThat(response.headers().firstValue("Set-Cookie").orElse("")).contains("gavix-test-session=", "HttpOnly", "SameSite=Lax", "Path=/").doesNotContain("Domain=");
    }
}
