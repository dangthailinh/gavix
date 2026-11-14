package com.gavix.games;

import com.gavix.PostgresTestSupport;
import com.gavix.identity.domain.AccountPrincipal;
import com.gavix.shared.ApiException;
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
import org.springframework.mock.web.MockHttpServletResponse;
import tools.jackson.databind.ObjectMapper;
import static org.assertj.core.api.Assertions.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@SpringBootTest(properties={"gavix.drive.enabled=false", "gavix.drive.jobs-enabled=false"})
@AutoConfigureMockMvc
@ActiveProfiles("test")
class DraftIntegrationTests extends PostgresTestSupport {
    @Autowired JdbcTemplate db;
    @Autowired DraftService service;
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    private AccountPrincipal owner;
    @BeforeEach void prepare() {
        db.execute("TRUNCATE users CASCADE");
        owner = actor("CREATOR", true);
    }
    private AccountPrincipal actor(String role, boolean verified) {
        UUID id=UUID.randomUUID();
        String handle="u"+id.toString().replace("-", "").substring(0,18);
        db.update("INSERT INTO users(id,handle,display_name,preferred_locale,email_verified_at) VALUES (?,?,?,'vi',?)",
                id,handle,handle,verified?java.sql.Timestamp.from(Instant.now()):null);
        db.update("INSERT INTO user_roles(user_id,role) VALUES (?,'USER')",id);
        if (!role.equals("USER")) db.update("INSERT INTO user_roles(user_id,role) VALUES (?,?)",id,role);
        return new AccountPrincipal(id,0,role.equals("USER")?Set.of("USER"):Set.of("USER",role),Instant.now());
    }
    private DraftDtos.Metadata metadata(String title) {
        return new DraftDtos.Metadata(title,"A playable adventure description","adventure","HTML5",false,List.of("adventure","puzzle"));
    }
    private DraftDtos.Create draftRequest() { return new DraftDtos.Create(UUID.randomUUID(),metadata("My game")); }
    private MockHttpServletResponse call(AccountPrincipal actor,String method,String path,Object body,boolean token,String match,String origin) throws Exception {
        var request=request(HttpMethod.valueOf(method),"/api/v1"+path).header("Origin",origin);
        if(actor!=null) request.with(authentication(UsernamePasswordAuthenticationToken.authenticated(actor,null,
                actor.roles().stream().map(role->new SimpleGrantedAuthority("ROLE_"+role)).toList())));
        if(token) request.with(csrf().asHeader());
        if(match!=null) request.header("If-Match",match);
        if(body!=null) request.contentType("application/json").content(json.writeValueAsBytes(body));
        return mvc.perform(request).andReturn().getResponse();
    }
    private MockHttpServletResponse call(AccountPrincipal actor,String method,String path,Object body,String match) throws Exception {
        return call(actor,method,path,body,true,match,"http://localhost:8080");
    }
    @Test void persistsWithoutDriveAndKeepsDraftOutOfPublicCatalog() throws Exception {
        var created=call(owner,"POST","/studio/games",draftRequest(),null);
        assertThat(created.getStatus()).isEqualTo(201);
        assertThat(created.getHeader("ETag")).isEqualTo("\"0\"");
        String location=created.getHeader("Location");
        assertThat(created.getHeader("Cache-Control")).contains("no-store");
        var read=call(owner,"GET",location.substring(7),null,null);
        assertThat(read.getContentAsString()).isEqualTo(created.getContentAsString());
        assertThat(json.readTree(call(owner,"GET","/studio/games",null,null).getContentAsString()).path("items").size()).isEqualTo(1);
        assertThat(json.readTree(call(null,"GET","/games",null,null).getContentAsString()).path("items").size()).isZero();
        assertThat(db.queryForObject("SELECT count(*) FROM game_releases",Integer.class)).isZero();
    }
    @Test void rejectsGuestsWrongRolesUnverifiedUsersAndCrossOwnerAccess() throws Exception {
        var draft=service.create(owner,draftRequest());
        String path="/studio/games/"+draft.id();
        assertThat(call(null,"GET",path,null,null).getStatus()).isEqualTo(401);
        assertThat(call(actor("USER",true),"POST","/studio/games",draftRequest(),null).getStatus()).isEqualTo(403);
        assertThat(call(actor("CREATOR",false),"POST","/studio/games",draftRequest(),null).getStatus()).isEqualTo(403);
        var other=actor("CREATOR",true);
        assertThat(call(other,"GET",path,null,null).getStatus()).isEqualTo(404);
        assertThat(call(other,"PATCH",path,metadata("Stolen game"),"\"0\"").getStatus()).isEqualTo(404);
        assertThat(service.page(other,0).items()).isEmpty();
        db.update("UPDATE users SET status='SUSPENDED' WHERE id=?",owner.id());
        assertThat(call(owner,"GET",path,null,null).getStatus()).isEqualTo(401);
    }
    @Test void requiresCsrfOriginAndVersionAndRejectsInvalidFields() throws Exception {
        assertThat(call(owner,"POST","/studio/games",draftRequest(),false,null,"http://localhost:8080").getStatus()).isEqualTo(403);
        assertThat(call(owner,"POST","/studio/games",draftRequest(),true,null,"https://attacker.invalid").getStatus()).isEqualTo(403);
        var draft=service.create(owner,draftRequest());
        String path="/studio/games/"+draft.id();
        assertThat(call(owner,"PATCH",path,metadata("New title"),null).getStatus()).isEqualTo(428);
        assertThat(call(owner,"PATCH",path,metadata("New title"),"*").getStatus()).isEqualTo(400);
        assertThat(call(owner,"PATCH",path,metadata("  "),"\"0\"").getStatus()).isEqualTo(422);
        assertThat(call(owner,"PATCH",path,Map.of("title","Partial payload"),"\"0\"").getStatus()).isEqualTo(422);
        var injection=new HashMap<String,Object>(); injection.put("clientRequestId",UUID.randomUUID()); injection.put("metadata",metadata("Game")); injection.put("ownerId",UUID.randomUUID());
        assertThat(call(owner,"POST","/studio/games",injection,null).getStatus()).isEqualTo(400);
    }
    @Test void idempotentCreateSurvivesEditsAndConflictingRequestIsRejected() throws Exception {
        var request=draftRequest(); var first=service.create(owner,request);
        var updated=call(owner,"PATCH","/studio/games/"+first.id(),metadata("Edited game"),"\"0\"");
        assertThat(updated.getStatus()).isEqualTo(200);
        assertThat(updated.getHeader("ETag")).isEqualTo("\"1\"");
        var retry=service.create(owner,request);
        assertThat(retry.id()).isEqualTo(first.id()); assertThat(retry.title()).isEqualTo("Edited game");
        assertThat(call(owner,"POST","/studio/games",new DraftDtos.Create(request.clientRequestId(),metadata("Other game")),null).getStatus()).isEqualTo(409);
        assertThat(call(owner,"PATCH","/studio/games/"+first.id(),metadata("Old tab"),"\"0\"").getStatus()).isEqualTo(412);
        assertThat(db.queryForObject("SELECT count(*) FROM games",Integer.class)).isEqualTo(1);
    }
    @Test void concurrentCreationDeduplicatesAndConcurrentEditingHasOneWinner() throws Exception {
        var request=draftRequest();
        try(var pool=Executors.newFixedThreadPool(2)) {
            var start=new CountDownLatch(1);
            Callable<DraftDtos.Draft> create=()->{start.await(); return service.create(owner,request);};
            var a=pool.submit(create); var b=pool.submit(create); start.countDown();
            var draft=a.get(10,TimeUnit.SECONDS); assertThat(b.get(10,TimeUnit.SECONDS).id()).isEqualTo(draft.id());
            var editStart=new CountDownLatch(1);
            Callable<Integer> edit=()->{editStart.await(); try {service.update(owner,draft.id(),"\"0\"",metadata("Concurrent title"));return 200;} catch(ApiException ex){return ex.status();}};
            var x=pool.submit(edit); var y=pool.submit(edit); editStart.countDown();
            assertThat(List.of(x.get(10,TimeUnit.SECONDS),y.get(10,TimeUnit.SECONDS))).containsExactlyInAnyOrder(200,412);
        }
    }
    @Test void paginationAndDraftLimitAreEnforced() throws Exception {
        for(int i=0;i<50;i++) service.create(owner,draftRequest());
        var first=service.page(owner,0); var last=service.page(owner,2);
        assertThat(first.items()).hasSize(20); assertThat(first.hasMore()).isTrue();
        assertThat(last.items()).hasSize(10); assertThat(last.hasMore()).isFalse();
        assertThat(first.items()).doesNotContainAnyElementsOf(last.items());
        assertThat(call(owner,"POST","/studio/games",draftRequest(),null).getStatus()).isEqualTo(409);
        assertThat(call(owner,"GET","/studio/games?page=-1",null,null).getStatus()).isEqualTo(422);
    }
    @Test void multipleCategoriesRoundTripAndInvalidSelectionsAreRejected() throws Exception {
        var draft=service.create(owner,draftRequest());
        assertThat(draft.categories()).containsExactly("adventure","puzzle");
        assertThat(service.get(owner,draft.id()).categories()).isEqualTo(draft.categories());
        for (var categories : List.of(List.<String>of(), List.of("adventure","adventure"), List.of("adventure","unknown"), List.of("puzzle","adventure"))) {
            var invalid=new DraftDtos.Metadata("My game","A valid game description","adventure","HTML5",false,categories);
            assertThat(call(owner,"PATCH","/studio/games/"+draft.id(),invalid,"\"0\"").getStatus()).isEqualTo(422);
        }
        var valid=new DraftDtos.Metadata("My game","A valid game description","action","HTML5",true,List.of("action","simulation","casual"));
        var response=call(owner,"PATCH","/studio/games/"+draft.id(),valid,"\"0\"");
        assertThat(response.getStatus()).isEqualTo(200);
        assertThat(service.get(owner,draft.id()).categories()).containsExactly("action","simulation","casual");
    }
}
