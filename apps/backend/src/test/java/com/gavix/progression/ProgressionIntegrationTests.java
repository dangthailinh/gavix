package com.gavix.progression;

import com.gavix.PostgresTestSupport;
import com.gavix.identity.domain.AccountPrincipal;
import java.time.*;
import java.util.*;
import java.util.concurrent.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockCookie;
import jakarta.servlet.http.Cookie;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.*;
import tools.jackson.databind.*;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static com.gavix.progression.ProgressionDtos.*;

@SpringBootTest(properties={"gavix.html5.enabled=true","gavix.html5.origin=https://games.test.example"})
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ProgressionIntegrationTests extends PostgresTestSupport {
    @Autowired JdbcTemplate db;
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired PlaySessionService sessions;
    @MockitoBean ProgressionTime clock;
    AccountPrincipal creator,player,other;
    UUID game;
    Instant now;
    Cookie browser;
    @BeforeEach void setup() throws Exception {
        db.execute("TRUNCATE users CASCADE");creator=actor(true);player=actor(false);other=actor(false);
        game=game(creator);now=Instant.parse("2026-11-15T03:00:00Z");when(clock.now()).thenAnswer(i->now);browser=newBrowser();
    }
    Cookie newBrowser() throws Exception {
        var response=mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get("/api/v1/auth/csrf")).andReturn().getResponse();
        return response.getHeaders("Set-Cookie").stream().map(MockCookie::parse).filter(c->c.getName().equals("GAVIX_SESSION")).findFirst().orElseThrow();
    }
    AccountPrincipal actor(boolean creator) {
        UUID id=UUID.randomUUID();String handle="p"+id.toString().replace("-","").substring(0,18);
        db.update("INSERT INTO users(id,handle,display_name,preferred_locale,email_verified_at) VALUES (?,?,?,'vi',now())",id,handle,handle);
        var roles=creator?Set.of("USER","CREATOR"):Set.of("USER");roles.forEach(r->db.update("INSERT INTO user_roles(user_id,role) VALUES (?,?)",id,r));
        return new AccountPrincipal(id,0,roles,Instant.now());
    }
    UUID game(AccountPrincipal owner) {
        UUID id=UUID.randomUUID(),release=UUID.randomUUID();db.update("INSERT INTO games(id,owner_id) VALUES (?,?)",id,owner.id());
        db.update("""
            INSERT INTO game_releases(id,game_id,owner_id,client_request_id,title,description,category,platform,ai_assisted,
            version_label,file_name,file_bytes,sha256,storage_key,state,html_ready)
            VALUES (?,?,?,?,'Progression fixture','Description','puzzle','HTML5',false,'1','game.zip',10,?,?,'PUBLISHED',true)
            """,release,id,owner.id(),UUID.randomUUID(),"a".repeat(64),"progression_"+release);
        db.update("UPDATE games SET current_release_id=? WHERE id=?",release,id);return id;
    }
    MvcResult call(AccountPrincipal actor,String method,String path,Object body,String match) throws Exception {
        var request=request(org.springframework.http.HttpMethod.valueOf(method),"/api/v1"+path).header("Origin","http://localhost:8080").with(csrf().asHeader());
        if(actor!=null) request.with(authentication(UsernamePasswordAuthenticationToken.authenticated(actor,null,actor.roles().stream().map(r->new SimpleGrantedAuthority("ROLE_"+r)).toList()))).cookie(browser);
        if(body!=null)request.contentType("application/json").content(json.writeValueAsBytes(body));if(match!=null)request.header("If-Match",match);
        return mvc.perform(request).andReturn();
    }
    JsonNode data(MvcResult result,int status) throws Exception {assertThat(result.getResponse().getStatus()).as(result.getResponse().getContentAsString()).isEqualTo(status);return status==204?null:json.readTree(result.getResponse().getContentAsString());}
    JsonNode get(AccountPrincipal actor,String path) throws Exception {return data(call(actor,"GET",path,null,null),200);}
    JsonNode server(String key,String path,Object body,int status) throws Exception {return data(mvc.perform(post("/api/v1/game-services"+path).header("Authorization","Bearer "+key).contentType("application/json").content(json.writeValueAsBytes(body))).andReturn(),status);}
    long version() throws Exception {return get(creator,"/studio/games/"+game+"/progression").get("version").asLong();}
    List<Definition> definitions() {var list=new ArrayList<Definition>();for(int i=0;i<5;i++)list.add(new Definition("WIN_"+i,"Winner "+i,"Complete goal "+i,200,10,Rule.GAME_EVENT,i==4));return list;}
    void publish() throws Exception {
        data(call(creator,"PUT","/studio/games/"+game+"/progression",new CatalogInput(definitions()),"\""+version()+"\""),200);
        data(call(creator,"POST","/studio/games/"+game+"/progression/publish",null,"\""+version()+"\""),200);
    }
    String key() throws Exception {return data(call(creator,"POST","/studio/games/"+game+"/progression/server-key",null,"\""+version()+"\""),200).get("secret").asText();}
    JsonNode startWeb(AccountPrincipal actor) throws Exception {
        return data(call(actor,"POST","/me/play-sessions",new Start(game,UUID.randomUUID()),null),200);
    }
    JsonNode beat(String token,long sequence,boolean paused,int status) throws Exception {
        UUID id=db.queryForObject("SELECT id FROM game_play_sessions WHERE token_hash=?",UUID.class,ProgressionSecrets.hash(token));
        return data(call(player,"POST","/me/play-sessions/"+id+"/heartbeat",new Heartbeat(sequence,paused),null),status);
    }
    String token(String key) throws Exception {
        if(get(player,"/me/play-sessions").isEmpty())startWeb(player);
        var code=data(call(player,"POST","/games/"+game+"/play-link",null,null),200).get("code").asText();
        return server(key,"/sessions",new Exchange(code,UUID.randomUUID()),200).get("sessionToken").asText();
    }
    @Test void catalogOwnershipVersionValidationAndPublicationImmutability() throws Exception {
        data(call(other,"PUT","/studio/games/"+game+"/progression",new CatalogInput(definitions()),"\"0\""),403);
        data(call(creator,"PUT","/studio/games/"+game+"/progression",new CatalogInput(definitions()),null),428);
        data(call(creator,"PUT","/studio/games/"+game+"/progression",new CatalogInput(definitions()),"\"1\""),412);
        publish();
        data(call(creator,"PUT","/studio/games/"+game+"/progression",new CatalogInput(definitions()),"\""+version()+"\""),409);
        var hidden=get(null,"/games/"+game+"/achievements").get(4);assertThat(hidden.get("title").isNull()).isTrue();assertThat(hidden.get("target").isNull()).isTrue();
        assertThat(get(creator,"/studio/games/"+game+"/progression").has("secret")).isFalse();
    }
    @Test void publicationRequiresExactBudgetAndRejectsDuplicateKeys() throws Exception {
        data(call(creator,"PUT","/studio/games/"+game+"/progression",new CatalogInput(List.of(definitions().getFirst())),"\"0\""),200);
        data(call(creator,"POST","/studio/games/"+game+"/progression/publish",null,"\"1\""),422);
        data(call(creator,"PUT","/studio/games/"+game+"/progression",new CatalogInput(List.of(definitions().getFirst(),definitions().getFirst())),"\"1\""),422);
    }
    @Test void oneUseCodesRejectReplayExpiryAndWrongGame() throws Exception {
        String key=key();startWeb(player);var code=data(call(player,"POST","/games/"+game+"/play-link",null,null),200).get("code").asText();
        server(key,"/sessions",new Exchange(code,UUID.randomUUID()),200);server(key,"/sessions",new Exchange(code,UUID.randomUUID()),401);
        startWeb(other);var fresh=data(call(other,"POST","/games/"+game+"/play-link",null,null),200).get("code").asText();now=now.plusSeconds(301);
        server(key,"/sessions",new Exchange(fresh,UUID.randomUUID()),401);
    }
    @Test void monotonicAwardsRetryExactlyOnceAndCompletionBadge() throws Exception {
        publish();String key=key(),token=token(key);UUID event=UUID.randomUUID();
        server(key,"/events",new Event(token,event,"WIN_0",5),200);
        assertThat(server(key,"/events",new Event(token,event,"WIN_0",5),200).get("duplicate").asBoolean()).isTrue();
        server(key,"/events",new Event(token,event,"WIN_0",10),409);
        server(key,"/events",new Event(token,UUID.randomUUID(),"WIN_0",2),200);
        assertThat(get(player,"/profiles/"+player.id()+"/progression/games/"+game+"/achievements").get(0).get("value").asLong()).isEqualTo(5);
        for(int i=0;i<5;i++)server(key,"/events",new Event(token,UUID.randomUUID(),"WIN_"+i,10),200);
        server(key,"/events",new Event(token,UUID.randomUUID(),"WIN_4",10),200);
        var summary=get(player,"/profiles/"+player.id()+"/progression");assertThat(summary.get("xp").asLong()).isEqualTo(1250);assertThat(summary.get("completedGames").asLong()).isEqualTo(1);
        assertThat(get(player,"/profiles/"+player.id()+"/progression/games/"+game+"/achievements").get(4).get("title").asText()).isEqualTo("Winner 4");
        assertThat(db.queryForObject("SELECT count(*) FROM game_completion_badges",Long.class)).isEqualTo(1);
    }
    @Test void elapsedServerClockPausedOfflineAndDuplicateHeartbeats() throws Exception {
        String key=key(),token=token(key);now=now.plusSeconds(30);
        assertThat(beat(token,1,false,200).get("playedSeconds").asLong()).isEqualTo(30);
        now=now.plusSeconds(5);assertThat(beat(token,1,false,200).get("playedSeconds").asLong()).isEqualTo(30);
        beat(token,3,false,409);
        now=now.plusSeconds(25);beat(token,2,true,200);
        now=now.plusSeconds(300);assertThat(beat(token,3,false,200).get("playedSeconds").asLong()).isEqualTo(60);
        now=now.plusSeconds(30);assertThat(beat(token,4,false,200).get("playedSeconds").asLong()).isEqualTo(90);
        now=now.plusSeconds(120);assertThat(beat(token,5,false,200).get("playedSeconds").asLong()).isEqualTo(90);
        assertThat(get(player,"/profiles/"+player.id()+"/progression").get("recentPlayedSeconds").asLong()).isEqualTo(90);
    }
    @Test void rotationRevokesOldKeyAndTokenEvenWithNewKey() throws Exception {
        String old=key(),token=token(old),fresh=key();
        server(old,"/heartbeat",new ServerHeartbeat(token,1,false),401);server(fresh,"/heartbeat",new ServerHeartbeat(token,1,false),401);
        data(call(creator,"DELETE","/studio/games/"+game+"/progression/server-key",null,"\""+version()+"\""),204);
        server(fresh,"/sessions",new Exchange("invalid",UUID.randomUUID()),401);
    }
    @Test void privacyOuterProfileBlockAndFeaturedBadgeOwnership() throws Exception {
        publish();String key=key(),token=token(key);for(int i=0;i<5;i++)server(key,"/events",new Event(token,UUID.randomUUID(),"WIN_"+i,10),200);
        assertThat(get(null,"/profiles/"+player.id()).get("progression").isNull()).isTrue();data(call(null,"GET","/profiles/"+player.id()+"/progression",null,null),403);
        data(call(player,"PATCH","/me/profile-settings",Map.of("progressionVisibility","PUBLIC"),"\"0\""),200);
        var summary=get(null,"/profiles/"+player.id()+"/progression");assertThat(summary.get("xp").asLong()).isEqualTo(1250);assertThat(summary.get("playedSeconds").isNull()).isTrue();
        String badge=get(player,"/profiles/"+player.id()+"/badges").get("items").get(0).get("id").asText();
        data(call(other,"PUT","/me/featured-badge",Map.of("badgeId",badge),"\"0\""),422);
        data(call(player,"PUT","/me/featured-badge",Map.of("badgeId",badge),"\"1\""),200);
        assertThat(get(null,"/profiles/"+player.id()+"/progression").get("featuredBadge").get("id").asText()).isEqualTo(badge);
        data(call(player,"PATCH","/me/profile-settings",Map.of("profileVisibility","PRIVATE"),"\"2\""),200);data(call(null,"GET","/profiles/"+player.id()+"/badges",null,null),403);
    }
    @Test void serverChannelRejectsCookiesOriginsMissingKeysAndUserIdAssignment() throws Exception {
        String key=key();
        assertThat(mvc.perform(post("/api/v1/game-services/sessions").header("Authorization","Bearer "+key).header("Origin","http://localhost:8080").contentType("application/json").content("{}" )).andReturn().getResponse().getStatus()).isEqualTo(403);
        assertThat(mvc.perform(post("/api/v1/game-services/sessions").header("Authorization","Bearer "+key).header("Cookie","session=x").contentType("application/json").content("{}")).andReturn().getResponse().getStatus()).isEqualTo(403);
        assertThat(mvc.perform(post("/api/v1/game-services/sessions").contentType("application/json").content("{}")).andReturn().getResponse().getStatus()).isEqualTo(401);
        server(key,"/sessions",Map.of("code","x","clientRequestId",UUID.randomUUID(),"userId",player.id()),400);
        assertThat(mvc.perform(post("/api/v1/games/"+game+"/play-link").with(authentication(UsernamePasswordAuthenticationToken.authenticated(player,null,List.of(new SimpleGrantedAuthority("ROLE_USER"))))).header("Origin","http://localhost:8080")).andReturn().getResponse().getStatus()).isEqualTo(403);
    }
    @Test void accountRevocationAndUnpublishingInvalidateSession() throws Exception {
        String key=key(),token=token(key);db.update("UPDATE users SET auth_version=auth_version+1 WHERE id=?",player.id());server(key,"/heartbeat",new ServerHeartbeat(token,1,false),401);
        db.update("UPDATE users SET auth_version=0 WHERE id=?",player.id());db.update("UPDATE game_releases SET state='REJECTED' WHERE game_id=?",game);server(key,"/heartbeat",new ServerHeartbeat(token,1,false),404);
    }
    @Test void oneSessionPerAccountAndExplicitStop() throws Exception {
        String key=key(),token=token(key);data(call(player,"POST","/me/play-sessions",new Start(game,UUID.randomUUID()),null),409);
        var active=get(player,"/me/play-sessions");String id=active.get(0).get("id").asText();data(call(other,"DELETE","/me/play-sessions/"+id,null,null),404);data(call(player,"DELETE","/me/play-sessions/"+id,null,null),204);
        server(key,"/events",new Event(token,UUID.randomUUID(),"WIN_0",10),409);assertThat(get(player,"/me/play-sessions").isEmpty()).isTrue();
    }
    @Test void racingEventsCannotDuplicateXpOrBadge() throws Exception {
        publish();String key=key(),token=token(key);UUID event=UUID.randomUUID();
        try(var pool=Executors.newFixedThreadPool(2)) {
            var tasks=List.<Callable<Award>>of(()->sessions.event("Bearer "+key,new Event(token,event,"WIN_0",10)),()->sessions.event("Bearer "+key,new Event(token,event,"WIN_0",10)));
            for(var future:pool.invokeAll(tasks))assertThat(future.get().unlocked()).isTrue();
        }
        assertThat(get(player,"/profiles/"+player.id()+"/progression").get("xp").asLong()).isEqualTo(200);
        assertThat(db.queryForObject("SELECT count(*) FROM game_achievement_events",Long.class)).isEqualTo(1);
    }
    void html5() {db.update("UPDATE game_releases SET platform='HTML5',html_ready=true WHERE game_id=?",game);}
    @Test void html5SessionBindsBrowserAndAwardsPlatformPlaytimeWithoutGameEvents() throws Exception {
        html5();var definitions=new ArrayList<Definition>();for(int i=0;i<5;i++)definitions.add(new Definition("PLAY_"+i,"Play "+i,"Play for 10 seconds",200,10,Rule.PLAYTIME,false));
        data(call(creator,"PUT","/studio/games/"+game+"/progression",new CatalogInput(definitions),"\"0\""),200);
        data(call(creator,"POST","/studio/games/"+game+"/progression/publish",null,"\"1\""),200);
        var body=new Start(game,UUID.randomUUID());var first=data(call(player,"POST","/me/play-sessions",body,null),200);String id=first.get("id").asText();
        assertThat(data(call(player,"POST","/me/play-sessions",body,null),200).get("id").asText()).isEqualTo(id);
        now=now.plusSeconds(30);assertThat(data(call(player,"POST","/me/play-sessions/"+id+"/heartbeat",new Heartbeat(1,false),null),200).get("playedSeconds").asLong()).isEqualTo(30);
        assertThat(get(player,"/profiles/"+player.id()+"/progression").get("xp").asLong()).isEqualTo(1250);
        browser=newBrowser();data(call(player,"POST","/me/play-sessions/"+id+"/heartbeat",new Heartbeat(2,false),null),404);
        data(call(null,"POST","/me/play-sessions/"+id+"/heartbeat",new Heartbeat(2,false),null),401);
    }
    @Test void webCannotStartPcUnreadyUnpublishedOrUnverifiedSessions() throws Exception {
        db.update("UPDATE game_releases SET platform='WINDOWS',html_ready=false WHERE game_id=?",game);
        data(call(player,"POST","/me/play-sessions",new Start(game,UUID.randomUUID()),null),409);
        html5();db.update("UPDATE game_releases SET html_ready=false WHERE game_id=?",game);
        data(call(player,"POST","/me/play-sessions",new Start(game,UUID.randomUUID()),null),409);
        html5();db.update("UPDATE users SET email_verified_at=null WHERE id=?",player.id());
        data(call(player,"POST","/me/play-sessions",new Start(game,UUID.randomUUID()),null),403);
    }
    @Test void midnightSplitsPlaytimeByUtcDayAndExpiredSessionsCannotResume() throws Exception {
        now=Instant.parse("2026-11-15T23:59:50Z");String key=key(),token=token(key);now=now.plusSeconds(20);beat(token,1,false,200);
        assertThat(db.queryForList("SELECT played_ms FROM game_play_days ORDER BY day",Long.class)).containsExactly(10000L,10000L);
        now=now.plusSeconds(14400);beat(token,2,false,409);
    }
    @Test void wrongGameKeyAndSuspendedOrModeratedPlayersCannotIngest() throws Exception {
        UUID firstGame=game;String firstKey=key(),token=token(firstKey);game=game(creator);String secondKey=key();
        server(secondKey,"/heartbeat",new ServerHeartbeat(token,1,false),401);game=firstGame;
        db.update("UPDATE users SET status='SUSPENDED' WHERE id=?",player.id());server(firstKey,"/heartbeat",new ServerHeartbeat(token,1,false),401);
        db.update("UPDATE users SET status='ACTIVE' WHERE id=?",player.id());db.update("INSERT INTO profile_settings(user_id,moderated_at) VALUES (?,now())",player.id());server(firstKey,"/heartbeat",new ServerHeartbeat(token,1,false),403);
        data(call(null,"GET","/profiles/"+player.id()+"/progression",null,null),404);
    }
    @Test void creatorRoleRevocationAndCatalogDisableStopIngestion() throws Exception {
        String key=key(),token=token(key);data(call(creator,"PATCH","/studio/games/"+game+"/progression",new CatalogState(false),"\""+version()+"\""),200);
        server(key,"/heartbeat",new ServerHeartbeat(token,1,false),403);
        data(call(creator,"PATCH","/studio/games/"+game+"/progression",new CatalogState(true),"\""+version()+"\""),200);
        db.update("DELETE FROM user_roles WHERE user_id=? AND role='CREATOR'",creator.id());server(key,"/heartbeat",new ServerHeartbeat(token,1,false),403);
    }
    @Test void progressionVisiblePlaytimePrivateDoesNotLeakLastHeartbeatOrEmptyGames() throws Exception {
        publish();String key=key(),token=token(key);server(key,"/events",new Event(token,UUID.randomUUID(),"WIN_0",10),200);Instant awarded=now;
        data(call(player,"PATCH","/me/profile-settings",Map.of("progressionVisibility","PUBLIC"),"\"0\""),200);
        now=now.plusSeconds(30);beat(token,1,false,200);
        var row=get(null,"/profiles/"+player.id()+"/progression/games").get("items").get(0);
        assertThat(row.get("playedSeconds").isNull()).isTrue();assertThat(row.get("lastPlayedAt").isNull()).isTrue();assertThat(Instant.parse(row.get("updatedAt").asText())).isEqualTo(awarded);
        server(key,"/end",new ServerEnd(token),204);game=game(creator);String anotherKey=key();token(anotherKey);
        assertThat(get(null,"/profiles/"+player.id()+"/progression/games").get("items").size()).isEqualTo(1);
    }
    @Test void friendsPrivacyThenBlockRevokesProgressionAndBadges() throws Exception {
        // SQL UUID ordering is authoritative (Java signed UUID comparison is different).
        db.update("INSERT INTO profile_friendships(user_low,user_high) VALUES (least(?::uuid,?::uuid),greatest(?::uuid,?::uuid))",player.id(),other.id(),player.id(),other.id());
        data(call(player,"PATCH","/me/profile-settings",Map.of("progressionVisibility","FRIENDS_ONLY","playtimeVisibility","PUBLIC"),"\"0\""),200);
        assertThat(get(other,"/profiles/"+player.id()+"/progression").get("progressionVisible").asBoolean()).isTrue();
        assertThat(get(null,"/profiles/"+player.id()+"/progression").get("xp").isNull()).isTrue();
        data(call(player,"PUT","/me/blocks/"+other.id(),null,null),204);data(call(other,"GET","/profiles/"+player.id()+"/progression",null,null),403);
    }
    @Test void paginationAndRetiredGamesRespectPrivacyBeforeLimit() throws Exception {
        String key=key(),token=token(key);server(key,"/end",new ServerEnd(token),204);
        UUID retired=game;game=game(creator);String newer=key();token(newer);
        var first=get(player,"/profiles/"+player.id()+"/progression/games?limit=1");assertThat(first.get("items").size()).isEqualTo(1);
        String cursor=first.get("nextCursor").asText();var second=get(player,"/profiles/"+player.id()+"/progression/games?limit=1&cursor="+cursor);
        assertThat(first.get("items").get(0).get("gameId")).isNotEqualTo(second.get("items").get(0).get("gameId"));
        db.update("UPDATE game_releases SET state='REJECTED' WHERE game_id=?",retired);
        var eligible=get(player,"/profiles/"+player.id()+"/progression/games?limit=1");assertThat(eligible.get("items").get(0).get("gameId").asText()).isEqualTo(game.toString());assertThat(eligible.get("nextCursor").isNull()).isTrue();
        data(call(player,"GET","/profiles/"+player.id()+"/progression/games?limit=51",null,null),422);
        data(call(player,"GET","/profiles/"+player.id()+"/progression/games?cursor=invalid",null,null),422);
    }
    @Test void html5ServerEventsAttachToOneBrowserClock() throws Exception {
        html5();publish();String key=key();
        var web=data(call(player,"POST","/me/play-sessions",new Start(game,UUID.randomUUID()),null),200);
        String token=token(key);assertThat(get(player,"/me/play-sessions").size()).isEqualTo(1);
        server(key,"/events",new Event(token,UUID.randomUUID(),"WIN_0",10),200);
        server(key,"/heartbeat",new ServerHeartbeat(token,1,false),409);
        now=now.plusSeconds(30);data(call(player,"POST","/me/play-sessions/"+web.get("id").asText()+"/heartbeat",new Heartbeat(1,false),null),200);
        var summary=get(player,"/profiles/"+player.id()+"/progression");assertThat(summary.get("xp").asLong()).isEqualTo(200);assertThat(summary.get("playedSeconds").asLong()).isEqualTo(30);
        db.update("DELETE FROM spring_session WHERE primary_id=(SELECT web_session_ref FROM game_play_sessions WHERE id=?::uuid)",web.get("id").asText());
        server(key,"/events",new Event(token,UUID.randomUUID(),"WIN_1",10),401);
    }

    @Test void pcProgressionIsClosedForEveryDesktopPlatformWithoutDeletingHistory() throws Exception {
        publish();String key=key(),token=token(key);
        for(int i=0;i<5;i++)server(key,"/events",new Event(token,UUID.randomUUID(),"WIN_"+i,10),200);
        String badge=get(player,"/profiles/"+player.id()+"/badges").get("items").get(0).get("id").asText();
        data(call(player,"PUT","/me/featured-badge",Map.of("badgeId",badge),"\"0\""),200);
        String code=data(call(player,"POST","/games/"+game+"/play-link",null,null),200).get("code").asText();
        long catalogVersion=version();
        for(String platform:List.of("WINDOWS","LINUX","MACOS")) {
            db.update("UPDATE game_releases SET platform=?,html_ready=false WHERE game_id=?",platform,game);
            data(call(player,"POST","/games/"+game+"/play-link",null,null),403);
            data(call(null,"GET","/games/"+game+"/achievements",null,null),403);
            data(call(player,"GET","/profiles/"+player.id()+"/progression/games/"+game+"/achievements",null,null),403);
            data(call(creator,"GET","/studio/games/"+game+"/progression",null,null),403);
            data(call(creator,"POST","/studio/games/"+game+"/progression/server-key",null,"\""+catalogVersion+"\""),403);
            server(key,"/sessions",new Exchange(code,UUID.randomUUID()),403);
            server(key,"/events",new Event(token,UUID.randomUUID(),"WIN_0",10),403);
            server(key,"/heartbeat",new ServerHeartbeat(token,1,false),403);
            var summary=get(player,"/profiles/"+player.id()+"/progression");
            assertThat(summary.get("xp").asLong()).isZero();assertThat(summary.get("featuredBadge").isNull()).isTrue();
            assertThat(get(player,"/profiles/"+player.id()+"/progression/games").get("items").isEmpty()).isTrue();
            assertThat(get(player,"/profiles/"+player.id()+"/badges").get("items").isEmpty()).isTrue();
        }
        assertThat(db.queryForObject("SELECT count(*) FROM game_completion_badges",Long.class)).isEqualTo(1);
        data(call(creator,"DELETE","/studio/games/"+game+"/progression/server-key",null,"\""+catalogVersion+"\""),204);
    }
    @Test void serverExchangeRequiresExistingLiveWebSessionAndNeverCreatesStandaloneClock() throws Exception {
        String key=key();data(call(player,"POST","/games/"+game+"/play-link",null,null),409);
        var web=startWeb(player);
        String code=data(call(player,"POST","/games/"+game+"/play-link",null,null),200).get("code").asText();
        data(call(player,"DELETE","/me/play-sessions/"+web.get("id").asText(),null,null),204);
        server(key,"/sessions",new Exchange(code,UUID.randomUUID()),409);
        assertThat(db.queryForObject("SELECT count(*) FROM game_play_sessions WHERE channel='SERVER'",Long.class)).isZero();
        assertThat(db.queryForObject("SELECT consumed_at IS NULL FROM game_play_grants WHERE code_hash=?",Boolean.class,ProgressionSecrets.hash(code))).isTrue();
        startWeb(player);assertThat(server(key,"/sessions",new Exchange(code,UUID.randomUUID()),200).get("session").get("channel").asText()).isEqualTo("WEB");
    }
    @Test void legacyStandaloneSessionCannotSendEventsOrTimeButOwnerCanStopIt() throws Exception {
        publish();String key=key(),token=token(key);
        UUID id=db.queryForObject("SELECT id FROM game_play_sessions WHERE token_hash=?",UUID.class,ProgressionSecrets.hash(token));
        db.update("UPDATE game_play_sessions SET channel='SERVER',web_session_hash=null,web_session_ref=null WHERE id=?",id);
        server(key,"/heartbeat",new ServerHeartbeat(token,1,false),403);
        server(key,"/events",new Event(token,UUID.randomUUID(),"WIN_0",10),403);
        data(call(player,"DELETE","/me/play-sessions/"+id,null,null),204);
        assertThat(get(player,"/me/play-sessions").isEmpty()).isTrue();
    }
}
