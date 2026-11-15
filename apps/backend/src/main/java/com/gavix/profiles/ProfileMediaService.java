package com.gavix.profiles;

import com.gavix.shared.*;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;

@Service
class ProfileMediaService {
    private final JdbcTemplate db;
    private final ProfileAccess access;
    private final ProfileRepository repository;
    private final ProfileReadService read;
    private final com.gavix.identity.infrastructure.AuthRateLimiter limiter;
    ProfileMediaService(JdbcTemplate db,ProfileAccess access,ProfileRepository repository,ProfileReadService read,com.gavix.identity.infrastructure.AuthRateLimiter limiter) {
        this.db=db;this.access=access;this.repository=repository;this.read=read;this.limiter=limiter;
    }
    private static void slot(String slot) {
        if(!Set.of("avatar","banner").contains(slot)) throw new ApiException(422,"INVALID_MEDIA_SLOT");
    }
    @Transactional
    public ProfileDtos.Settings put(UUID actor,String slot,long version,byte[] source) {
        slot(slot);
        access.active(actor);
        if(limiter.acquire("profile-media:"+actor,10,java.time.Duration.ofMinutes(1))>0) throw new ApiException(429,"RATE_LIMITED");
        var image=RasterImages.normalize(source);
        access.lockEditable(actor,version);
        db.update("""
                INSERT INTO profile_media(id,user_id,slot,content_type,content) VALUES (?,?,?,?,?)
                ON CONFLICT(user_id,slot) DO UPDATE SET id=excluded.id,content_type=excluded.content_type,content=excluded.content
                """,UUID.randomUUID(),actor,slot,image.contentType(),image.content());
        repository.bump(actor);
        return read.settings(actor);
    }
    @Transactional
    public ProfileDtos.Settings remove(UUID actor,String slot,long version) {
        slot(slot);access.lockEditable(actor,version);
        if(db.update("DELETE FROM profile_media WHERE user_id=? AND slot=?",actor,slot)>0) repository.bump(actor);
        return read.settings(actor);
    }
    @Transactional(readOnly=true,isolation=Isolation.REPEATABLE_READ)
    public RasterImages.Image read(UUID viewer,UUID id) {
        record Media(UUID user,String slot,String type,byte[] content) {}
        var media=db.query("SELECT user_id,slot,content_type,content FROM profile_media WHERE id=?",
                (r,n)->new Media(r.getObject(1,UUID.class),r.getString(2),r.getString(3),r.getBytes(4)),id)
                .stream().findFirst().orElseThrow(()->new ApiException(404,"IMAGE_NOT_FOUND"));
        var user=access.user(viewer,media.user());
        if(user.moderated() || (media.slot().equals("banner") && !access.permits(viewer,user,user.profile())))
            throw new ApiException(404,"IMAGE_NOT_FOUND");
        return new RasterImages.Image(media.type(),media.content());
    }
}
