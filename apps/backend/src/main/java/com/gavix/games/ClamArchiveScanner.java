package com.gavix.games;

import com.gavix.shared.ApiException;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.concurrent.*;

final class ClamArchiveScanner implements ArchiveScanner {
    private final DriveProperties config;
    ClamArchiveScanner(DriveProperties config) { this.config = config; }
    @Override public void scan(InputStream stream, long expectedBytes, String expectedHash) {
        if (!config.scanEnabled()) throw new ApiException(503, "SCANNER_UNAVAILABLE");
        // Closing both sockets enforces a wall-clock bound, including stalled HTTP body reads/writes.
        var deadline = Executors.newSingleThreadScheduledExecutor();
        try (var input = stream; var socket = new Socket()) {
            deadline.schedule(() -> { try { input.close(); } catch (IOException ignored) {} try { socket.close(); } catch (IOException ignored) {} }, 180, TimeUnit.SECONDS);
            socket.connect(new InetSocketAddress(config.scannerHost(), config.scannerPort()), 5000);
            socket.setSoTimeout(120000);
            var output = new DataOutputStream(socket.getOutputStream());
            output.write("zINSTREAM\0".getBytes(StandardCharsets.US_ASCII));
            var digest = MessageDigest.getInstance("SHA-256");
            byte[] buffer = new byte[64 * 1024];
            byte[] signature = new byte[4];
            long count = 0;
            for (int read; (read = input.read(buffer)) != -1;) {
                for (int i = 0; i < read && count + i < 4; i++) signature[(int) count + i] = buffer[i];
                count += read;
                if (count > expectedBytes || count > DriveProperties.MAX_FILE) throw new ApiException(422, "FILE_SIZE_MISMATCH");
                digest.update(buffer, 0, read); output.writeInt(read); output.write(buffer, 0, read);
            }
            output.writeInt(0); output.flush();
            var verdict = new ByteArrayOutputStream();
            for (int b; (b = socket.getInputStream().read()) > 0;) {
                if (verdict.size() >= 1024) throw new ApiException(503, "SCANNER_UNAVAILABLE");
                verdict.write(b);
            }
            String result = verdict.toString(StandardCharsets.UTF_8);
            if (result.endsWith(" FOUND")) throw new ApiException(422, "FILE_REJECTED_BY_SCANNER");
            if (!result.equals("stream: OK")) throw new ApiException(503, "SCANNER_UNAVAILABLE");
            if (count != expectedBytes || !HexFormat.of().formatHex(digest.digest()).equals(expectedHash))
                throw new ApiException(422, "FILE_HASH_MISMATCH");
            if (signature[0] != 'P' || signature[1] != 'K' || signature[2] != 3 || signature[3] != 4)
                throw new ApiException(422, "INVALID_ZIP");
        } catch (ApiException ex) { throw ex; }
        catch (Exception ex) { throw new ApiException(503, "SCANNER_UNAVAILABLE"); }
        finally { deadline.shutdownNow(); }
    }
}
