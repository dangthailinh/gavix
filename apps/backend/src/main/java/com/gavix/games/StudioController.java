package com.gavix.games;

import com.gavix.identity.application.CreatorAccess;
import com.gavix.identity.domain.AccountPrincipal;
import com.gavix.shared.ApiException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.io.IOException;
import java.util.*;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1")
class StudioController {
    private final StudioLibrary library;
    private final StudioEvents events;
    private final StudioPreview preview;
    private final StudioMedia media;
    private final CreatorAccess access;
    StudioController(StudioLibrary library,StudioEvents events,StudioPreview preview,StudioMedia media,CreatorAccess access) {
        this.library=library;this.events=events;this.preview=preview;this.media=media;this.access=access;
    }
    @GetMapping("/studio/library")
    StudioDtos.Games games(@AuthenticationPrincipal AccountPrincipal actor,@RequestParam(required=false) String q,
            @RequestParam(defaultValue="all") String filter,@RequestParam(defaultValue="0") int page) {
        return library.games(actor,q,filter,page);
    }
    @GetMapping("/studio/library/{id}/versions")
    GameDtos.Page versions(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id,@RequestParam(defaultValue="0") int page) {
        return library.versions(actor,id,page);
    }
    @GetMapping("/studio/library/{id}")
    StudioDtos.Game game(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id) {return library.game(actor,id);}
    @PostMapping("/studio/library/{id}/draft")
    DraftDtos.Draft edit(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id) {return library.edit(actor,id);}
    @GetMapping("/studio/releases/{id}")
    GameDtos.Release release(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id) {return library.release(actor,id);}
    @GetMapping("/studio/usage")
    StudioDtos.Usage usage(@AuthenticationPrincipal AccountPrincipal actor) {return library.usage(actor);}
    @GetMapping("/studio/duplicates")
    List<GameDtos.Release> duplicates(@AuthenticationPrincipal AccountPrincipal actor,@RequestParam String sha256) {return library.duplicates(actor,sha256);}
    @PostMapping("/studio/releases/{id}/activate")
    GameDtos.Release activate(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id,@RequestBody StudioDtos.Activate body) {
        return library.activate(actor,id,body.expectedCurrentReleaseId());
    }
    @GetMapping("/studio/notifications")
    StudioDtos.Events notifications(@AuthenticationPrincipal AccountPrincipal actor,@RequestParam(defaultValue="0") long before) {return events.list(actor,before);}
    @PostMapping("/studio/notifications/read")
    ResponseEntity<Void> read(@AuthenticationPrincipal AccountPrincipal actor,@Valid @RequestBody StudioDtos.Read body) {
        events.read(actor,body.throughId());return ResponseEntity.noContent().build();
    }
    @GetMapping("/studio/releases/{id}/events")
    List<StudioDtos.Event> timeline(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id) {return events.timeline(actor,id);}
    @PostMapping("/studio/releases/{id}/preview")
    ResponseEntity<StudioDtos.Preview> preview(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(preview.create(actor,id));
    }
    @GetMapping("/play-preview-access/{id}")
    ResponseEntity<Void> previewAccess(@PathVariable UUID id,@RequestHeader(value="X-Gavix-Preview-Token",required=false) String token) {
        return ResponseEntity.status(preview.allowed(id,token)?204:403).cacheControl(CacheControl.noStore()).build();
    }
    @PostMapping("/studio/library/{id}/media")
    ResponseEntity<StudioDtos.Media> image(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id,HttpServletRequest request) throws IOException {
        access.requireCreator(actor);
        if(request.getContentLengthLong()>StudioMedia.LIMIT) throw new ApiException(422,"IMAGE_TOO_LARGE");
        UUID image=media.upload(actor.id(),id,request.getInputStream().readNBytes(StudioMedia.LIMIT+1));
        return ResponseEntity.status(201).cacheControl(CacheControl.noStore()).body(new StudioDtos.Media(image,"/api/v1/game-media/"+image));
    }
    @GetMapping("/game-media/{id}")
    ResponseEntity<byte[]> image(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id) {
        var image=media.read(actor,id);
        return ResponseEntity.ok().contentType(MediaType.parseMediaType(image.contentType())).cacheControl(CacheControl.noStore())
                .header("X-Content-Type-Options","nosniff").body(image.content());
    }
}
