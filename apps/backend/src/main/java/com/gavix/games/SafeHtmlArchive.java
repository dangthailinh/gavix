package com.gavix.games;

import com.gavix.shared.ApiException;
import java.io.*;
import java.nio.file.*;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.*;
import java.util.zip.CRC32;
import org.apache.commons.compress.archivers.zip.ZipFile;

/** Never executes uploaded code. Central-directory attributes are mandatory for symlink detection. */
final class SafeHtmlArchive {
    static final long MAX_EXPANDED=256L*1024*1024,MAX_ENTRY=32L*1024*1024;
    private static final Set<String> EXTENSIONS=Set.of("html","js","mjs","css","json","png","jpg","jpeg","gif","webp","svg","ico","ogg","mp3","wav","mp4","webm","woff","woff2","ttf","wasm","data","bin","txt");
    private SafeHtmlArchive() {}
    static long extract(Path archive,Path target) throws IOException {
        return extract(archive,target,null);
    }
    static void validateEntry(String entry) {
        if(entry==null) return;
        if(entry.length()>240 || !entry.toLowerCase(Locale.ROOT).endsWith(".html")) reject("ENTRY_NOT_FOUND");
        for(String part:entry.split("/",-1))
            if(!part.matches("[A-Za-z0-9_-][A-Za-z0-9_. -]{0,99}") || part.endsWith(".") || part.endsWith(" "))
                reject("UNSAFE_PATH");
    }
    static long extract(Path archive,Path target,String selectedEntry) throws IOException {
        validateEntry(selectedEntry);
        ZipEnvelope.validate(archive);
        Files.createDirectories(target);
        Path root=target.toRealPath();
        Set<String> paths=new HashSet<>();
        Map<String,String> nodeNames=new HashMap<>();Map<String,Boolean> nodeDirectories=new HashMap<>();
        long total=0; int count=0;
        long deadline=System.nanoTime()+Duration.ofSeconds(60).toNanos();
        try(var zip=ZipFile.builder().setPath(archive).get()) {
            var entries=zip.getEntries();
            while(entries.hasMoreElements()) {
                var entry=entries.nextElement();
                if(++count>2048 || System.nanoTime()>deadline) reject("ARCHIVE_LIMIT");
                String name=entry.getName();
                if(entry.isDirectory() && name.endsWith("/")) name=name.substring(0,name.length()-1);
                if(name.length()>240 || name.isEmpty()) reject("UNSAFE_PATH");
                String[] parts=name.split("/",-1);
                for(String part:parts) if(!part.matches("[A-Za-z0-9_-][A-Za-z0-9_. -]{0,99}") || part.endsWith(".") || part.endsWith(" ")
                    || part.matches("(?i)(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(\\..*)?")) reject("UNSAFE_PATH");
                if(!paths.add(name.toLowerCase(Locale.ROOT))) reject("DUPLICATE_PATH");
                String prefix="";
                for(int i=0;i<parts.length;i++) {
                    prefix=prefix.isEmpty()?parts[i]:prefix+"/"+parts[i];
                    String key=prefix.toLowerCase(Locale.ROOT);boolean directory=i<parts.length-1 || entry.isDirectory();
                    String old=nodeNames.putIfAbsent(key,prefix);Boolean oldDirectory=nodeDirectories.putIfAbsent(key,directory);
                    if(old!=null && (!old.equals(prefix) || oldDirectory!=directory)) reject("DUPLICATE_PATH");
                    if(nodeNames.size()>2048) reject("ARCHIVE_LIMIT");
                }
                int mode=entry.getUnixMode() & 0170000;
                if(entry.isUnixSymlink() || (mode!=0 && mode!=0100000 && mode!=0040000)
                        || entry.getGeneralPurposeBit().usesEncryption() || !zip.canReadEntryData(entry)
                        || !(entry.getMethod()==0 || entry.getMethod()==8)) reject("UNSAFE_ENTRY");
                Path file=root.resolve(name).normalize();
                if(!file.startsWith(root)) reject("UNSAFE_PATH");
                if(entry.isDirectory()) {Files.createDirectories(file);continue;}
                int dot=name.lastIndexOf('.');
                if(dot<0 || !EXTENSIONS.contains(name.substring(dot+1).toLowerCase(Locale.ROOT))) reject("UNSAFE_EXTENSION");
                if(entry.getSize()<0 || entry.getSize()>MAX_ENTRY || entry.getSize()>Math.max(1,entry.getCompressedSize())*100) reject("ARCHIVE_LIMIT");
                Files.createDirectories(file.getParent());
                long bytes=0; var crc=new CRC32();
                try(var in=zip.getInputStream(entry);var out=Files.newOutputStream(file,StandardOpenOption.CREATE_NEW)) {
                    byte[] buffer=new byte[65536];int n;
                    while((n=in.read(buffer))!=-1) {
                        bytes+=n;total+=n;
                        if(bytes>MAX_ENTRY || total>MAX_EXPANDED || System.nanoTime()>deadline) reject("ARCHIVE_LIMIT");
                        crc.update(buffer,0,n);out.write(buffer,0,n);
                    }
                }
                if(bytes!=entry.getSize() || crc.getValue()!=entry.getCrc()) reject("CORRUPT_ARCHIVE");
            }
        }
        return prepareEntry(root,total,nodeNames.size(),selectedEntry);
    }
    private static long prepareEntry(Path root,long total,int nodes,String selectedEntry) throws IOException {
        Path launcher=root.resolve("index.html");
        if(selectedEntry!=null && !Files.isRegularFile(root.resolve(selectedEntry),LinkOption.NOFOLLOW_LINKS)) reject("ENTRY_NOT_FOUND");
        // A root index is already a runnable entry; retain it and return an explicit URL for a different selection.
        if(Files.isRegularFile(launcher,LinkOption.NOFOLLOW_LINKS)) return total;
        List<Path> candidates;
        try(var files=Files.walk(root)) {
            candidates=files.filter(path->Files.isRegularFile(path,LinkOption.NOFOLLOW_LINKS)
                    && path.getFileName().toString().toLowerCase(Locale.ROOT).endsWith(".html")).toList();
        }
        if(candidates.isEmpty()) reject("ENTRY_NOT_FOUND");
        if(selectedEntry==null && candidates.size()!=1) reject("ENTRY_AMBIGUOUS");
        if(Files.exists(launcher,LinkOption.NOFOLLOW_LINKS)) reject("ENTRY_CONFLICT");
        // Keep the creator's names and relative asset paths. A tiny internal launcher
        // navigates within the sandbox to the original HTML, including nested folders.
        String entry="./"+(selectedEntry==null?root.relativize(candidates.getFirst()).toString().replace('\\','/'):selectedEntry).replace(" ","%20");
        byte[] bytes=("<!doctype html><meta charset=\"utf-8\"><script>location.replace(\""+entry
                +"\"+location.search+location.hash)</script>").getBytes(StandardCharsets.UTF_8);
        if(nodes>=2048 || total+bytes.length>MAX_EXPANDED) reject("ARCHIVE_LIMIT");
        Files.write(launcher,bytes,StandardOpenOption.CREATE_NEW);
        return total+bytes.length;
    }
    private static void reject(String reason) {throw new ApiException(422,"HTML5_"+reason);}
}
