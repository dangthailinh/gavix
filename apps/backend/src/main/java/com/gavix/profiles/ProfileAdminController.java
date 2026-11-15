package com.gavix.profiles;

import com.gavix.identity.domain.AccountPrincipal;
import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.MediaType;
import org.springframework.http.CacheControl;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import static com.gavix.profiles.ProfileDtos.*;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasAnyRole('MODERATOR','ADMIN')")
class ProfileAdminController {
    private final ProfileModerationService moderation;
    ProfileAdminController(ProfileModerationService moderation) {this.moderation=moderation;}
    @GetMapping("/profile-reports") Page<Report> reports(@RequestParam(required=false) String cursor,@RequestParam(defaultValue="20") int limit) {return moderation.reports(cursor,limit);}
    @GetMapping("/profile-reports/{id}/media/{slot}") ResponseEntity<byte[]> media(@PathVariable UUID id,@PathVariable String slot) {
        var image=moderation.media(id,slot);
        return ResponseEntity.ok().contentType(MediaType.parseMediaType(image.contentType())).cacheControl(CacheControl.noStore()).header("X-Content-Type-Options","nosniff").body(image.content());
    }
    @PostMapping("/profile-reports/{id}/resolve") @ResponseStatus(HttpStatus.NO_CONTENT)
    void resolve(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id,@Valid @RequestBody Resolution body) {moderation.resolve(actor.id(),id,body);}
    @PostMapping("/profiles/{id}/restore") @ResponseStatus(HttpStatus.NO_CONTENT)
    void restore(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id,@Valid @RequestBody Restore body) {moderation.restore(actor.id(),id,body.reason());}
}
