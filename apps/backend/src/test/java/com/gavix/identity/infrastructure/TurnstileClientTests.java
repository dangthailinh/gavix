package com.gavix.identity.infrastructure;

import com.gavix.identity.TurnstileProperties;
import com.gavix.identity.api.AuthException;
import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.concurrent.atomic.AtomicReference;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;
import static org.assertj.core.api.Assertions.*;

class TurnstileClientTests {
    HttpServer server;
    TurnstileClient client;
    AtomicReference<String> body = new AtomicReference<>();
    AtomicReference<String> received = new AtomicReference<>();
    int status = 200;
    @BeforeEach void start() throws Exception {
        server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/verify", exchange -> {
            received.set(new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8));
            byte[] bytes = body.get().getBytes(StandardCharsets.UTF_8);
            exchange.sendResponseHeaders(status, bytes.length);
            try (var stream = exchange.getResponseBody()) { stream.write(bytes); }
        });
        server.start();
        client = new TurnstileClient(new TurnstileProperties("site", "private-test-secret"), "gavix.example", new JsonMapper(),
                URI.create("http://127.0.0.1:"+server.getAddress().getPort()+"/verify"));
        body.set(success("gavix.example", "login", Instant.now()));
    }
    @AfterEach void stop() { server.stop(0); }
    String success(String host, String action, Instant time) {
        return "{\"success\":true,\"hostname\":\""+host+"\",\"action\":\""+action+"\",\"challenge_ts\":\""+time+"\"}";
    }
    void denied(String code) {
        assertThatThrownBy(() -> client.verify("a+b&c", "login", "192.0.2.1"))
                .isInstanceOfSatisfying(AuthException.class, ex -> assertThat(ex.code()).isEqualTo(code));
    }
    @Test void verifiesActionHostnameTimestampAndEncodesPayload() {
        client.verify("a+b&c", "login", "192.0.2.1");
        assertThat(received.get()).contains("response=a%2Bb%26c", "remoteip=192.0.2.1", "secret=private-test-secret");
    }
    @Test void rejectsInvalidExpiredAndReplayedProviderTokens() {
        body.set("{\"success\":false,\"error-codes\":[\"timeout-or-duplicate\"]}"); denied("CHALLENGE_FAILED");
        body.set(success("gavix.example", "login", Instant.now().minusSeconds(301))); denied("CHALLENGE_FAILED");
        body.set(success("gavix.example", "login", Instant.now().plusSeconds(90))); denied("CHALLENGE_FAILED");
    }
    @Test void rejectsCrossOriginAndCrossActionTokens() {
        body.set(success("attacker.example", "login", Instant.now())); denied("CHALLENGE_FAILED");
        body.set(success("gavix.example", "register", Instant.now())); denied("CHALLENGE_FAILED");
    }
    @Test void providerErrorsAndMalformedResponsesFailClosed() {
        body.set("{\"success\":false,\"error-codes\":[\"invalid-input-secret\"]}"); denied("CHALLENGE_UNAVAILABLE");
        body.set("not json"); denied("CHALLENGE_UNAVAILABLE");
        status=500; denied("CHALLENGE_UNAVAILABLE");
        status=302; denied("CHALLENGE_UNAVAILABLE");
    }
    @Test void networkFailureNeverAllowsAuthentication() {
        server.stop(0); denied("CHALLENGE_UNAVAILABLE");
    }
    @Test void enablingPasswordsRequiresKeysAndForbidsProductionTestKeys() {
        var auth=new com.gavix.identity.AuthProperties("https://gavix.example","sender@example.com",true,true,
                java.time.Duration.ofMinutes(30),java.time.Duration.ofDays(1),java.time.Duration.ofDays(7),"","","","");
        assertThatThrownBy(() -> new TurnstileClient(new TurnstileProperties("",""),auth,new JsonMapper()))
                .isInstanceOf(IllegalArgumentException.class).hasMessageContaining("requires");
        assertThatThrownBy(() -> new TurnstileClient(new TurnstileProperties("1x00000000000000000000AA","1x0000000000000000000000000000000AA"),auth,new JsonMapper()))
                .isInstanceOf(IllegalArgumentException.class).hasMessageContaining("test keys");
    }
}
