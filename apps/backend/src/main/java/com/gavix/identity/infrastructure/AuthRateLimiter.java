package com.gavix.identity.infrastructure;

import java.time.Clock;
import java.time.Duration;
import java.util.HashMap;
import java.util.Map;
import org.springframework.stereotype.Component;

/** Single-instance limiter. Use shared state before running multiple API replicas. */
@Component
public class AuthRateLimiter {
    private final Map<String, Bucket> buckets = new HashMap<>();
    private final Clock clock;
    public AuthRateLimiter() { this(Clock.systemUTC()); }
    AuthRateLimiter(Clock clock) { this.clock = clock; }
    private record Bucket(int count, long expiresAt) {}
    public synchronized long acquire(String key, int limit, Duration window) {
        long now = clock.millis();
        buckets.entrySet().removeIf(entry -> entry.getValue().expiresAt <= now);
        var bucket = buckets.get(key);
        if (bucket != null && bucket.count >= limit) return Math.max(1, (bucket.expiresAt-now+999)/1000);
        if (bucket == null && buckets.size() >= 20000) return 60;
        buckets.put(key, new Bucket(bucket == null ? 1 : bucket.count+1, bucket == null ? now+window.toMillis() : bucket.expiresAt));
        return 0;
    }
    public synchronized void refund(String key) {
        var bucket = buckets.get(key);
        if (bucket == null) return;
        if (bucket.count <= 1) buckets.remove(key);
        else buckets.put(key, new Bucket(bucket.count-1, bucket.expiresAt));
    }
}
