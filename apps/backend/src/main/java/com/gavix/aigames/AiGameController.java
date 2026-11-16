package com.gavix.aigames;

import java.util.UUID;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/ai-games")
class AiGameController {
    private final AiGameService service;
    AiGameController(AiGameService service){this.service=service;}
    @GetMapping AiGameDtos.Page list(@RequestParam(defaultValue="") String q,@RequestParam(defaultValue="") String genre,
            @RequestParam(defaultValue="") String model,@RequestParam(defaultValue="") String source,@RequestParam(defaultValue="0") int page) {
        return service.list(false,q,genre,model,source,"",page);
    }
    @GetMapping("/{id}") AiGameDtos.Game get(@PathVariable UUID id){return service.get(id,false);}
    @GetMapping("/{id}/embed-policy") AiGameDtos.Policy policy(@PathVariable UUID id){return service.policy(id,false);}
}
