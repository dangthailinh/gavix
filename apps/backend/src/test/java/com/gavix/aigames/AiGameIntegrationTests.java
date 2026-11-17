package com.gavix.aigames;

import com.gavix.PostgresTestSupport;
import com.gavix.identity.domain.AccountPrincipal;
import com.gavix.shared.ApiException;
import java.time.Instant;
import java.util.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpMethod;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import tools.jackson.databind.ObjectMapper;
import static org.assertj.core.api.Assertions.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@SpringBootTest(properties={"gavix.ai-games.enabled=true","gavix.ai-games.jobs-enabled=true","gavix.ai-games.poll-ms=3600000"})
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AiGameIntegrationTests extends PostgresTestSupport {
    @Autowired JdbcTemplate db;@Autowired AiGameRepository repo;@Autowired AiGameService service;@Autowired MockMvc mvc;@Autowired ObjectMapper json;
    @MockitoBean AiGameFetcher fetcher;@MockitoBean AiGameRobots robots;
    AccountPrincipal admin,user;
    @BeforeEach void setup() {
        db.execute("TRUNCATE ai_games,ai_game_import_jobs,ai_game_audit,users,spring_session CASCADE");
        admin=actor("ADMIN");user=actor("USER");
    }
    AccountPrincipal actor(String role) {
        UUID id=UUID.randomUUID();String name="ai"+id.toString().replace("-","").substring(0,18);
        db.update("INSERT INTO users(id,handle,display_name,email,email_normalized,preferred_locale,email_verified_at) VALUES (?,?,?,?,?,'vi',now())",id,name,name,name+"@example.test",name+"@example.test");
        db.update("INSERT INTO user_roles(user_id,role) VALUES (?,'USER')",id);
        if(!role.equals("USER"))db.update("INSERT INTO user_roles(user_id,role) VALUES (?,?)",id,role);
        return new AccountPrincipal(id,0,role.equals("USER")?Set.of("USER"):Set.of("USER",role),Instant.now());
    }
    AiGameSource.Candidate candidate(String source,String id,String url) {
        return new AiGameSource.Candidate(source,id,source.equals("AI8GAMES")?"https://ai8games.com/games/"+id+"/":"https://tryaigame.com/made-with/claude/#"+id,
                "Imported title","Original creator",null,url,"https://ai8games.com/shots/one.webp",List.of("Action"),List.of("Claude"),List.of("en"),"UNKNOWN");
    }
    UUID discover(String source,String sourceId,String url) {
        var job=repo.start(source,admin.id());var work=repo.claim().orElseThrow();
        repo.parsed(work,new AiGameSource.Parsed(List.of(candidate(source,sourceId,url)),List.of(),0));
        var check=repo.claim().orElseThrow();repo.checked(check,new AiGameEmbedCheck.Result("CANDIDATE",List.of(AiGameUrls.origin(url)),"AI_GAME_MANUAL_PLAY_REQUIRED"));
        assertThat(repo.job(job.id()).state()).isEqualTo("COMPLETED");return check.gameId();
    }
    MvcResult call(AccountPrincipal actor,String method,String path,Object body,boolean csrf,String origin,String version) throws Exception {
        var req=request(HttpMethod.valueOf(method),"/api/v1"+path);
        if(actor!=null)req.with(authentication(UsernamePasswordAuthenticationToken.authenticated(actor,null,actor.roles().stream().map(r->new SimpleGrantedAuthority("ROLE_"+r)).toList())));
        if(csrf)req.with(csrf().asHeader());if(origin!=null)req.header("Origin",origin);if(version!=null)req.header("If-Match",version);
        if(body!=null)req.contentType("application/json").content(json.writeValueAsBytes(body));return mvc.perform(req).andReturn();
    }
    @Test void adminOriginCsrfAndVersionAreRequired() throws Exception {
        UUID id=discover("AI8GAMES","one","https://game.example/play");String route="/admin/ai-games/"+id;
        assertThat(call(null,"GET","/admin/ai-games",null,false,null,null).getResponse().getStatus()).isEqualTo(401);
        assertThat(call(user,"GET","/admin/ai-games",null,false,null,null).getResponse().getStatus()).isEqualTo(403);
        var edit=new AiGameDtos.Edit("Edited","Description",List.of("Puzzle"));String version="\""+repo.get(id).version()+"\"";
        assertThat(call(admin,"PATCH",route,edit,false,"http://localhost:8080",version).getResponse().getStatus()).isEqualTo(403);
        assertThat(call(admin,"PATCH",route,edit,true,"https://evil.example",version).getResponse().getStatus()).isEqualTo(403);
        assertThat(call(admin,"PATCH",route,edit,true,"http://localhost:8080",null).getResponse().getStatus()).isEqualTo(428);
        assertThat(call(admin,"PATCH",route,edit,true,"http://localhost:8080","\"999\"").getResponse().getStatus()).isEqualTo(412);
        assertThat(call(admin,"PATCH",route,edit,true,"http://localhost:8080",version).getResponse().getStatus()).isEqualTo(200);
    }
    @Test void publicVisibilityRequiresRealAdminConfirmationForCurrentUrl() throws Exception {
        UUID id=discover("AI8GAMES","one","https://game.example/play");var game=repo.get(id);
        assertThat(service.list(false,"","","","","",0).items()).isEmpty();
        assertThat(call(null,"GET","/ai-games/"+id+"/embed-policy",null,false,null,null).getResponse().getStatus()).isEqualTo(404);
        assertThatThrownBy(()->service.publish(admin,id,game.version(),new AiGameDtos.Decision(true,"https://wrong.example/","tested"))).isInstanceOf(ApiException.class);
        var published=service.publish(admin,id,game.version(),new AiGameDtos.Decision(true,game.playUrl(),"Tested keyboard; author permits embed"));
        assertThat(service.policy(id,false).origins()).containsExactly("https://game.example");
        assertThat(call(null,"GET","/ai-games/"+id,null,false,null,null).getResponse().getHeader("Cache-Control")).isEqualTo("no-store");
        service.hide(admin,id,published.version());
        assertThatThrownBy(()->service.policy(id,false)).isInstanceOf(ApiException.class);
        assertThat(repo.history(id).items()).extracting(AiGameDtos.Audit::action).contains("PUBLISHED","HIDDEN");
    }
    @Test void rescanPreservesEditsHiddenStateAndDeduplicatesAcrossSources() {
        UUID id=discover("AI8GAMES","one","https://game.example/play?level=2#world");
        var edited=service.edit(admin,id,repo.get(id).version(),new AiGameDtos.Edit("My title","My original text",List.of("Puzzle")));
        service.hide(admin,id,edited.version());
        assertThat(discover("AI8GAMES","one","https://game.example/play?level=2#world")).isEqualTo(id);
        assertThat(discover("TRYAIGAME","another-id","https://game.example/play?level=2#world")).isEqualTo(id);
        var game=repo.get(id);assertThat(game.title()).isEqualTo("My title");assertThat(game.description()).isEqualTo("My original text");
        assertThat(game.genres()).containsExactly("Puzzle");assertThat(game.visibility()).isEqualTo("HIDDEN");assertThat(game.sources()).hasSize(2);
        assertThat(db.queryForObject("SELECT count(*) FROM ai_games",Integer.class)).isEqualTo(1);
    }
    @Test void changedSourceUrlRevokesEmbeddingAndOldWorkerCannotOverwriteIt() {
        UUID id=discover("AI8GAMES","one","https://game.example/old");var game=repo.get(id);
        service.publish(admin,id,game.version(),new AiGameDtos.Decision(true,game.playUrl(),"Played successfully"));
        var job=repo.start("AI8GAMES",admin.id());var catalog=repo.claim().orElseThrow();
        repo.parsed(catalog,new AiGameSource.Parsed(List.of(candidate("AI8GAMES","one","https://game.example/new")),List.of(),0));
        assertThat(repo.get(id).visibility()).isEqualTo("PUBLISHED");assertThat(repo.get(id).embedStatus()).isEqualTo("UNCHECKED");
        assertThatThrownBy(()->service.policy(id,false)).hasMessage("AI_GAME_EMBED_UNAVAILABLE");
        var check=repo.claim().orElseThrow();
        db.update("UPDATE ai_game_import_items SET lease_until=now()-interval '1 second' WHERE id=?",check.id());
        var replacement=repo.claim().orElseThrow();assertThat(replacement.lease()).isNotEqualTo(check.lease());
        repo.checked(check,new AiGameEmbedCheck.Result("VERIFIED",List.of("https://evil.example"),null));
        assertThat(repo.get(id).embedStatus()).isEqualTo("UNCHECKED");
        repo.checked(replacement,new AiGameEmbedCheck.Result("CANDIDATE",List.of("https://game.example"),"manual"));
        assertThat(repo.get(id).visibility()).isEqualTo("PUBLISHED");assertThat(repo.job(job.id()).state()).isEqualTo("COMPLETED");
    }
    @Test void resolvedPlayerKeepsSourceIdentityAndRevokesPlayTestWhenTheBuildChanges() {
        String source="https://author.itch.io/game",player="https://html-classic.itch.zone/html/123/index.html";
        UUID id=discover("AI8GAMES","itch",source);
        service.recheck(admin,id,repo.get(id).version());
        repo.checked(repo.claim().orElseThrow(),new AiGameEmbedCheck.Result("CANDIDATE",List.of("https://html-classic.itch.zone"),"manual",player));
        var game=repo.get(id);assertThat(game.playUrl()).isEqualTo(source);assertThat(game.embedUrl()).isEqualTo(player);
        service.publish(admin,id,game.version(),new AiGameDtos.Decision(true,source,"Played embedded build"));
        assertThat(service.policy(id,false).playUrl()).isEqualTo(player);
        service.recheck(admin,id,repo.get(id).version());
        String updated="https://html-classic.itch.zone/html/456/index.html";
        repo.checked(repo.claim().orElseThrow(),new AiGameEmbedCheck.Result("CANDIDATE",List.of("https://html-classic.itch.zone"),"manual",updated));
        assertThat(repo.get(id).embedStatus()).isEqualTo("CANDIDATE");
        assertThat(repo.get(id).visibility()).isEqualTo("PUBLISHED");
        assertThat(service.policy(id,false).playUrl()).isEqualTo(updated);
        service.recheck(admin,id,repo.get(id).version());
        repo.checked(repo.claim().orElseThrow(),new AiGameEmbedCheck.Result("BLOCKED",List.of(),"denied"));
        assertThat(repo.get(id).embedUrl()).isNull();
        assertThatThrownBy(()->service.policy(id,false)).hasMessage("AI_GAME_EMBED_UNAVAILABLE");
        assertThat(db.queryForObject("SELECT count(*) FROM ai_games WHERE play_url=?",Integer.class,source)).isEqualTo(1);
    }
    @Test void expiredChecksAndLoginGamesCannotPublish() {
        UUID id=discover("AI8GAMES","one","https://game.example/play");var game=repo.get(id);
        db.update("UPDATE ai_games SET checked_at=now()-interval '2 days' WHERE id=?",id);
        assertThatThrownBy(()->service.publish(admin,id,game.version(),new AiGameDtos.Decision(true,game.playUrl(),"tested"))).hasMessage("AI_GAME_CHECK_EXPIRED");
        db.update("UPDATE ai_games SET checked_at=now(),access_status='LOGIN' WHERE id=?",id);
        assertThatThrownBy(()->service.publish(admin,id,game.version(),new AiGameDtos.Decision(true,game.playUrl(),"tested"))).hasMessage("AI_GAME_EMBED_UNAVAILABLE");
        discover("AI8GAMES","one",game.playUrl());
        assertThat(repo.get(id).accessStatus()).isEqualTo("UNKNOWN");
        assertThat(repo.get(id).visibility()).isEqualTo("DRAFT");
    }
    @Test void headerRecheckCannotEraseBrowserFailureOrDeviceVerification() {
        UUID id=discover("AI8GAMES","audit","https://game.example/play");
        db.update("UPDATE ai_games SET embed_status='BLOCKED',embed_origins='{}',access_status='LOGIN',check_reason='AI_GAME_LOGIN_REQUIRED',visibility='PUBLISHED' WHERE id=?",id);
        discover("AI8GAMES","audit","https://game.example/play");
        assertThat(repo.get(id).embedStatus()).isEqualTo("BLOCKED");
        assertThat(repo.get(id).accessStatus()).isEqualTo("LOGIN");
        assertThat(repo.get(id).checkReason()).isEqualTo("AI_GAME_LOGIN_REQUIRED");
        assertThatThrownBy(()->service.policy(id,false)).hasMessage("AI_GAME_EMBED_UNAVAILABLE");
        db.update("UPDATE ai_games SET embed_status='VERIFIED',embed_origins=ARRAY['https://game.example'],access_status='FREE',check_reason='AI_GAME_DESKTOP_PLAY_VERIFIED' WHERE id=?",id);
        discover("AI8GAMES","audit","https://game.example/play");
        assertThat(repo.get(id).embedStatus()).isEqualTo("VERIFIED");
        assertThat(repo.get(id).checkReason()).isEqualTo("AI_GAME_DESKTOP_PLAY_VERIFIED");
        service.recheck(admin,id,repo.get(id).version());
        repo.checked(repo.claim().orElseThrow(),new AiGameEmbedCheck.Result("CANDIDATE",List.of("https://game.example"),"manual","https://game.example/new-build"));
        assertThat(repo.get(id).embedStatus()).isEqualTo("CANDIDATE");
        assertThat(repo.get(id).checkReason()).isEqualTo("manual");
    }
    @Test void ownerCanPublishWithoutReviewButCannotOverrideEmbeddingRestrictions() {
        UUID id=discover("AI8GAMES","all","https://game.example/untested");var game=repo.get(id);
        var listed=service.publish(admin,id,game.version(),new AiGameDtos.Decision(false,game.playUrl(),"Owner requested listing without review"));
        assertThat(listed.visibility()).isEqualTo("PUBLISHED");assertThat(listed.embedStatus()).isEqualTo("CANDIDATE");
        assertThat(service.policy(id,false).origins()).containsExactly("https://game.example");
        db.update("UPDATE ai_games SET embed_status='BLOCKED',embed_origins='{}' WHERE id=?",id);
        assertThat(service.get(id,false).visibility()).isEqualTo("PUBLISHED");
        assertThatThrownBy(()->service.policy(id,false)).hasMessage("AI_GAME_EMBED_UNAVAILABLE");
        assertThat(repo.history(id).items()).extracting(AiGameDtos.Audit::action).contains("PUBLISHED_WITHOUT_REVIEW");
        assertThatThrownBy(()->service.publish(user,id,listed.version(),new AiGameDtos.Decision(false,game.playUrl(),"Unauthorized listing"))).hasMessage("ACCESS_DENIED");
    }
    @Test void retryCheckpointIsDurableAndFailedImportDoesNotEraseCatalog() {
        UUID id=discover("AI8GAMES","one","https://game.example/play");var job=repo.start("AI8GAMES",admin.id());
        assertThat(repo.start("AI8GAMES",admin.id()).id()).isEqualTo(job.id());
        var work=repo.claim().orElseThrow();repo.failed(work,"AI_SOURCE_RATE_LIMITED",60);
        assertThat(repo.claim()).isEmpty();assertThat(repo.job(job.id()).state()).isEqualTo("RUNNING");
        db.update("UPDATE ai_game_import_items SET next_attempt_at=now() WHERE job_id=?",job.id());
        var retry=repo.claim().orElseThrow();assertThat(retry.attempts()).isEqualTo(2);
        repo.failed(retry,"AI_SOURCE_MARKUP_CHANGED",0);
        assertThat(repo.job(job.id()).state()).isEqualTo("FAILED");assertThat(repo.job(job.id()).errorCodes()).contains("AI_SOURCE_MARKUP_CHANGED");
        assertThat(repo.get(id).title()).isEqualTo("Imported title");
    }
    @Test void lastConcurrentItemsFinishTheirSharedJob() throws Exception {
        var job=repo.start("AI8GAMES",admin.id());var catalog=repo.claim().orElseThrow();
        repo.parsed(catalog,new AiGameSource.Parsed(List.of(candidate("AI8GAMES","a","https://a.example/"),
                candidate("AI8GAMES","b","https://b.example/")),List.of(),0));
        var first=repo.claim().orElseThrow();var second=repo.claim().orElseThrow();
        var start=new java.util.concurrent.CountDownLatch(1);
        try(var workers=java.util.concurrent.Executors.newFixedThreadPool(2)) {
            var tasks=List.of(first,second).stream().map(work->workers.submit(()->{
                start.await();repo.checked(work,new AiGameEmbedCheck.Result("CANDIDATE",List.of(AiGameUrls.origin(work.url())),"manual"));return null;
            })).toList();
            start.countDown();for(var task:tasks)task.get(10,java.util.concurrent.TimeUnit.SECONDS);
        }
        assertThat(repo.job(job.id()).state()).isEqualTo("COMPLETED");
        assertThat(repo.job(job.id()).completed()).isEqualTo(3);
    }
    @Test void revokedAdminAndConcurrentEditsAreRejected() throws Exception {
        UUID id=discover("AI8GAMES","one","https://game.example/");long version=repo.get(id).version();
        service.edit(admin,id,version,new AiGameDtos.Edit("First","",List.of()));
        assertThatThrownBy(()->service.edit(admin,id,version,new AiGameDtos.Edit("Stale","",List.of()))).hasMessage("AI_GAME_VERSION_CONFLICT");
        db.update("UPDATE users SET auth_version=auth_version+1 WHERE id=?",admin.id());
        assertThatThrownBy(()->service.hide(admin,id,repo.get(id).version())).hasMessage("ACCESS_DENIED");
    }
    @Test void deadGameCountsAsJobErrorWithoutDiscardingItsMetadata() {
        var job=repo.start("AI8GAMES",admin.id());var catalog=repo.claim().orElseThrow();
        repo.parsed(catalog,new AiGameSource.Parsed(List.of(candidate("AI8GAMES","dead","https://game.example/")),List.of(),0));
        var check=repo.claim().orElseThrow();repo.checked(check,new AiGameEmbedCheck.Result("ERROR",List.of(),"AI_GAME_HTTP_404"));
        assertThat(repo.job(job.id()).errors()).isEqualTo(1);
        assertThat(repo.job(job.id()).state()).isEqualTo("FAILED");
        assertThat(repo.job(job.id()).errorCodes()).contains("AI_GAME_HTTP_404");
        assertThat(repo.get(check.gameId()).visibility()).isEqualTo("DRAFT");
    }
}
