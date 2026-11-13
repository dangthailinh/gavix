package com.gavix.identity.infrastructure;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import com.gavix.identity.AuthProperties;
import com.gavix.identity.TurnstileProperties;
import com.gavix.identity.api.AuthException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import tools.jackson.databind.ObjectMapper;

@Component
public class TurnstileClient {
    private final TurnstileProperties properties;
    private final ObjectMapper json;
    private final URI endpoint;
    private final String hostname;
    private final HttpClient http;

    @Autowired
    public TurnstileClient(TurnstileProperties properties, AuthProperties auth, ObjectMapper json) {
        this(properties, URI.create(auth.origin()).getHost(), json,
                URI.create("https://challenges.cloudflare.com/turnstile/v0/siteverify"));
        if (auth.passwordAuthEnabled() && !properties.configured()) {
            throw new IllegalArgumentException("Password authentication requires TURNSTILE_SITE_KEY and TURNSTILE_SECRET_KEY");
        }
        if (auth.passwordAuthEnabled() && auth.origin().startsWith("https:")
                && (properties.siteKey().matches("[123]x0+.*") || properties.secretKey().matches("[123]x0+.*"))) {
            throw new IllegalArgumentException("Turnstile test keys are forbidden on HTTPS deployments");
        }
    }

    // Package-private endpoint injection for protocol tests; no runtime URL override/SSRF surface.
    TurnstileClient(TurnstileProperties properties, String hostname, ObjectMapper json, URI endpoint) {
        this.properties = properties;
        this.hostname = hostname;
        this.json = json;
        this.endpoint = endpoint;
        this.http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(3))
                .followRedirects(HttpClient.Redirect.NEVER).build();
    }

    public void verify(String token, String action, String remoteIp) {
        if (!properties.configured()) throw new AuthException(503, "CHALLENGE_UNAVAILABLE");
        String form = "secret=" + encode(properties.secretKey()) + "&response=" + encode(token)
                + "&remoteip=" + encode(remoteIp);
        var request = HttpRequest.newBuilder(endpoint).timeout(Duration.ofSeconds(5))
                .header("Content-Type", "application/x-www-form-urlencoded")
                .POST(HttpRequest.BodyPublishers.ofString(form)).build();
        try {
            var response = http.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() != 200 || response.body().length() > 16384)
                throw new AuthException(503, "CHALLENGE_UNAVAILABLE");
            var result = json.readTree(response.body());
            if (!result.path("success").asBoolean(false)) {
                String errors = result.path("error-codes").toString();
                boolean unavailable = errors.contains("internal-error") || errors.contains("secret");
                throw new AuthException(unavailable ? 503 : 403,
                        unavailable ? "CHALLENGE_UNAVAILABLE" : "CHALLENGE_FAILED");
            }
            if (!hostname.equals(result.path("hostname").asText()) || !action.equals(result.path("action").asText()))
                throw new AuthException(403, "CHALLENGE_FAILED");
            Instant issued = Instant.parse(result.path("challenge_ts").asText());
            Instant now = Instant.now();
            if (issued.isBefore(now.minusSeconds(300)) || issued.isAfter(now.plusSeconds(30)))
                throw new AuthException(403, "CHALLENGE_FAILED");
        } catch (AuthException ex) {
            throw ex;
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            throw new AuthException(503, "CHALLENGE_UNAVAILABLE");
        } catch (Exception ex) {
            // Never include tokens, provider bodies, request URLs or credentials in errors/logs.
            throw new AuthException(503, "CHALLENGE_UNAVAILABLE");
        }
    }
    private static String encode(String value) { return URLEncoder.encode(value, StandardCharsets.UTF_8); }
}
