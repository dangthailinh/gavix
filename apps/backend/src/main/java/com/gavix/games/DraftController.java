package com.gavix.games;

import com.gavix.identity.domain.AccountPrincipal;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/studio/games")
class DraftController {
    private final DraftService drafts;
    DraftController(DraftService drafts) { this.drafts = drafts; }

    @GetMapping
    ResponseEntity<DraftDtos.Page> list(@AuthenticationPrincipal AccountPrincipal actor, @RequestParam(defaultValue="0") int page) {
        return ResponseEntity.ok().header("Cache-Control", "no-store").body(drafts.page(actor, page));
    }
    @PostMapping
    ResponseEntity<DraftDtos.Draft> create(@AuthenticationPrincipal AccountPrincipal actor, @Valid @RequestBody DraftDtos.Create body) {
        var draft = drafts.create(actor, body);
        return ResponseEntity.created(URI.create("/api/v1/studio/games/" + draft.id()))
                .header("Cache-Control", "no-store").eTag(Long.toString(draft.version())).body(draft);
    }
    @GetMapping("/{id}")
    ResponseEntity<DraftDtos.Draft> get(@AuthenticationPrincipal AccountPrincipal actor, @PathVariable UUID id) {
        var draft = drafts.get(actor, id);
        return ResponseEntity.ok().header("Cache-Control", "no-store").eTag(Long.toString(draft.version())).body(draft);
    }
    @PatchMapping("/{id}")
    ResponseEntity<DraftDtos.Draft> update(@AuthenticationPrincipal AccountPrincipal actor, @PathVariable UUID id,
            @RequestHeader(value="If-Match", required=false) String match, @Valid @RequestBody DraftDtos.Metadata body) {
        var draft = drafts.update(actor, id, match, body);
        return ResponseEntity.ok().header("Cache-Control", "no-store").eTag(Long.toString(draft.version())).body(draft);
    }
}
