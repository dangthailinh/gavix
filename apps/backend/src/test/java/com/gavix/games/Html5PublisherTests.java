package com.gavix.games;

import com.gavix.identity.AuthProperties;
import java.io.*;
import java.nio.file.*;
import java.security.MessageDigest;
import java.time.Duration;
import java.util.*;
import java.util.zip.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import static org.assertj.core.api.Assertions.*;

class Html5PublisherTests {
    @TempDir Path root;
    AuthProperties auth() {return new AuthProperties("https://gavix.example",null,false,false,Duration.ofMinutes(30),Duration.ofDays(1),Duration.ofDays(7),null,null,null,null);}
    Html5Publisher publisher() {return new Html5Publisher(new Html5Properties(true,"https://games.example",root.toString()),auth());}
    String hash(byte[] bytes) throws Exception {return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes));}
    byte[] zip() throws Exception {
        var bytes=new ByteArrayOutputStream();try(var out=new ZipOutputStream(bytes)){out.putNextEntry(new ZipEntry("index.html"));out.write("<!doctype html><title>test</title>".getBytes());out.closeEntry();}return bytes.toByteArray();
    }
    @Test void publicationIsImmutableRetryableAndRemovable() throws Exception {
        var html=publisher();byte[] zip=zip();UUID id=UUID.randomUUID();
        assertThat(html.prepare(id,new ByteArrayInputStream(zip),zip.length,hash(zip))).isPositive();
        assertThat(Files.readString(root.resolve(id+"/index.html"))).contains("test");
        assertThat(html.prepare(id,new ByteArrayInputStream(zip),zip.length,hash(zip))).isPositive();
        html.delete(id);html.delete(id);assertThat(Files.exists(root.resolve(id.toString()))).isFalse();
    }
    @Test void changedSourceNeverBecomesAnAssetDirectory() throws Exception {
        byte[] zip=zip();UUID id=UUID.randomUUID();
        assertThatThrownBy(()->publisher().prepare(id,new ByteArrayInputStream(zip),zip.length,"a".repeat(64))).hasMessage("HTML5_HASH_MISMATCH");
        assertThat(Files.exists(root.resolve(id.toString()))).isFalse();
        try(var files=Files.list(root)){assertThat(files.filter(p->p.getFileName().toString().startsWith(".stage-")).count()).isZero();}
    }
    @Test void malformedZipIsPermanentFailureRatherThanAnInfiniteRetry() throws Exception {
        byte[] bytes="PK\003\004bad central directory".getBytes();String hash=hash(bytes);
        assertThatThrownBy(()->publisher().prepare(UUID.randomUUID(),new ByteArrayInputStream(bytes),bytes.length,hash)).hasMessage("HTML5_CORRUPT_ARCHIVE");
    }
    @Test void rejectsPlatformHostAndNonOriginConfiguration() {
        for(String origin:List.of("https://gavix.example","https://play.gavix.example"))
            assertThatThrownBy(()->new Html5Publisher(new Html5Properties(true,origin,root.toString()),auth())).isInstanceOf(IllegalArgumentException.class);
        for(String origin:List.of("http://games.example","https://games.example/path","https://user:secret@games.example","https://games.example?x=1"))
            assertThatThrownBy(()->new Html5Properties(true,origin,root.toString())).isInstanceOf(IllegalArgumentException.class);
    }
}
