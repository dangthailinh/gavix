package com.gavix.games;

import java.io.InputStream;
import java.util.UUID;

/** Binary transfer stays outside the platform HTTP API. R2 can implement this boundary later. */
public interface GameStorage {
    record FileInfo(long bytes, String sha256, boolean publicRead) {}
    String allocateId();
    String begin(String fileId, UUID releaseId, long bytes);
    FileInfo inspect(String fileId);
    InputStream open(String fileId);
    void publish(String fileId);
    void delete(String fileId);
    String downloadPage(String fileId);
}
