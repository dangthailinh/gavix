package com.gavix.games;
import com.gavix.identity.domain.AccountPrincipal;
import com.gavix.shared.ApiException;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
@RestController
@RequestMapping("/api/v1")
class DesktopPackageController{
    record Verification(boolean testedOffline,String entryPoint){}
    private final DesktopDistribution distribution;
    DesktopPackageController(DesktopDistribution distribution){this.distribution=distribution;}
    @GetMapping("/desktop/packages") DesktopDistribution.Page packages(@RequestParam(defaultValue="0") int page){ return distribution.catalog(page);}
    @GetMapping("/desktop/packages/{id}/ticket") DesktopDistribution.Ticket ticket(@PathVariable UUID id){return distribution.ticket(id);}
    @PostMapping("/admin/game-builds/{id}/desktop") @ResponseStatus(HttpStatus.NO_CONTENT)
    void approve(@AuthenticationPrincipal AccountPrincipal actor,@PathVariable UUID id,@RequestBody Verification v){
        if(!v.testedOffline())throw new ApiException(422,"DESKTOP_VERIFY_OFFLINE");
        distribution.approve(id,actor.id(),v.entryPoint());
    }
    @DeleteMapping("/admin/game-builds/{id}/desktop") @ResponseStatus(HttpStatus.NO_CONTENT)
    void revoke(@PathVariable UUID id){distribution.revoke(id);}
}
