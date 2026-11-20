package com.gavix.games;

import com.gavix.shared.ApiException;
import io.minio.*;
import io.minio.http.Method;
import java.io.InputStream;
import java.net.URI;
import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.concurrent.TimeUnit;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
class DesktopObjects {
    private final MinioClient client;
    private final String bucket;
    DesktopObjects(@Value("${gavix.distribution.endpoint:}") String endpoint,
            @Value("${gavix.distribution.bucket:}") String bucket,
            @Value("${gavix.distribution.access-key:}") String key,
            @Value("${gavix.distribution.secret-key:}") String secret,
            @Value("${gavix.distribution.region:auto}") String region) {
        this.bucket=bucket;
        if(endpoint.isBlank()){client=null;return;}
        var uri=URI.create(endpoint);
        if(!("https".equals(uri.getScheme()) || ("http".equals(uri.getScheme()) && "127.0.0.1".equals(uri.getHost())))
                || key.isBlank() || secret.isBlank() || bucket.isBlank()) throw new IllegalArgumentException("Invalid desktop object storage configuration");
        client=MinioClient.builder().endpoint(endpoint).credentials(key,secret).region(region).build();
    }
    boolean enabled(){return client!=null;}
    String copy(String key,InputStream input,long bytes,String hash) throws Exception {
        client.putObject(PutObjectArgs.builder().bucket(bucket).object(key).stream(input,bytes,-1).contentType("application/zip").build());
        var stat=client.statObject(StatObjectArgs.builder().bucket(bucket).object(key).build());
        if(stat.size()!=bytes) throw new ApiException(503,"DESKTOP_OBJECT_SIZE");
        try(var stream=client.getObject(GetObjectArgs.builder().bucket(bucket).object(key).build())){
            MessageDigest digest=MessageDigest.getInstance("SHA-256");
            byte[] chunk=new byte[65536]; long size=0; int n;
            while((n=stream.read(chunk))!=-1){size+=n;if(size>bytes)break;digest.update(chunk,0,n);}
            if(size!=bytes || !hash.equals(HexFormat.of().formatHex(digest.digest())))throw new ApiException(503,"DESKTOP_OBJECT_HASH");
        }
        return stat.etag();
    }
    String sign(String key) {
        if(!enabled())throw new ApiException(503,"DESKTOP_STORAGE_DISABLED");
        try{return client.getPresignedObjectUrl(GetPresignedObjectUrlArgs.builder().method(Method.GET)
            .bucket(bucket).object(key).expiry(3,TimeUnit.MINUTES).build());}
        catch(Exception e){throw new ApiException(503,"DESKTOP_STORAGE_UNAVAILABLE");}
    }
    void remove(String key) throws Exception {client.removeObject(RemoveObjectArgs.builder().bucket(bucket).object(key).build());}
}
