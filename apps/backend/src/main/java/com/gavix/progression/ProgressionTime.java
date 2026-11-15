package com.gavix.progression;

import java.time.Instant;
import org.springframework.stereotype.Component;

/** A replaceable clock boundary keeps elapsed-time and expiry tests deterministic. */
@Component
class ProgressionTime {
    public Instant now() {return Instant.now();}
}
