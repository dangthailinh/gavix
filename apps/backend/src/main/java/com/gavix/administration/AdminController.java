package com.gavix.administration;

import com.gavix.identity.api.AuthException;
import com.gavix.identity.domain.AccountPrincipal;
import jakarta.validation.Valid;
import java.util.Set;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {
    private final AdminRepository repository;
    private final AdminService service;
    public AdminController(AdminRepository repository,AdminService service) { this.repository=repository; this.service=service; }
    @GetMapping("/overview") public AdminDtos.Overview overview() { return repository.overview(); }
    @GetMapping("/users") public AdminDtos.Page<AdminDtos.User> users(@RequestParam(defaultValue="") String q,
            @RequestParam(defaultValue="") String role,@RequestParam(defaultValue="0") int page) {
        if (q.length()>100 || !Set.of("","USER","CREATOR","MODERATOR","ADMIN").contains(role))
            throw new AuthException(400,"INVALID_REQUEST");
        return repository.users(q.strip(),role,page(page));
    }
    @GetMapping("/users/{id}") public ResponseEntity<AdminDtos.User> user(@PathVariable UUID id) {
        return response(repository.user(id));
    }
    @PatchMapping("/users/{id}/roles") public ResponseEntity<AdminDtos.User> roles(@AuthenticationPrincipal AccountPrincipal actor,
            @PathVariable UUID id,@RequestHeader(value="If-Match",required=false) String match,@Valid @RequestBody AdminDtos.Roles request) {
        if (match==null) throw new AuthException(428,"ADMIN_VERSION_REQUIRED");
        if (!match.matches("\"[0-9]{1,18}\"")) throw new AuthException(400,"INVALID_REQUEST");
        return response(service.changeRoles(actor,id,Long.parseLong(match.substring(1,match.length()-1)),request));
    }
    @GetMapping("/audit") public AdminDtos.Page<AdminDtos.Audit> audit(@RequestParam(defaultValue="0") int page) {
        return repository.audit(page(page));
    }
    private static int page(int value) {
        if (value<0 || value>10000) throw new AuthException(400,"INVALID_REQUEST");
        return value;
    }
    private static ResponseEntity<AdminDtos.User> response(AdminDtos.User user) {
        return ResponseEntity.ok().eTag('"'+Long.toString(user.version())+'"').body(user);
    }
}
