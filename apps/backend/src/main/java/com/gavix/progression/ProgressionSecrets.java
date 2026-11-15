package com.gavix.progression;

import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.*;

final class ProgressionSecrets {
    private static final SecureRandom RANDOM=new SecureRandom();
    private ProgressionSecrets() {}
    static String create() {byte[] bytes=new byte[32];RANDOM.nextBytes(bytes);return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);}
    static String hash(String value) {
        try {return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8)));}
        catch(NoSuchAlgorithmException ex) {throw new IllegalStateException(ex);}
    }
}
