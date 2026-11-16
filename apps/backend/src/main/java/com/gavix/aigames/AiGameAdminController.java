package com.gavix.aigames;

import com.gavix.identity.domain.AccountPrincipal;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin/ai-games")
@PreAuthorize("hasRole('ADMIN')")
class AiGameAdminController {
    private final AiGameService service;private final AiGameRepository repo;
    AiGameAdminController(AiGameService service,AiGameRepository repo){this.service=service;this.repo=repo;}
    @GetMapping AiGameDtos.Page list(@AuthenticationPrincipal AccountPrincipal actor,@RequestParam(defaultValue="") String q,
            @RequestParam(defaultValue="") String genre,@RequestParam(defaultValue="") String model,@RequestParam(defaultValue="") String source,
            @RequestParam(defaultValue="") String state,@RequestParam(defaultValue="0") int page) {
        service.admin(actor);return service.list(true,q,genre,model,source,state,page);
    }
    @PostMapping("/imports") ResponseEntity<AiGameDtos.Job> start(@AuthenticationPrincipal AccountPrincipal actor,@RequestBody AiGameDtos.Import body){return ResponseEntity.accepted().body(service.start(actor,body));}
    @GetMapping("/imports") AiGameDtos.Jobs jobs(@AuthenticationPrincipal AccountPrincipal actor){service.admin(actor);return repo.jobs();}
    @GetMapping("/imports/{id}") AiGameDtos.Job job(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id){service.admin(actor);return repo.job(id);}
    @GetMapping("/{id}") ResponseEntity<AiGameDtos.Game> get(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id){service.admin(actor);return response(service.get(id,true));}
    @GetMapping("/{id}/audit") AiGameDtos.History audit(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id){service.admin(actor);service.get(id,true);return repo.history(id);}
    @GetMapping("/{id}/embed-policy") AiGameDtos.Policy policy(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id){service.admin(actor);return service.policy(id,true);}
    @PatchMapping("/{id}") ResponseEntity<AiGameDtos.Game> edit(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id,@RequestHeader(value="If-Match",required=false) String version,@RequestBody AiGameDtos.Edit edit) {
        return response(service.edit(actor,id,AiGameService.version(version),edit));
    }
    @PostMapping("/{id}/check") ResponseEntity<AiGameDtos.Job> check(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id,@RequestHeader(value="If-Match",required=false) String version){return ResponseEntity.accepted().body(service.recheck(actor,id,AiGameService.version(version)));}
    @PostMapping("/{id}/publish") ResponseEntity<AiGameDtos.Game> publish(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id,@RequestHeader(value="If-Match",required=false) String version,@RequestBody AiGameDtos.Decision body){return response(service.publish(actor,id,AiGameService.version(version),body));}
    @PostMapping("/{id}/hide") ResponseEntity<AiGameDtos.Game> hide(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id,@RequestHeader(value="If-Match",required=false) String version){return response(service.hide(actor,id,AiGameService.version(version)));}
    private static ResponseEntity<AiGameDtos.Game> response(AiGameDtos.Game game){return ResponseEntity.ok().eTag('"'+Long.toString(game.version())+'"').body(game);}
}
