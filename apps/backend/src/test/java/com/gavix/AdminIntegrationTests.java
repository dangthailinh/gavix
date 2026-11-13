package com.gavix;

import com.gavix.administration.*;
import com.gavix.identity.api.AuthException;
import com.gavix.identity.domain.AccountPrincipal;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpMethod;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import tools.jackson.databind.ObjectMapper;
import static org.assertj.core.api.Assertions.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AdminIntegrationTests extends PostgresTestSupport {
    @Autowired JdbcTemplate jdbc;
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired AdminService service;
    @Autowired AdminRepository repository;
    AccountPrincipal admin, user, moderator;
    @BeforeEach void prepare() {
        jdbc.execute("TRUNCATE users,admin_role_audit,spring_session CASCADE");
        admin=actor("ADMIN",true); user=actor("USER",true); moderator=actor("MODERATOR",true);
    }
    private AccountPrincipal actor(String role,boolean verified) {
        var id=UUID.randomUUID(); var handle="u"+id.toString().replace("-","").substring(0,20);
        jdbc.update("INSERT INTO users(id,email,email_normalized,handle,display_name,preferred_locale,email_verified_at) VALUES (?,?,?,?,?,'vi',?)",
            id,handle+"@example.com",handle+"@example.com",handle,handle,verified?java.sql.Timestamp.from(Instant.now()):null);
        jdbc.update("INSERT INTO user_roles(user_id,role) VALUES (?,'USER')",id);
        if (!role.equals("USER")) jdbc.update("INSERT INTO user_roles(user_id,role) VALUES (?,?)",id,role);
        return new AccountPrincipal(id,0,role.equals("USER")?Set.of("USER"):Set.of("USER",role),Instant.now());
    }
    private MvcResult call(AccountPrincipal actor,String method,String path,Object body,boolean token,String origin,String version) throws Exception {
        var request=request(HttpMethod.valueOf(method),"/api/v1/admin"+path);
        if (origin!=null) request.header("Origin",origin);
        if (actor!=null) request.with(authentication(UsernamePasswordAuthenticationToken.authenticated(actor,null,
            actor.roles().stream().map(role -> new SimpleGrantedAuthority("ROLE_"+role)).toList())));
        if (token) request.with(csrf().asHeader());
        if (version!=null) request.header("If-Match",version);
        if (body!=null) request.contentType("application/json").content(json.writeValueAsBytes(body));
        return mvc.perform(request).andReturn();
    }
    private int edit(AccountPrincipal actor,UUID id,Object body,String version) throws Exception {
        return call(actor,"PATCH","/users/"+id+"/roles",body,true,"http://localhost:8080",version).getResponse().getStatus();
    }
    private AdminDtos.Roles roles(String role) { return new AdminDtos.Roles(Set.of("USER",role),"Assigned by project owner"); }
    @Test void onlyAdminMayReadOrEditAndModerationRemainsSeparate() throws Exception {
        for (var path:List.of("/users","/overview","/audit","/users/"+user.id())) {
            assertThat(call(null,"GET",path,null,false,null,null).getResponse().getStatus()).isEqualTo(401);
            for (var actor:List.of(user,moderator)) assertThat(call(actor,"GET",path,null,false,null,null).getResponse().getStatus()).isEqualTo(403);
            var response=call(admin,"GET",path,null,false,null,null).getResponse();
            assertThat(response.getStatus()).isEqualTo(200);
            assertThat(response.getHeader("Cache-Control")).isEqualTo("no-store");
            assertThat(response.getContentAsString()).doesNotContain("passwordHash","password_hash","authVersion","token");
        }
        assertThat(edit(user,moderator.id(),roles("ADMIN"),"\"0\"")).isEqualTo(403);
        assertThat(edit(moderator,user.id(),roles("ADMIN"),"\"0\"")).isEqualTo(403);
        assertThat(call(moderator,"GET","/community/reports",null,false,null,null).getResponse().getStatus()).isEqualTo(200);
        assertThat(call(admin,"GET","/unimplemented",null,false,null,null).getResponse().getStatus()).isEqualTo(403);
    }
    @Test void csrfOriginVersionAndRoleValidationProtectWrites() throws Exception {
        var path="/users/"+user.id()+"/roles";
        assertThat(call(admin,"PATCH",path,roles("CREATOR"),false,"http://localhost:8080","\"0\"").getResponse().getStatus()).isEqualTo(403);
        assertThat(call(admin,"PATCH",path,roles("CREATOR"),true,"https://evil.invalid","\"0\"").getResponse().getStatus()).isEqualTo(403);
        assertThat(edit(admin,user.id(),roles("CREATOR"),null)).isEqualTo(428);
        assertThat(edit(admin,user.id(),roles("CREATOR"),"*")).isEqualTo(400);
        assertThat(edit(admin,user.id(),roles("CREATOR"),"\"1\"")).isEqualTo(412);
        for (var invalid:List.of(Map.of("roles",List.of("OWNER"),"reason","not allowed"),Map.of("roles",List.of("ADMIN"),"reason","missing base"),Map.of("roles",List.of("USER"),"reason","     "))) {
            assertThat(edit(admin,user.id(),invalid,"\"0\"")).isEqualTo(422);
        }
        assertThat(repository.user(user.id()).roles()).containsExactly("USER");
        assertThat(repository.audit(0).items()).isEmpty();
    }
    @Test void selfEditAndIneligibleGrantsAreDenied() throws Exception {
        assertThat(edit(admin,admin.id(),new AdminDtos.Roles(Set.of("USER"),"Remove admin"),"\"0\"")).isEqualTo(409);
        var unverified=actor("USER",false);
        assertThat(edit(admin,unverified.id(),roles("ADMIN"),"\"0\"")).isEqualTo(409);
        jdbc.update("UPDATE users SET status='SUSPENDED' WHERE id=?",user.id());
        assertThat(edit(admin,user.id(),roles("CREATOR"),"\"0\"")).isEqualTo(409);
    }
    @Test void editIsAtomicAuditedAndRevokesOnlyTargetSessions() throws Exception {
        for (var actor:List.of(user,admin)) {
            jdbc.update("INSERT INTO spring_session VALUES (?,?,?,?,?,?,?)",UUID.randomUUID().toString(),UUID.randomUUID().toString(),
                System.currentTimeMillis(),System.currentTimeMillis(),1800,System.currentTimeMillis()+1800000,actor.id().toString());
        }
        assertThat(edit(admin,user.id(),roles("CREATOR"),"\"0\"")).isEqualTo(200);
        var updated=repository.user(user.id());
        assertThat(updated.roles()).containsExactly("CREATOR","USER"); assertThat(updated.version()).isEqualTo(1);
        assertThat(jdbc.queryForObject("SELECT auth_version FROM users WHERE id=?",Long.class,user.id())).isEqualTo(1L);
        assertThat(jdbc.queryForObject("SELECT count(*) FROM spring_session WHERE principal_name=?",Long.class,user.id().toString())).isZero();
        assertThat(jdbc.queryForObject("SELECT count(*) FROM spring_session WHERE principal_name=?",Long.class,admin.id().toString())).isGreaterThanOrEqualTo(1);
        var audit=repository.audit(0).items(); assertThat(audit).hasSize(1);
        assertThat(audit.getFirst().actorId()).isEqualTo(admin.id()); assertThat(audit.getFirst().targetId()).isEqualTo(user.id());
        assertThat(audit.getFirst().previousRoles()).containsExactly("USER");
        assertThat(edit(admin,user.id(),roles("CREATOR"),"\"1\"")).isEqualTo(200);
        assertThat(repository.user(user.id()).version()).isEqualTo(1); assertThat(repository.audit(0).items()).hasSize(1);
        assertThat(call(user,"GET","/users",null,false,null,null).getResponse().getStatus()).isEqualTo(401);
    }
    @Test void paginationSearchAndRoleFilterHaveBoundedSafeResults() throws Exception {
        for (int i=0;i<25;i++) actor("USER",true);
        assertThat(repository.users("","",0).items()).hasSize(25); assertThat(repository.users("","",0).hasMore()).isTrue();
        assertThat(repository.users("","",1).items()).hasSize(3);
        assertThat(repository.users("","ADMIN",0).items()).extracting(AdminDtos.User::id).containsExactly(admin.id());
        assertThat(repository.users("' OR 1=1 --","",0).items()).isEmpty();
        assertThat(repository.users(repository.user(user.id()).handle().toUpperCase(),"",0).items()).hasSize(1);
        assertThat(call(admin,"GET","/users?page=-1",null,false,null,null).getResponse().getStatus()).isEqualTo(400);
        assertThat(call(admin,"GET","/users?role=OWNER",null,false,null,null).getResponse().getStatus()).isEqualTo(400);
        assertThat(repository.overview().totalUsers()).isEqualTo(28);
    }
    @Test void concurrentEditsHaveOneWinnerAndNoLostAudit() throws Exception {
        var start=new CountDownLatch(1);
        try (var pool=Executors.newFixedThreadPool(2)) {
            var first=pool.submit(() -> attempt(start,admin,user.id(),roles("CREATOR")));
            var second=pool.submit(() -> attempt(start,admin,user.id(),roles("MODERATOR")));
            start.countDown(); assertThat(List.of(first.get(10,TimeUnit.SECONDS),second.get(10,TimeUnit.SECONDS))).containsExactlyInAnyOrder(200,412);
        }
        assertThat(repository.audit(0).items()).hasSize(1);
    }
    @Test void concurrentAdminDemotionsCannotRemoveBothAdmins() throws Exception {
        var other=actor("ADMIN",true); var start=new CountDownLatch(1);
        var remove=new AdminDtos.Roles(Set.of("USER"),"Reassign responsibilities");
        try (var pool=Executors.newFixedThreadPool(2)) {
            var first=pool.submit(() -> attempt(start,admin,other.id(),remove));
            var second=pool.submit(() -> attempt(start,other,admin.id(),remove));
            start.countDown(); assertThat(List.of(first.get(10,TimeUnit.SECONDS),second.get(10,TimeUnit.SECONDS))).containsExactlyInAnyOrder(200,403);
        }
        assertThat(repository.overview().administrators()).isEqualTo(1);
        assertThat(repository.audit(0).items()).hasSize(1);
    }
    private int attempt(CountDownLatch start,AccountPrincipal actor,UUID target,AdminDtos.Roles roles) throws Exception {
        start.await(); try { service.changeRoles(actor,target,0,roles); return 200; } catch(AuthException e) { return e.status(); }
    }
}
