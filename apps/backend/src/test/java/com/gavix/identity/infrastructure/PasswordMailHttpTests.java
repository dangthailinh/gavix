package com.gavix.identity.infrastructure;

import com.gavix.PostgresTestSupport;
import com.gavix.identity.TurnstileProperties;
import com.sun.net.httpserver.HttpServer;
import java.net.*;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.time.*;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.*;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.*;
import tools.jackson.databind.ObjectMapper;
import static org.assertj.core.api.Assertions.*;

@SpringBootTest(webEnvironment=SpringBootTest.WebEnvironment.RANDOM_PORT, properties={
    "spring.mail.host=127.0.0.1", "gavix.auth.google-client-id=", "gavix.auth.google-client-secret=",
    "gavix.auth.github-client-id=", "gavix.auth.github-client-secret="})
@ActiveProfiles("test")
@Import(PasswordMailHttpTests.ProviderFixture.class)
class PasswordMailHttpTests extends PostgresTestSupport {
    static final SmtpTestInbox inbox;
    static final HttpServer provider;
    static final Map<String,String> challenges = new ConcurrentHashMap<>();
    static {
        try {
            inbox=new SmtpTestInbox();
            provider=HttpServer.create(new InetSocketAddress("127.0.0.1",0),0);
            provider.createContext("/siteverify", exchange -> {
                String form=new String(exchange.getRequestBody().readAllBytes(),StandardCharsets.UTF_8);
                Map<String,String> fields=new HashMap<>();
                for(String part:form.split("&")) {var pair=part.split("=",2);fields.put(pair[0],URLDecoder.decode(pair[1],StandardCharsets.UTF_8));}
                String action=challenges.get(fields.get("response"));
                String body=action==null?"{\"success\":false}":"{\"success\":true,\"hostname\":\"localhost\",\"action\":\""+action+"\",\"challenge_ts\":\""+Instant.now()+"\"}";
                byte[] bytes=body.getBytes(StandardCharsets.UTF_8);exchange.sendResponseHeaders(200,bytes.length);
                try(var output=exchange.getResponseBody()) {output.write(bytes);}
            });
            provider.start();
        } catch(Exception ex) {throw new ExceptionInInitializerError(ex);}
    }
    @TestConfiguration(proxyBeanMethods=false)
    static class ProviderFixture {
        @Bean @Primary TurnstileClient fixtureTurnstile(ObjectMapper json) {
            return new TurnstileClient(new TurnstileProperties("fixture-site","fixture-secret"),"localhost",json,
                    URI.create("http://127.0.0.1:"+provider.getAddress().getPort()+"/siteverify"));
        }
    }
    @DynamicPropertySource static void smtp(DynamicPropertyRegistry registry) {registry.add("spring.mail.port",inbox::port);}
    @LocalServerPort int port;
    @Autowired ObjectMapper json;
    @Autowired JdbcTemplate db;
    @Autowired AuthMailWorker mail;
    @BeforeEach void reset() {db.execute("TRUNCATE users,auth_challenge_uses,spring_session CASCADE");}
    @AfterAll static void stop() throws Exception {provider.stop(0);inbox.close();}
    final class BrowserSession {
        final CookieManager cookies=new CookieManager(null,CookiePolicy.ACCEPT_ALL);
        final HttpClient client=HttpClient.newBuilder().cookieHandler(cookies).connectTimeout(Duration.ofSeconds(5)).build();
        String csrf;
        HttpResponse<String> call(String method,String path,Object body,String challenge) throws Exception {
            var request=HttpRequest.newBuilder(URI.create("http://127.0.0.1:"+port+"/api/v1"+path)).timeout(Duration.ofSeconds(15));
            if(!method.equals("GET")) {
                request.header("Origin","http://localhost:8080");
                if(csrf!=null)request.header("X-CSRF-TOKEN",csrf);
            }
            if(challenge!=null)request.header("X-Turnstile-Token",challenge);
            if(body!=null)request.header("Content-Type","application/json");
            return client.send(request.method(method,body==null?HttpRequest.BodyPublishers.noBody():HttpRequest.BodyPublishers.ofString(json.writeValueAsString(body))).build(),HttpResponse.BodyHandlers.ofString());
        }
        void csrf() throws Exception {csrf=json.readTree(call("GET","/auth/csrf",null,null).body()).path("token").asText();assertThat(csrf).isNotBlank();}
    }
    String challenge(String action) {String token=UUID.randomUUID().toString();challenges.put(token,action);return token;}
    @Test void registrationVerificationLoginAndResetUseRealHttpSessionsAndSmtp() throws Exception {
        var user=new BrowserSession();String email="http-account@example.test",password="Initial passphrase 42!",next="Replacement passphrase 67!";
        var registration=Map.of("email",email,"handle","http_account","password",password,"locale","vi");
        assertThat(user.call("GET","/auth/config",null,null).body()).contains("\"passwordEnabled\":true").doesNotContain("fixture-secret");
        assertThat(user.call("POST","/auth/registrations",registration,challenge("register")).statusCode()).isEqualTo(403);
        user.csrf();
        assertThat(user.call("POST","/auth/registrations",registration,null).statusCode()).isEqualTo(403);
        assertThat(user.call("POST","/auth/registrations",registration,challenge("login")).statusCode()).isEqualTo(403);
        assertThat(db.queryForObject("SELECT count(*) FROM users",Integer.class)).isZero();
        assertThat(user.call("POST","/auth/registrations",registration,challenge("register")).statusCode()).isEqualTo(202);
        assertThat(db.queryForObject("SELECT password_hash FROM users WHERE email=?",String.class,email)).startsWith("$argon2").isNotEqualTo(password);
        mail.processOne();String verification=inbox.takeToken(email);
        assertThat(user.call("POST","/auth/email-verifications",Map.of("token",verification),null).statusCode()).isEqualTo(204);
        assertThat(user.call("POST","/auth/email-verifications",Map.of("token",verification),null).statusCode()).isEqualTo(422);
        String used=challenge("login");
        assertThat(user.call("POST","/auth/sessions",Map.of("email",email,"password","Incorrect passphrase!"),used).statusCode()).isEqualTo(401);
        assertThat(user.call("POST","/auth/sessions",Map.of("email",email,"password",password),used).statusCode()).isEqualTo(403);
        assertThat(user.call("POST","/auth/sessions",Map.of("email",email,"password",password),challenge("login")).statusCode()).isEqualTo(200);
        var me=json.readTree(user.call("GET","/me",null,null).body());
        assertThat(me.path("emailVerified").asBoolean()).isTrue();assertThat(me.path("roles").toString()).isEqualTo("[\"USER\"]");
        user.csrf();assertThat(user.call("DELETE","/auth/session",null,null).statusCode()).isEqualTo(204);
        assertThat(user.call("GET","/me",null,null).statusCode()).isEqualTo(401);
        user.csrf();assertThat(user.call("POST","/auth/sessions",Map.of("email",email,"password",password),challenge("login")).statusCode()).isEqualTo(200);
        var recovery=new BrowserSession();recovery.csrf();
        assertThat(recovery.call("POST","/auth/password-reset-requests",Map.of("email",email,"locale","en"),challenge("reset_password")).statusCode()).isEqualTo(202);
        mail.processOne();String reset=inbox.takeToken(email);
        assertThat(recovery.call("POST","/auth/password-resets",Map.of("token",reset,"newPassword",next),null).statusCode()).isEqualTo(204);
        assertThat(user.call("GET","/me",null,null).statusCode()).isEqualTo(401);
        assertThat(recovery.call("POST","/auth/password-resets",Map.of("token",reset,"newPassword",next),null).statusCode()).isEqualTo(422);
        assertThat(recovery.call("POST","/auth/sessions",Map.of("email",email,"password",password),challenge("login")).statusCode()).isEqualTo(401);
        assertThat(recovery.call("POST","/auth/sessions",Map.of("email",email,"password",next),challenge("login")).statusCode()).isEqualTo(200);
        assertThat(recovery.call("GET","/me",null,null).statusCode()).isEqualTo(200);
    }
}
