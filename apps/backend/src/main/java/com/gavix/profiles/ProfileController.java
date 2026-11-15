package com.gavix.profiles;

import com.gavix.identity.domain.AccountPrincipal;
import com.gavix.shared.*;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.io.IOException;
import java.util.UUID;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import static com.gavix.profiles.ProfileDtos.*;

@RestController("publicProfileController")
@RequestMapping("/api/v1")
class ProfileController {
    private final ProfileReadService read;
    private final ProfileSettingsService settings;
    private final ProfileMediaService media;
    private final ProfileSocialService social;
    private final ProfileCommentService comments;
    private final ProfileModerationService moderation;
    private final ProfileNotifications notifications;
    ProfileController(ProfileReadService read,ProfileSettingsService settings,ProfileMediaService media,ProfileSocialService social,
            ProfileCommentService comments,ProfileModerationService moderation,ProfileNotifications notifications) {
        this.read=read;this.settings=settings;this.media=media;this.social=social;this.comments=comments;this.moderation=moderation;this.notifications=notifications;
    }
    @GetMapping("/profiles/{id}") Profile profile(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id) {return read.profile(ProfileAccess.viewer(actor),id);}
    @GetMapping("/profiles/by-handle/{handle}") Profile handle(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable String handle) {return read.byHandle(ProfileAccess.viewer(actor),handle);}
    @GetMapping("/profiles/{id}/{section:games|library|reviews|friends|followers|following|activity|comments}")
    Page<?> section(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id,@PathVariable Section section,
            @RequestParam(required=false) String cursor,@RequestParam(defaultValue="20") int limit) {
        return read.section(ProfileAccess.viewer(actor),id,section,cursor,limit);
    }
    @GetMapping("/me/profile-settings") ResponseEntity<Settings> settings(@AuthenticationPrincipal AccountPrincipal actor) {return response(read.settings(actor.id()));}
    @PatchMapping("/me/profile-settings") ResponseEntity<Settings> settings(@AuthenticationPrincipal AccountPrincipal actor,
            @RequestHeader(value="If-Match",required=false) String match,@Valid @RequestBody EditSettings body) {return response(settings.edit(actor.id(),ProfileAccess.version(match),body));}
    @PutMapping(value="/me/profile-media/{slot}",consumes={"image/png","image/jpeg"})
    ResponseEntity<Settings> putMedia(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable String slot,
            @RequestHeader(value="If-Match",required=false) String match,HttpServletRequest request) throws IOException {
        long version=ProfileAccess.version(match);
        if(request.getContentLengthLong()>RasterImages.LIMIT) throw new ApiException(422,"IMAGE_TOO_LARGE");
        return response(media.put(actor.id(),slot,version,request.getInputStream().readNBytes(RasterImages.LIMIT+1)));
    }
    @DeleteMapping("/me/profile-media/{slot}") ResponseEntity<Settings> removeMedia(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable String slot,
            @RequestHeader(value="If-Match",required=false) String match) {return response(media.remove(actor.id(),slot,ProfileAccess.version(match)));}
    @GetMapping("/profile-media/{id}") ResponseEntity<byte[]> media(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id) {
        var image=media.read(ProfileAccess.viewer(actor),id);
        return ResponseEntity.ok().contentType(MediaType.parseMediaType(image.contentType())).cacheControl(CacheControl.noStore()).header("X-Content-Type-Options","nosniff").body(image.content());
    }
    @GetMapping("/me/friend-requests") Page<FriendRequest> requests(@AuthenticationPrincipal AccountPrincipal actor,@RequestParam(defaultValue="incoming") String direction,
            @RequestParam(required=false) String cursor,@RequestParam(defaultValue="20") int limit) {return social.requests(actor.id(),direction,cursor,limit);}
    @PostMapping("/me/friend-requests") FriendRequest invite(@AuthenticationPrincipal AccountPrincipal actor,@Valid @RequestBody FriendInput body) {return social.invite(actor,body.targetUserId());}
    @DeleteMapping("/me/friend-requests/{id}") @ResponseStatus(HttpStatus.NO_CONTENT)
    void cancel(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id) {social.resolve(actor,id,"CANCELLED");}
    @PostMapping("/me/friend-requests/{id}/accept") @ResponseStatus(HttpStatus.NO_CONTENT)
    void accept(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id) {social.resolve(actor,id,"ACCEPTED");}
    @PostMapping("/me/friend-requests/{id}/decline") @ResponseStatus(HttpStatus.NO_CONTENT)
    void decline(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id) {social.resolve(actor,id,"DECLINED");}
    @GetMapping("/me/friends") Page<?> friends(@AuthenticationPrincipal AccountPrincipal actor,@RequestParam(required=false) String cursor,@RequestParam(defaultValue="20") int limit) {return read.section(actor.id(),actor.id(),Section.friends,cursor,limit);}
    @DeleteMapping("/me/friends/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) void unfriend(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id) {social.unfriend(actor.id(),id);}
    @GetMapping("/me/blocks") Page<Person> blocks(@AuthenticationPrincipal AccountPrincipal actor,@RequestParam(required=false) String cursor,@RequestParam(defaultValue="20") int limit) {return social.blocks(actor.id(),cursor,limit);}
    @PutMapping("/me/blocks/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) void block(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id) {social.block(actor.id(),id);}
    @DeleteMapping("/me/blocks/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) void unblock(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id) {social.unblock(actor.id(),id);}
    @PostMapping("/profiles/{id}/comments") @ResponseStatus(HttpStatus.CREATED)
    Comment comment(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id,@Valid @RequestBody CommentInput body) {return comments.add(actor,id,body.body());}
    @DeleteMapping("/profile-comments/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) void remove(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id) {comments.remove(actor.id(),id);}
    @PostMapping("/profile-reports") @ResponseStatus(HttpStatus.NO_CONTENT) void report(@AuthenticationPrincipal AccountPrincipal actor,@Valid @RequestBody ReportInput body) {moderation.report(actor,body);}
    @GetMapping("/me/profile-notifications") Notifications notifications(@AuthenticationPrincipal AccountPrincipal actor,@RequestParam(required=false) String cursor,@RequestParam(defaultValue="20") int limit) {return notifications.list(actor.id(),cursor,limit);}
    @PostMapping("/me/profile-notifications/read") @ResponseStatus(HttpStatus.NO_CONTENT) void markRead(@AuthenticationPrincipal AccountPrincipal actor,@Valid @RequestBody ReadNotifications body) {notifications.read(actor.id(),body.throughId());}
    private static ResponseEntity<Settings> response(Settings settings) {return ResponseEntity.ok().eTag(Long.toString(settings.version())).cacheControl(CacheControl.noStore()).body(settings);}
}
