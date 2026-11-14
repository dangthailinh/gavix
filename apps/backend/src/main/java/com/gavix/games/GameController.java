package com.gavix.games;

import com.gavix.identity.domain.AccountPrincipal;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1")
class GameController {
    private final ReleaseService releases;
    GameController(ReleaseService releases) { this.releases=releases; }
    @GetMapping("/storage/config") GameDtos.Config config() { return releases.config(); }
    @GetMapping("/creator/game-builds") GameDtos.Page own(@AuthenticationPrincipal AccountPrincipal actor,@RequestParam(defaultValue="0") int page) { return releases.own(actor,page); }
    @PostMapping("/creator/game-builds") ResponseEntity<GameDtos.Ticket> create(@AuthenticationPrincipal AccountPrincipal actor,@Valid @RequestBody GameDtos.Create body) {
        return ResponseEntity.status(201).header("Cache-Control","no-store").body(releases.create(actor,body));
    }
    @GetMapping("/creator/game-builds/{id}/upload-session") GameDtos.Ticket ticket(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id) { return releases.ticket(actor,id); }
    @PostMapping("/creator/game-builds/{id}/complete") ResponseEntity<GameDtos.Release> complete(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id) {
        return ResponseEntity.accepted().body(releases.complete(actor,id));
    }
    @DeleteMapping("/creator/game-builds/{id}") ResponseEntity<Void> remove(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id) { releases.remove(actor,id,false); return ResponseEntity.noContent().build(); }
    @GetMapping("/games") GameDtos.Page games(@RequestParam(required=false) String q,@RequestParam(required=false) String category,@RequestParam(required=false) String type,@RequestParam(defaultValue="0") int page) { return releases.catalog(q,category,type,page); }
    @GetMapping("/games/{id}/download") ResponseEntity<Void> download(@PathVariable UUID id) { return ResponseEntity.status(302).location(URI.create(releases.download(id))).header("Cache-Control","no-store").header("Referrer-Policy","no-referrer").build(); }
    @GetMapping("/admin/game-builds") GameDtos.Page queue(@RequestParam(defaultValue="0") int page) { return releases.reviewQueue(page); }
    @PostMapping("/admin/game-builds/{id}/review") GameDtos.Release review(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id,@Valid @RequestBody GameDtos.Review body) { return releases.review(actor,id,body.approve(),body.note()); }
    @DeleteMapping("/admin/game-builds/{id}") ResponseEntity<Void> revoke(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id) { releases.remove(actor,id,true); return ResponseEntity.noContent().build(); }
}
