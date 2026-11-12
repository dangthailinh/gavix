package com.gavix.identity;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("gavix.turnstile")
public record TurnstileProperties(String siteKey, String secretKey) {
    public boolean configured() {
        return siteKey != null && !siteKey.isBlank() && secretKey != null && !secretKey.isBlank();
    }
    // Configuration records must not leak secrets through their generated toString.
    @Override public String toString() { return "TurnstileProperties[redacted]"; }
}
