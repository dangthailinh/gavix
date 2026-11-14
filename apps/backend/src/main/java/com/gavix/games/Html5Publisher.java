package com.gavix.games;

import com.gavix.identity.AuthProperties;
import com.gavix.shared.ApiException;
import java.io.*;
import java.net.URI;
import java.nio.channels.FileChannel;
import java.nio.file.*;
import java.security.MessageDigest;
import java.util.*;
import org.springframework.stereotype.Component;

/** One bounded worker, immutable directories, no game execution in the API process. */
@Component
class Html5Publisher {
    private final Html5Properties config;
    private final Path root;
    Html5Publisher(Html5Properties config,AuthProperties auth) {
        this.config=config;this.root=Path.of(config.directory()).toAbsolutePath().normalize();
        if(config.enabled()) {
            String game=URI.create(config.origin()).getHost(),platform=URI.create(auth.origin()).getHost();
            if(game.equals(platform) || game.endsWith("."+platform) || platform.endsWith("."+game))
                throw new IllegalArgumentException("Game host must be separate from the platform host");
        }
    }
    synchronized long prepare(UUID id,InputStream source,long expectedBytes,String expectedHash) {
        return prepare(id,source,expectedBytes,expectedHash,null);
    }
    synchronized long prepare(UUID id,InputStream source,long expectedBytes,String expectedHash,String entryPoint) {
        if(!config.enabled()) throw new ApiException(503,"HTML5_DISABLED");
        Path stage=null;
        var deadlineTask=java.util.concurrent.Executors.newSingleThreadScheduledExecutor();
        // HttpClient's header timeout does not bound stalled response-body reads.
        deadlineTask.schedule(()->{try{source.close();}catch(IOException ignored){}},180,java.util.concurrent.TimeUnit.SECONDS);
        try {
            Files.createDirectories(root);
            // Cross-process lock bounds disk reservations if a second worker is accidentally started.
            try(var lockFile=FileChannel.open(root.resolve(".worker.lock"),StandardOpenOption.CREATE,StandardOpenOption.WRITE);
                var lock=lockFile.tryLock()) {
                if(lock==null) throw new ApiException(503,"HTML5_WORKER_BUSY");
                Path destination=root.resolve(id.toString());
                if(Files.exists(destination)) {
                    if(!Files.readString(destination.resolve(".sha256")).equals(expectedHash)) throw new ApiException(422,"HTML5_HASH_MISMATCH");
                    return size(destination);
                }
                // Crash leftovers are private and are removed only while holding the exclusive worker lock.
                try(var children=Files.list(root)) {
                    for(Path child:children.filter(p->p.getFileName().toString().startsWith(".stage-")).toList()) removeTree(child);
                }
                if(size(root)+SafeHtmlArchive.MAX_EXPANDED+DriveProperties.MAX_FILE>10L*1024*1024*1024
                        || Files.getFileStore(root).getUsableSpace()<512L*1024*1024) throw new ApiException(503,"HTML5_DISK_LIMIT");
                stage=Files.createTempDirectory(root,".stage-");
                Path archive=stage.resolve("source.zip"),site=stage.resolve("site");
                var digest=MessageDigest.getInstance("SHA-256");long bytes=0;
                long deadline=System.nanoTime()+java.time.Duration.ofMinutes(3).toNanos();
                try(var out=Files.newOutputStream(archive,StandardOpenOption.CREATE_NEW)) {
                    byte[] buffer=new byte[65536];int n;
                    while((n=source.read(buffer))!=-1) {
                        bytes+=n;
                        if(bytes>expectedBytes || bytes>DriveProperties.MAX_FILE || System.nanoTime()>deadline) throw new ApiException(422,"HTML5_ARCHIVE_LIMIT");
                        digest.update(buffer,0,n);out.write(buffer,0,n);
                    }
                }
                if(bytes!=expectedBytes || !HexFormat.of().formatHex(digest.digest()).equals(expectedHash)) throw new ApiException(422,"HTML5_HASH_MISMATCH");
                long expanded=SafeHtmlArchive.extract(archive,site,entryPoint);
                Files.writeString(site.resolve(".sha256"),expectedHash,StandardOpenOption.CREATE_NEW);
                Files.move(site,destination,StandardCopyOption.ATOMIC_MOVE);
                return expanded;
            }
        } catch(ApiException ex) {throw ex;}
        catch(java.util.zip.ZipException ex) {throw new ApiException(422,"HTML5_CORRUPT_ARCHIVE");}
        catch(IOException | java.security.NoSuchAlgorithmException ex) {throw new ApiException(503,"HTML5_PREPARATION_FAILED");}
        finally {
            deadlineTask.shutdownNow();
            if(stage!=null) try {removeTree(stage);} catch(IOException ignored) { /* private leftovers cleaned next claim */ }
        }
    }
    void delete(UUID id) {
        try { removeTree(root.resolve(id.toString())); }
        catch(IOException ex) {throw new ApiException(503,"HTML5_CLEANUP_FAILED");}
    }
    private long size(Path path) throws IOException {
        try(var files=Files.walk(path)) {
            long bytes=0;int count=0;var iterator=files.iterator();
            while(iterator.hasNext()) {
                Path file=iterator.next();
                // Reserve room for up to 2,048 new files/directories plus staging bookkeeping.
                if(++count>97900) throw new ApiException(503,"HTML5_DISK_LIMIT");
                if(Files.isRegularFile(file,LinkOption.NOFOLLOW_LINKS)) bytes=Math.addExact(bytes,Files.size(file));
            }
            return bytes;
        }
    }
    private void removeTree(Path path) throws IOException {
        Path checked=path.toAbsolutePath().normalize();
        if(!checked.startsWith(root) || checked.equals(root)) throw new IOException("Unsafe cleanup path");
        if(!Files.exists(checked,LinkOption.NOFOLLOW_LINKS)) return;
        try(var files=Files.walk(checked)) { for(Path file:files.sorted(Comparator.reverseOrder()).toList()) Files.deleteIfExists(file); }
    }
}
