package com.gavix.games;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

@ConfigurationProperties("gavix.drive")
public record DriveProperties(@DefaultValue("false") boolean enabled,
        @DefaultValue("") String clientId, @DefaultValue("") String clientSecret,
        @DefaultValue("") String refreshToken, @DefaultValue("") String folderId,
        @DefaultValue("") String uploadKey, @DefaultValue("false") boolean scanEnabled,
        @DefaultValue("localhost") String scannerHost, @DefaultValue("3310") int scannerPort,
        @DefaultValue("true") boolean jobsEnabled) {
    public static final long MAX_FILE = 100L * 1024 * 1024;
    public static final long USER_QUOTA = 1024L * 1024 * 1024;
    public static final long TOTAL_QUOTA = 10L * USER_QUOTA;
    public DriveProperties {
        if (enabled && (clientId.isBlank() || clientSecret.isBlank() || refreshToken.isBlank()
                || !folderId.matches("[A-Za-z0-9_-]{10,200}") || uploadKey.isBlank()))
            throw new IllegalArgumentException("Drive enabled requires separate OAuth credentials, folder and encryption key");
    }
    // Prevent accidental logging of record-generated credential values.
    @Override public String toString() { return "DriveProperties[enabled=" + enabled + "]"; }
}
