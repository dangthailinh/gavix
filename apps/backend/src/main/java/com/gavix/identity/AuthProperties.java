package com.gavix.identity;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("gavix.auth")
public record AuthProperties(String origin, String mailFrom, boolean mailJobsEnabled, boolean passwordAuthEnabled,
        Duration tokenTtl, Duration verificationTtl, Duration absoluteSessionTtl,
        String googleClientId, String googleClientSecret, String githubClientId, String githubClientSecret) {
    public AuthProperties {
        var uri = java.net.URI.create(origin);
        if (uri.getHost() == null || uri.getUserInfo() != null || uri.getQuery() != null
                || uri.getFragment() != null || (uri.getPath() != null && !uri.getPath().isEmpty())
                || !("https".equals(uri.getScheme()) || ("http".equals(uri.getScheme())
                && ("localhost".equals(uri.getHost()) || "127.0.0.1".equals(uri.getHost()))))) {
            throw new IllegalArgumentException("APP_ORIGIN must be an HTTPS origin (HTTP allowed on loopback only)");
        }
    }
}
