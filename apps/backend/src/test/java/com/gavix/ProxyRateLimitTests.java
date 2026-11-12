package com.gavix;

import java.net.CookieManager;
import java.net.CookiePolicy;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.context.ActiveProfiles;
import tools.jackson.databind.ObjectMapper;
import static org.assertj.core.api.Assertions.assertThat;

abstract class ProxyRateLimitSupport extends PostgresTestSupport {
    @LocalServerPort int port;
    @Autowired ObjectMapper json;
    void verifyClientSeparation(boolean trusted) throws Exception {
        var client = HttpClient.newBuilder().cookieHandler(new CookieManager(null,CookiePolicy.ACCEPT_ALL)).build();
        URI csrfUrl = URI.create("http://127.0.0.1:"+port+"/api/v1/auth/csrf");
        String csrf = json.readTree(client.send(HttpRequest.newBuilder(csrfUrl).GET().build(),
                HttpResponse.BodyHandlers.ofString()).body()).get("token").asText();
        URI login = URI.create("http://127.0.0.1:"+port+"/api/v1/auth/oauth/google");
        for (int i=0; i<21; i++) {
            assertThat(client.send(request(login,csrf,"198.51.100.1"),HttpResponse.BodyHandlers.ofString()).statusCode())
                    .as("request %s",i).isEqualTo(i<20 ? 200 : 429);
        }
        // With a trusted proxy this is another visitor; without trust a forged header is ignored.
        assertThat(client.send(request(login,csrf,"198.51.100.2"),HttpResponse.BodyHandlers.ofString()).statusCode())
                .isEqualTo(trusted ? 200 : 429);
    }
    private HttpRequest request(URI uri,String csrf,String ip) {
        return HttpRequest.newBuilder(uri).header("Origin","http://localhost:8080")
                .header("X-Forwarded-For",ip).header("X-CSRF-TOKEN",csrf).header("Content-Type","application/json")
                .POST(HttpRequest.BodyPublishers.ofString("{\"locale\":\"vi\"}")).build();
    }
}

@SpringBootTest(webEnvironment=SpringBootTest.WebEnvironment.RANDOM_PORT,
        properties="server.tomcat.remoteip.internal-proxies=127[.]0[.]0[.]1")
@ActiveProfiles("test")
class TrustedProxyRateLimitTests extends ProxyRateLimitSupport {
    @Test void trustedProxySeparatesVisitors() throws Exception { verifyClientSeparation(true); }
}

@SpringBootTest(webEnvironment=SpringBootTest.WebEnvironment.RANDOM_PORT,
        properties="server.tomcat.remoteip.internal-proxies=^$")
@ActiveProfiles("test")
class UntrustedProxyRateLimitTests extends ProxyRateLimitSupport {
    @Test void directClientsCannotBypassLimitsWithForgedHeaders() throws Exception { verifyClientSeparation(false); }
}
