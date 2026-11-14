package com.gavix.games;

import java.nio.file.*;
import org.apache.commons.compress.archivers.zip.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import static org.assertj.core.api.Assertions.*;

class HtmlArchiveTests {
    @TempDir Path root;
    private Path zip(String name,byte[] body,int mode) throws Exception {
        Path zip=root.resolve("input.zip");
        if(mode==0) {
            try(var out=new java.util.zip.ZipOutputStream(Files.newOutputStream(zip))) {
                // Preserve raw names such as backslashes; Commons Compress normalizes them on Windows.
                out.putNextEntry(new java.util.zip.ZipEntry(name));out.write(body);out.closeEntry();
            }
            return zip;
        }
        try(var out=new ZipArchiveOutputStream(zip)) {
            var entry=new ZipArchiveEntry(name); if(mode!=0) entry.setUnixMode(mode);
            out.putArchiveEntry(entry);out.write(body);out.closeArchiveEntry();
        }
        return zip;
    }
    @Test void extractsOnlyBoundedStaticContent() throws Exception {
        Path zip=zip("index.html","<!doctype html><title>Game</title>".getBytes(),0);
        assertThat(SafeHtmlArchive.extract(zip,root.resolve("site"))).isPositive();
        assertThat(Files.readString(root.resolve("site/index.html"))).contains("Game");
    }
    @Test void rejectsTraversalAbsoluteHiddenReservedAndExecutablePaths() throws Exception {
        for(String name:new String[]{"../index.html","/index.html","C:/index.html","foo\\index.html",".hidden/index.html","CON.html","foo.php","nested.zip","%2e%2e/index.html","foo./index.html"}) {
            Path zip=zip(name,"bad".getBytes(),0);
            assertThatThrownBy(()->SafeHtmlArchive.extract(zip,root.resolve("reject"))).as(name).hasMessageStartingWith("HTML5_");
        }
        assertThat(Files.exists(root.getParent().resolve("index.html"))).isFalse();
    }
    @Test void rejectsSymlinksAndBombsAndMissingEntryPoint() throws Exception {
        Path link=zip("index.html","/etc/passwd".getBytes(),0120777);
        assertThatThrownBy(()->SafeHtmlArchive.extract(link,root.resolve("link"))).hasMessage("HTML5_UNSAFE_ENTRY");
        Path bomb=zip("index.html",new byte[1_000_000],0);
        assertThatThrownBy(()->SafeHtmlArchive.extract(bomb,root.resolve("bomb"))).hasMessage("HTML5_ARCHIVE_LIMIT");
        Path missing=zip("main.js","console.log(1)".getBytes(),0);
        assertThatThrownBy(()->SafeHtmlArchive.extract(missing,root.resolve("missing"))).hasMessage("HTML5_ENTRY_NOT_FOUND");
    }
    @Test void acceptsArbitraryHtmlNameWithoutChangingTheCreatorFile() throws Exception {
        byte[] source="<!doctype html><title>Rubik</title><script src='assets/game.js'></script>".getBytes();
        Path archive=zip("rubik_game.html",source,0),site=root.resolve("named");
        long size=SafeHtmlArchive.extract(archive,site);
        assertThat(Files.readAllBytes(site.resolve("rubik_game.html"))).isEqualTo(source);
        assertThat(Files.readString(site.resolve("index.html"))).contains("./rubik_game.html","location.replace");
        assertThat(size).isEqualTo(source.length+Files.size(site.resolve("index.html")));
    }
    @Test void nestedHtmlKeepsItsDirectoryForRelativeAssets() throws Exception {
        Path archive=zip("my game/start here.html","<script src='./main.js'></script>".getBytes(),0);
        Path site=root.resolve("nested");
        SafeHtmlArchive.extract(archive,site);
        assertThat(Files.readString(site.resolve("index.html"))).contains("./my%20game/start%20here.html");
        assertThat(Files.readString(site.resolve("my game/start here.html"))).contains("./main.js");
    }
    @Test void refusesToGuessBetweenMultipleHtmlFilesWithoutAnIndex() throws Exception {
        Path archive=root.resolve("ambiguous.zip");
        try(var out=new ZipArchiveOutputStream(archive)) {
            for(String name:new String[]{"game.html","help.html"}) {
                out.putArchiveEntry(new ZipArchiveEntry(name));out.write("<html></html>".getBytes());out.closeArchiveEntry();
            }
        }
        assertThatThrownBy(()->SafeHtmlArchive.extract(archive,root.resolve("ambiguous"))).hasMessage("HTML5_ENTRY_AMBIGUOUS");
    }
    @Test void existingIndexTakesPriorityOverOtherHtmlFiles() throws Exception {
        Path archive=root.resolve("existing.zip");
        try(var out=new ZipArchiveOutputStream(archive)) {
            for(String name:new String[]{"index.html","help.html"}) {
                out.putArchiveEntry(new ZipArchiveEntry(name));out.write(name.getBytes());out.closeArchiveEntry();
            }
        }
        SafeHtmlArchive.extract(archive,root.resolve("existing"));
        assertThat(Files.readString(root.resolve("existing/index.html"))).isEqualTo("index.html");
    }
    @Test void generatedLauncherAlsoCountsTowardsTheFilesystemLimit() throws Exception {
        Path archive=root.resolve("full.zip");
        try(var out=new ZipArchiveOutputStream(archive)) {
            out.putArchiveEntry(new ZipArchiveEntry("game.html"));out.write("<html></html>".getBytes());out.closeArchiveEntry();
            for(int i=0;i<2047;i++) {
                out.putArchiveEntry(new ZipArchiveEntry("file"+i+".js"));out.write(1);out.closeArchiveEntry();
            }
        }
        assertThatThrownBy(()->SafeHtmlArchive.extract(archive,root.resolve("full"))).hasMessage("HTML5_ARCHIVE_LIMIT");
    }
    @Test void generatedLauncherNeverOverwritesAnExistingDirectory() throws Exception {
        Path archive=root.resolve("entry-conflict.zip");
        try(var out=new ZipArchiveOutputStream(archive)) {
            for(String name:new String[]{"index.html/main.js","game.html"}) {
                out.putArchiveEntry(new ZipArchiveEntry(name));out.write(1);out.closeArchiveEntry();
            }
        }
        assertThatThrownBy(()->SafeHtmlArchive.extract(archive,root.resolve("entry-conflict"))).hasMessage("HTML5_ENTRY_CONFLICT");
    }
    @Test void rejectsCaseCollisions() throws Exception {
        Path zip=root.resolve("case.zip");
        try(var out=new ZipArchiveOutputStream(zip)) {
            for(String name:new String[]{"index.html","INDEX.html"}) {out.putArchiveEntry(new ZipArchiveEntry(name));out.write(1);out.closeArchiveEntry();}
        }
        assertThatThrownBy(()->SafeHtmlArchive.extract(zip,root.resolve("case"))).hasMessage("HTML5_DUPLICATE_PATH");
    }
    @Test void boundsMetadataBeforeDecoderAllocationsAndCountsImplicitDirectories() throws Exception {
        Path archive=root.resolve("entries.zip");
        try(var out=new ZipArchiveOutputStream(archive)) {
            for(int i=0;i<1100;i++) {out.putArchiveEntry(new ZipArchiveEntry("folder"+i+"/main.js"));out.write(1);out.closeArchiveEntry();}
        }
        assertThatThrownBy(()->SafeHtmlArchive.extract(archive,root.resolve("nodes"))).hasMessage("HTML5_ARCHIVE_LIMIT");
        byte[] bytes=Files.readAllBytes(zip("index.html","game".getBytes(),0));
        var header=java.nio.ByteBuffer.wrap(bytes).order(java.nio.ByteOrder.LITTLE_ENDIAN);
        header.putShort(bytes.length-12,(short)50000); // forged EOCD entry count
        Files.write(archive,bytes);
        assertThatThrownBy(()->SafeHtmlArchive.extract(archive,root.resolve("metadata"))).hasMessage("HTML5_ARCHIVE_LIMIT");
    }
    @Test void rejectsFileDirectoryConflictsBeforeFilesystemWrites() throws Exception {
        Path archive=root.resolve("conflict.zip");
        try(var out=new ZipArchiveOutputStream(archive)) {
            for(String name:new String[]{"index.html","index.html/main.js"}) {out.putArchiveEntry(new ZipArchiveEntry(name));out.write(1);out.closeArchiveEntry();}
        }
        assertThatThrownBy(()->SafeHtmlArchive.extract(archive,root.resolve("conflict"))).hasMessage("HTML5_DUPLICATE_PATH");
    }
}
