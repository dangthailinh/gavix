package com.gavix.games;

import com.gavix.shared.ApiException;
import com.sun.net.httpserver.HttpServer;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;
import java.util.concurrent.*;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.ObjectMapper;
import static org.assertj.core.api.Assertions.*;

class DriveProtocolTests {
    static DriveProperties properties(int port) { return new DriveProperties(true,"client","secret","refresh","private_folder",Base64.getEncoder().encodeToString(new byte[32]),true,"127.0.0.1",port,false); }
    @Test void encryptedUploadCapabilityIsBoundToItsReleaseAndNeverPrinted() {
        var cipher = new UploadCipher(properties(3310).uploadKey());
        UUID id = UUID.randomUUID();
        String original="https://www.googleapis.com/upload/drive/v3/files?upload_id=secret";
        String encrypted=cipher.encrypt(id,original);
        assertThat(encrypted).doesNotContain("secret");
        assertThat(cipher.decrypt(id,encrypted)).isEqualTo(original);
        assertThatThrownBy(() -> cipher.decrypt(UUID.randomUUID(),encrypted)).isInstanceOf(ApiException.class);
        assertThat(properties(3310).toString()).doesNotContain("secret","refresh");
    }
    @Test void uploadUrlRejectsHostConfusionRedirectsAndCredentials() {
        GoogleDriveStorage.validateUploadUrl("https://www.googleapis.com/upload/drive/v3/files?upload_id=ok");
        for (String url:List.of("http://www.googleapis.com/upload/drive/v3/files?upload_id=a", "https://www.googleapis.com.evil.test/upload/drive/v3/files?upload_id=a", "https://user@www.googleapis.com/upload/drive/v3/files?upload_id=a", "https://www.googleapis.com/other?upload_id=a", "https://www.googleapis.com/upload/drive/v3/files?upload_id=a#fragment"))
            assertThatThrownBy(() -> GoogleDriveStorage.validateUploadUrl(url)).isInstanceOf(ApiException.class);
    }
    @Test void driveProtocolKeepsBearerServerSideCreatesPrivateFileAndPublishesOnlyExplicitly() throws Exception {
        var server=HttpServer.create(new InetSocketAddress("127.0.0.1",0),0);
        var requests=new CopyOnWriteArrayList<String>();
        var json=new ObjectMapper();
        server.createContext("/", exchange -> {
            String path=exchange.getRequestURI().getPath();
            requests.add(exchange.getRequestMethod()+" "+path);
            String body="{}";
            int status=200;
            if (path.equals("/token")) {
                String form=new String(exchange.getRequestBody().readAllBytes(),StandardCharsets.UTF_8);
                assertThat(form).contains("grant_type=refresh_token","refresh_token=refresh");
                body="{\"access_token\":\"server-only\",\"expires_in\":3600}";
            } else {
                assertThat(exchange.getRequestHeaders().getFirst("Authorization")).isEqualTo("Bearer server-only");
                if (path.endsWith("generateIds")) body="{\"ids\":[\"file_123\"]}";
                else if (path.equals("/upload")) {
                    var data=json.readTree(exchange.getRequestBody().readAllBytes());
                    assertThat(data.path("id").asText()).isEqualTo("file_123");
                    assertThat(data.has("permissions")).isFalse();
                    assertThat(exchange.getRequestHeaders().getFirst("X-Upload-Content-Length")).isEqualTo("12");
                    assertThat(exchange.getRequestHeaders().getFirst("Origin")).isEqualTo("https://gavix.example");
                    exchange.getResponseHeaders().add("Location","https://www.googleapis.com/upload/drive/v3/files?upload_id=capability");
                } else if (path.endsWith("permissions")) {
                    var data=json.readTree(exchange.getRequestBody().readAllBytes());
                    assertThat(data.path("type").asText()).isEqualTo("anyone");
                    assertThat(data.path("role").asText()).isEqualTo("reader");
                    assertThat(data.path("allowFileDiscovery").asBoolean()).isFalse();
                } else if (exchange.getRequestMethod().equals("DELETE")) status=404;
                else body=json.writeValueAsString(Map.of("mimeType",path.endsWith("private_folder")?"application/vnd.google-apps.folder":"application/zip","ownedByMe",true,"size",12,"sha256Checksum","abc","parents",List.of("private_folder"),"permissions",List.of(Map.of("type","user","role","owner"))));
            }
            byte[] bytes=body.getBytes(StandardCharsets.UTF_8);
            exchange.sendResponseHeaders(status,bytes.length); exchange.getResponseBody().write(bytes); exchange.close();
        });
        server.start();
        try {
            URI base=URI.create("http://127.0.0.1:"+server.getAddress().getPort()+"/");
            var drive=new GoogleDriveStorage(properties(3310),json,"https://gavix.example",base.resolve("drive/"),base.resolve("upload"),base.resolve("token"));
            assertThat(drive.allocateId()).isEqualTo("file_123");
            assertThat(drive.begin("file_123",UUID.randomUUID(),12)).contains("upload_id=capability").doesNotContain("server-only");
            assertThat(requests).noneMatch(path -> path.endsWith("permissions"));
            assertThat(drive.inspect("file_123").publicRead()).isFalse();
            drive.publish("file_123"); drive.delete("file_123");
            assertThat(requests.stream().filter(path -> path.equals("POST /token")).count()).isEqualTo(1);
            assertThat(requests).contains("POST /drive/files/file_123/permissions");
        } finally { server.stop(0); }
    }
    private void scanVerdict(String verdict, byte[] file, String hash) throws Exception {
        try (var server=new ServerSocket(0,1,InetAddress.getLoopbackAddress()); var worker=Executors.newSingleThreadExecutor()) {
            var task=worker.submit(() -> {
                try (var peer=server.accept()) {
                    var in=new DataInputStream(peer.getInputStream());
                    assertThat(new String(in.readNBytes(10),StandardCharsets.US_ASCII)).isEqualTo("zINSTREAM\0");
                    var received=new ByteArrayOutputStream();
                    for (int size;(size=in.readInt())!=0;) received.write(in.readNBytes(size));
                    assertThat(received.toByteArray()).isEqualTo(file);
                    peer.getOutputStream().write((verdict+"\0").getBytes(StandardCharsets.US_ASCII));
                } catch(IOException ex) { throw new UncheckedIOException(ex); }
            });
            try { new ClamArchiveScanner(properties(server.getLocalPort())).scan(new ByteArrayInputStream(file),file.length,hash); }
            finally { task.get(5,TimeUnit.SECONDS); }
        }
    }
    @Test void scannerFailsClosedOnMalwareUnknownVerdictAndHashMismatch() throws Exception {
        byte[] file=new byte[]{'P','K',3,4,1,2,3};
        String hash=HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(file));
        scanVerdict("stream: OK",file,hash);
        assertThatThrownBy(() -> scanVerdict("stream: Eicar-Test-Signature FOUND",file,hash)).isInstanceOf(ApiException.class).hasMessage("FILE_REJECTED_BY_SCANNER");
        assertThatThrownBy(() -> scanVerdict("stream: Heuristics.Limits.Exceeded FOUND",file,hash)).isInstanceOf(ApiException.class);
        assertThatThrownBy(() -> scanVerdict("stream: ERROR",file,hash)).isInstanceOf(ApiException.class).hasMessage("SCANNER_UNAVAILABLE");
        assertThatThrownBy(() -> scanVerdict("stream: OK",file,"0".repeat(64))).isInstanceOf(ApiException.class).hasMessage("FILE_HASH_MISMATCH");
    }
}
