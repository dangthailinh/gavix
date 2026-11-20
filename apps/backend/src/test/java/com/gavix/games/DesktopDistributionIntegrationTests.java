package com.gavix.games;

import com.gavix.PostgresTestSupport;
import com.gavix.identity.api.AuthDtos;
import com.gavix.identity.application.IdentityService;
import com.gavix.identity.infrastructure.TurnstileClient;
import com.gavix.shared.ApiException;
import java.nio.file.*;
import java.net.URI;
import java.net.http.*;
import java.security.MessageDigest;
import java.time.Duration;
import java.util.*;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

@EnabledIfEnvironmentVariable(named="GAVIX_DESKTOP_QA_DIR",matches=".+")
@SpringBootTest(webEnvironment=SpringBootTest.WebEnvironment.RANDOM_PORT,properties={"server.address=127.0.0.1","gavix.distribution.poll-ms=3600000","gavix.auth.origin=http://127.0.0.1:39871"})
@ActiveProfiles("test")
class DesktopDistributionIntegrationTests extends PostgresTestSupport {
    @LocalServerPort int port;
    @Autowired JdbcTemplate db;
    @Autowired DesktopDistribution distribution;
    @Autowired IdentityService identity;
    @MockitoBean GameStorage drive;
    @MockitoBean TurnstileClient challenge;
    @Test void verifiedPackageCanBeResumedAndWithdrawn() throws Exception {
        Path dir=Path.of(System.getenv("GAVIX_DESKTOP_QA_DIR")), archive=dir.resolve("sample.zip");
        if (!Files.exists(archive)) createArchive(archive);
        UUID game=UUID.randomUUID(),release=UUID.randomUUID(),owner=actor(),reviewer=actor();
        identity.register(new AuthDtos.Registration("launcher-test@example.test",System.getenv("GAVIX_DESKTOP_QA_PASSWORD"),"launcher_test","vi"));
        db.update("UPDATE users SET email_verified_at=now() WHERE handle='launcher_test'");
        db.update("INSERT INTO user_roles(user_id, role) SELECT id,'CREATOR' FROM users WHERE handle='launcher_test'");
        long bytes=Files.size(archive);String hash;
        try(var input=Files.newInputStream(archive)){var digest=MessageDigest.getInstance("SHA-256");input.transferTo(new java.security.DigestOutputStream(java.io.OutputStream.nullOutputStream(),digest));hash=HexFormat.of().formatHex(digest.digest());}
        db.update("INSERT INTO games(id,owner_id) VALUES(?,?)",game,owner);
        db.update("""
            INSERT INTO game_releases(id,game_id,owner_id,client_request_id,title,description,category,platform,ai_assisted,version_label,
            file_name,file_bytes,sha256,storage_key,state,reviewed_by,html_ready,entry_point)
            VALUES (?,?,?,?,'Circuit 15 QA','Local distribution acceptance','puzzle','HTML5',false,'1.0','circuit.zip',?,?,'desktop_qa','PUBLISHED',?,true,'index.html')
            """,release,game,owner,UUID.randomUUID(),bytes,hash,reviewer);
        db.update("UPDATE games SET current_release_id=? WHERE id=?",release,game);
        when(drive.open("desktop_qa")).thenAnswer(call->Files.newInputStream(archive));
        assertThatThrownBy(()->distribution.ticket(release)).isInstanceOf(ApiException.class);
        assertThatThrownBy(()->distribution.approve(release,owner,"index.html")).isInstanceOf(ApiException.class);
        assertThatThrownBy(()->distribution.approve(release,reviewer,"different.html")).isInstanceOf(ApiException.class);
        distribution.approve(release,reviewer,"index.html");
        assertThatThrownBy(()->distribution.ticket(release)).isInstanceOf(ApiException.class);
        distribution.processOne();distribution.processOne();
        verify(drive,times(1)).open("desktop_qa");
        var ticket=distribution.ticket(release);var url=URI.create(ticket.url());var client=HttpClient.newHttpClient();
        var range=client.send(HttpRequest.newBuilder(url).header("Range","bytes=1024-2047").build(),HttpResponse.BodyHandlers.ofByteArray());
        assertThat(range.statusCode()).isEqualTo(206);assertThat(range.body()).hasSize(1024);
        var unsigned=new URI(url.getScheme(),url.getAuthority(),url.getPath(),null,null);
        assertThat(client.send(HttpRequest.newBuilder(unsigned).build(),HttpResponse.BodyHandlers.discarding()).statusCode()).isIn(401,403);
        if("true".equals(System.getenv("GAVIX_DESKTOP_QA_INTERACTIVE"))){
            Files.writeString(dir.resolve("ready.json"),String.format("{\"port\":%d,\"game\":\"%s\",\"release\":\"%s\"}",port,game,release));
            var until=java.time.Instant.now().plus(Duration.ofMinutes(35));
            while(!Files.exists(dir.resolve("finish")) && java.time.Instant.now().isBefore(until))Thread.sleep(500);
        }
        String last=distribution.ticket(release).url();long before=System.nanoTime();
        distribution.revoke(release);assertThatThrownBy(()->distribution.ticket(release)).isInstanceOf(ApiException.class);
        distribution.processOne();
        assertThat(client.send(HttpRequest.newBuilder(URI.create(last)).GET().build(),HttpResponse.BodyHandlers.discarding()).statusCode()).isIn(403,404);
        Files.writeString(dir.resolve("revocation-ms.txt"),Long.toString((System.nanoTime()-before)/1_000_000));
    }
    private static void createArchive(Path path) throws Exception {
        Path source = Path.of("../desktop/game");
        Files.createDirectories(path.getParent());
        try (var zip = new java.util.zip.ZipOutputStream(Files.newOutputStream(path, StandardOpenOption.CREATE_NEW))) {
            zip.setLevel(0);
            for (var name : List.of("index.html", "game.js", "game.css")) {
                zip.putNextEntry(new java.util.zip.ZipEntry(name));
                Files.copy(source.resolve(name), zip);
                zip.closeEntry();
            }
            byte[] block = new byte[1024 * 1024];
            for (int part = 0; part < 4; part++) {
                zip.putNextEntry(new java.util.zip.ZipEntry("part-" + part + ".data"));
                for (int n = 0; n < 24; n++) zip.write(block);
                zip.closeEntry();
            }
        }
    }
    private UUID actor(){UUID id=UUID.randomUUID();String h="u"+id.toString().substring(0,8);
        db.update("INSERT INTO users(id,handle,display_name,preferred_locale,email_verified_at) VALUES(?,?,?,'vi',now())",id,h,h);return id;}
}
