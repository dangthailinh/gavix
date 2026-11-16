package com.gavix.discovery;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/discovery/games")
class DiscoveryController {
    private final DiscoveryRepository catalog;
    DiscoveryController(DiscoveryRepository catalog) {this.catalog=catalog;}
    @GetMapping ResponseEntity<DiscoveryDtos.Page> games(@RequestParam(defaultValue="") String q,
            @RequestParam(defaultValue="") String genre,@RequestParam(defaultValue="") String type,
            @RequestParam(defaultValue="newest") String sort,@RequestParam(defaultValue="") String source,
            @RequestParam(defaultValue="") String model,@RequestParam(defaultValue="0") int page) {
        return ResponseEntity.ok().header("Cache-Control","no-store").body(catalog.page(q.strip(),genre,type,sort,source,model.strip(),page));
    }
}
