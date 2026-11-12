package com.gavix.identity.api;

import java.util.List;
import com.gavix.identity.application.ProfileService;
import com.gavix.identity.domain.AccountPrincipal;
import com.gavix.identity.domain.UserAccount;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/me")
public class ProfileController {
    private final ProfileService profiles;
    public ProfileController(ProfileService profiles) { this.profiles = profiles; }
    @PatchMapping
    ResponseEntity<UserAccount.PrivateView> update(@AuthenticationPrincipal AccountPrincipal principal,
            @RequestHeader(value="If-Match",required=false) String match, @Valid @RequestBody ProfileService.Edit edit) {
        if (match == null) throw new AuthException(428,"PROFILE_VERSION_REQUIRED");
        if (!match.matches("\"[0-9]{1,18}\"")) throw new AuthException(400,"INVALID_PROFILE_VERSION");
        var profile = profiles.update(principal.id(), Long.parseLong(match.substring(1,match.length()-1)), edit);
        return ResponseEntity.ok().eTag(Long.toString(profile.version())).body(profile);
    }
    @GetMapping("/connections")
    List<ProfileService.Connection> connections(@AuthenticationPrincipal AccountPrincipal principal) {
        return profiles.connections(principal.id());
    }
}
