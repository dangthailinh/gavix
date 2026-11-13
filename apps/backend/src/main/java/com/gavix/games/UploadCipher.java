package com.gavix.games;

import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.UUID;
import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;

final class UploadCipher {
    private final byte[] key;
    UploadCipher(String encoded) {
        key = encoded.isBlank() ? null : Base64.getDecoder().decode(encoded);
        if (key != null && key.length != 32) throw new IllegalArgumentException("Drive upload key must be 32 bytes");
    }
    String encrypt(UUID id, String value) { return crypt(id, value, true); }
    String decrypt(UUID id, String value) { return crypt(id, value, false); }
    private String crypt(UUID id, String value, boolean encrypt) {
        try {
            byte[] nonce = new byte[12];
            byte[] input;
            if (encrypt) { new SecureRandom().nextBytes(nonce); input = value.getBytes(StandardCharsets.UTF_8); }
            else { var parts = value.split("\\.", 2); nonce = Base64.getDecoder().decode(parts[0]); input = Base64.getDecoder().decode(parts[1]); }
            var cipher = Cipher.getInstance("AES/GCM/NoPadding");
            cipher.init(encrypt ? Cipher.ENCRYPT_MODE : Cipher.DECRYPT_MODE, new SecretKeySpec(key, "AES"), new GCMParameterSpec(128, nonce));
            cipher.updateAAD(id.toString().getBytes(StandardCharsets.UTF_8));
            byte[] result = cipher.doFinal(input);
            return encrypt ? Base64.getEncoder().encodeToString(nonce) + "." + Base64.getEncoder().encodeToString(result)
                    : new String(result, StandardCharsets.UTF_8);
        } catch (Exception ex) { throw new com.gavix.shared.ApiException(503, "UPLOAD_KEY_UNAVAILABLE"); }
    }
}
