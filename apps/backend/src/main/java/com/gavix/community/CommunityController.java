package com.gavix.community;

import com.gavix.games.PublicGames;
import com.gavix.identity.domain.AccountPrincipal;
import com.gavix.shared.ApiException;
import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import static com.gavix.community.CommunityDtos.*;

@RestController
@RequestMapping("/api/v1")
class CommunityController {
    private final CommunityService service;
    private final PublicGames games;
    CommunityController(CommunityService service,PublicGames games) { this.service=service; this.games=games; }
    @GetMapping("/games/{id}") PublicGames.Detail detail(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id) { return games.get(id,actor==null?null:actor.id()); }
    @GetMapping("/creators/{id}") PublicGames.Creator creator(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id) { return games.creator(id,actor==null?null:actor.id()); }
    @GetMapping("/play-access/{id}") ResponseEntity<Void> access(@PathVariable UUID id) {
        if(!games.playable(id)) throw new ApiException(403,"PLAY_UNAVAILABLE");
        return ResponseEntity.noContent().header("Cache-Control","no-store").build();
    }
    @GetMapping("/me/library") Page<LibraryItem> library(@AuthenticationPrincipal AccountPrincipal actor,@RequestParam(defaultValue="0") int page) { return service.library(actor,page); }
    @PutMapping("/me/library/{id}") @ResponseStatus(org.springframework.http.HttpStatus.NO_CONTENT) void save(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id) { service.save(actor,id); }
    @DeleteMapping("/me/library/{id}") @ResponseStatus(org.springframework.http.HttpStatus.NO_CONTENT) void unsave(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id) { service.unsave(actor,id); }
    @GetMapping("/me/games/{id}") State state(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id) { return service.state(actor,id); }
    @GetMapping("/games/{id}/ratings") Summary summary(@PathVariable UUID id) { return service.summary(id); }
    @GetMapping("/games/{id}/reviews") Page<Entry> reviews(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id,@RequestParam(defaultValue="0") int page) { return service.entries(id,"review",page,actor==null?null:actor.id()); }
    @PutMapping("/games/{id}/reviews/me") @ResponseStatus(org.springframework.http.HttpStatus.NO_CONTENT) void review(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id,@Valid @RequestBody ReviewInput body) { service.review(actor,id,body); }
    @GetMapping("/games/{id}/comments") Page<Entry> comments(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id,@RequestParam(defaultValue="0") int page) { return service.entries(id,"comment",page,actor==null?null:actor.id()); }
    @PostMapping("/games/{id}/comments") @ResponseStatus(org.springframework.http.HttpStatus.NO_CONTENT) void comment(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id,@Valid @RequestBody CommentInput body) { service.comment(actor,id,body); }
    @DeleteMapping("/community/{kind}/{id}") @ResponseStatus(org.springframework.http.HttpStatus.NO_CONTENT) void remove(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable String kind,@PathVariable UUID id) { service.remove(actor,kind,id); }
    @PutMapping("/me/following/{id}") @ResponseStatus(org.springframework.http.HttpStatus.NO_CONTENT) void follow(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id) { service.follow(actor,id); }
    @DeleteMapping("/me/following/{id}") @ResponseStatus(org.springframework.http.HttpStatus.NO_CONTENT) void unfollow(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id) { service.unfollow(actor,id); }
    @GetMapping("/me/following") Page<Follow> following(@AuthenticationPrincipal AccountPrincipal actor,@RequestParam(defaultValue="0") int page) { return service.following(actor,page); }
    @PostMapping("/community/reports") @ResponseStatus(org.springframework.http.HttpStatus.NO_CONTENT) void report(@AuthenticationPrincipal AccountPrincipal actor,@Valid @RequestBody ReportInput body) { service.report(actor,body); }
    @GetMapping("/admin/community/reports") Page<Report> reports(@RequestParam(defaultValue="0") int page) { return service.reports(page); }
    @PostMapping("/admin/community/reports/{id}") @ResponseStatus(org.springframework.http.HttpStatus.NO_CONTENT) void resolve(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id,@Valid @RequestBody Resolution body) { service.resolve(actor,id,body.hide()); }
}
