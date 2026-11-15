package com.gavix.progression;

import com.gavix.identity.domain.AccountPrincipal;
import com.gavix.profiles.ProfileAccess;
import com.gavix.shared.ApiException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.*;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import static com.gavix.progression.ProgressionDtos.*;

@RestController
@RequestMapping("/api/v1")
class ProgressionController {
    private final ProgressionReadService read;
    private final PlaySessionService sessions;
    private final ProgressionCatalogService catalogs;
    ProgressionController(ProgressionReadService read,PlaySessionService sessions,ProgressionCatalogService catalogs) {this.read=read;this.sessions=sessions;this.catalogs=catalogs;}
    private static UUID viewer(AccountPrincipal actor) {return actor==null?null:actor.id();}
    private static String session(HttpServletRequest request) {var s=request.getSession(false);if(s==null)throw new ApiException(401,"AUTHENTICATION_REQUIRED");return s.getId();}
    @GetMapping("/profiles/{user}/progression") Summary summary(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID user) {return read.summary(viewer(actor),user);}
    @GetMapping("/profiles/{user}/progression/games") Page<GameProgress> games(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID user,@RequestParam(required=false) String cursor,@RequestParam(defaultValue="20") int limit) {return read.games(viewer(actor),user,cursor,limit);}
    @GetMapping("/profiles/{user}/progression/games/{game}/achievements") List<Achievement> achievements(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID user,@PathVariable UUID game) {return read.achievements(viewer(actor),user,game);}
    @GetMapping("/profiles/{user}/badges") Page<Badge> badges(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID user,@RequestParam(required=false) String cursor,@RequestParam(defaultValue="20") int limit) {return read.badges(viewer(actor),user,cursor,limit);}
    @GetMapping("/games/{game}/achievements") List<Achievement> catalog(@PathVariable UUID game) {return read.catalog(game);}
    @PutMapping("/me/featured-badge") ResponseEntity<ShowcaseResult> feature(@AuthenticationPrincipal AccountPrincipal actor,@Valid @RequestBody Showcase body,@RequestHeader(value="If-Match",required=false) String match) {
        var result=read.feature(actor.id(),body.badgeId(),ProfileAccess.version(match));return ResponseEntity.ok().cacheControl(CacheControl.noStore()).eTag(Long.toString(result.version())).body(result);
    }
    @GetMapping("/me/play-sessions") List<Session> sessions(@AuthenticationPrincipal AccountPrincipal actor) {return sessions.active(actor);}
    @PostMapping("/me/play-sessions") Session start(@AuthenticationPrincipal AccountPrincipal actor,@Valid @RequestBody Start body,HttpServletRequest request) {return sessions.start(actor,body,session(request));}
    @PostMapping("/me/play-sessions/{id}/heartbeat") Session heartbeat(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id,@Valid @RequestBody Heartbeat body,HttpServletRequest request) {return sessions.webHeartbeat(actor,id,session(request),body);}
    @DeleteMapping("/me/play-sessions/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) void end(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id) {sessions.end(actor,id);}
    @PostMapping("/games/{game}/play-link") LinkCode grant(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID game) {return sessions.grant(actor,game);}
    @GetMapping("/studio/games/{game}/progression") ResponseEntity<Catalog> studio(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID game) {return catalogResponse(catalogs.get(actor,game));}
    @PutMapping("/studio/games/{game}/progression") ResponseEntity<Catalog> save(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID game,@RequestHeader(value="If-Match",required=false) String match,@Valid @RequestBody CatalogInput body) {return catalogResponse(catalogs.save(actor,game,ProgressionCatalogService.version(match),body));}
    @PostMapping("/studio/games/{game}/progression/publish") ResponseEntity<Catalog> publish(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID game,@RequestHeader(value="If-Match",required=false) String match) {return catalogResponse(catalogs.publish(actor,game,ProgressionCatalogService.version(match)));}
    @PatchMapping("/studio/games/{game}/progression") ResponseEntity<Catalog> enabled(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID game,@RequestHeader(value="If-Match",required=false) String match,@Valid @RequestBody CatalogState body) {return catalogResponse(catalogs.enabled(actor,game,ProgressionCatalogService.version(match),body.enabled()));}
    @PostMapping("/studio/games/{game}/progression/server-key") ServerKey key(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID game,@RequestHeader(value="If-Match",required=false) String match) {return catalogs.rotate(actor,game,ProgressionCatalogService.version(match));}
    @DeleteMapping("/studio/games/{game}/progression/server-key") @ResponseStatus(HttpStatus.NO_CONTENT) void revoke(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID game,@RequestHeader(value="If-Match",required=false) String match) {catalogs.revoke(actor,game,ProgressionCatalogService.version(match));}
    private ResponseEntity<Catalog> catalogResponse(Catalog catalog) {return ResponseEntity.ok().cacheControl(CacheControl.noStore()).eTag(Long.toString(catalog.version())).body(catalog);}
}
