package com.gavix.discovery;

import com.gavix.PostgresTestSupport;
import java.util.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import static org.assertj.core.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties={"gavix.ai-games.enabled=true","gavix.ai-games.jobs-enabled=false"})
@AutoConfigureMockMvc
@ActiveProfiles("test")
class DiscoveryIntegrationTests extends PostgresTestSupport {
    @Autowired JdbcTemplate db;
    @Autowired DiscoveryRepository repo;
    @Autowired MockMvc mvc;
    @BeforeEach void clean() {db.execute("TRUNCATE ai_games,ai_game_import_jobs,ai_game_audit,users,spring_session CASCADE");}
    UUID ai(String title,String genre,String state) {
        UUID id=UUID.randomUUID();
        db.update("""
            INSERT INTO ai_games(id,title,creator,play_url,genres,models,visibility,embed_status,embed_origins,access_status)
            VALUES (?,?,'Source author',?,?::text[],'{Claude}',?,?,'{https://game.example}','FREE')
            """,id,title,"https://game.example/"+id,"{"+genre+"}",state,state.equals("PUBLISHED")?"VERIFIED":"CANDIDATE");
        db.update("INSERT INTO ai_game_sources(source,source_id,game_id,source_url) VALUES ('AI8GAMES',?,?,?)",id.toString(),id,"https://ai8games.com/games/"+id+"/");
        return id;
    }
    UUID release(String status) {
        UUID owner=UUID.randomUUID(),game=UUID.randomUUID(),release=UUID.randomUUID();
        db.update("INSERT INTO users(id,handle,display_name,email,email_normalized,preferred_locale,status) VALUES (?,'discovery_creator','Creator','creator@example.test','creator@example.test','vi',?)",owner,status);
        db.update("INSERT INTO games(id,owner_id) VALUES (?,?)",game,owner);
        db.update("""
            INSERT INTO game_releases(id,game_id,owner_id,client_request_id,title,description,category,platform,ai_assisted,
              version_label,file_name,file_bytes,sha256,storage_key,state)
            VALUES (?,?,?,?,'Published release','Original description','puzzle','WINDOWS',false,'1','game.zip',10,?,?,'PUBLISHED')
            """,release,game,owner,UUID.randomUUID(),"a".repeat(64),"fixture_"+release);
        db.update("UPDATE games SET current_release_id=? WHERE id=?",release,game);
        return owner;
    }
    @Test void publishedGamesShareSearchAndGenreWithoutLeakingDraftsOrHidden() throws Exception {
        ai("Puzzle one","Puzzle","PUBLISHED");ai("Secret draft","Puzzle","DRAFT");ai("Hidden one","Puzzle","HIDDEN");
        release("ACTIVE");
        var all=repo.page("","","","newest","","",0).items();
        assertThat(all).hasSize(2);assertThat(all).extracting(DiscoveryDtos.Game::kind).containsExactlyInAnyOrder("AI","RELEASE");
        assertThat(repo.page("Source author","puzzle","browser","title","AI8GAMES","Claude",0).items()).hasSize(1);
        assertThat(repo.page("Secret","","","newest","","",0).items()).isEmpty();
        mvc.perform(get("/api/v1/discovery/games")).andExpect(status().isOk()).andExpect(header().string("Cache-Control","no-store")).andExpect(jsonPath("$.items.length()").value(2));
    }
    @Test void ownerSuspensionAndModuleFlagImmediatelyRemoveEntries() {
        ai("Game","RPG","PUBLISHED");UUID owner=release("ACTIVE");
        db.update("UPDATE users SET status='SUSPENDED' WHERE id=?",owner);
        assertThat(repo.page("","","","newest","","",0).items()).hasSize(1);
        assertThat(new DiscoveryRepository(db,false).page("","","","newest","","",0).items()).isEmpty();
        assertThat(repo.page("","adventure","ai","title","","",0).items()).hasSize(1);
    }
    @Test void paginationIsStableAcrossFullPageAndFiltersRejectInvalidInput() throws Exception {
        for(int i=0;i<26;i++)ai(String.format("Game %02d",i),"Casual","PUBLISHED");
        var first=repo.page("","","","title","","",0);var second=repo.page("","","","title","","",1);
        assertThat(first.items()).hasSize(24);assertThat(first.hasMore()).isTrue();
        assertThat(second.items()).hasSize(2);assertThat(second.hasMore()).isFalse();
        assertThat(first.items()).extracting(DiscoveryDtos.Game::id).doesNotContainAnyElementsOf(second.items().stream().map(DiscoveryDtos.Game::id).toList());
        mvc.perform(get("/api/v1/discovery/games").param("sort","title; DROP TABLE ai_games")).andExpect(status().isUnprocessableEntity());
    }
    @Test void sourceOnlyGamesAreListedWithoutPretendingTheirFramesWork() {
        UUID id=ai("Blocked source","Puzzle","PUBLISHED");
        db.update("UPDATE ai_games SET embed_status='BLOCKED',embed_origins='{}' WHERE id=?",id);
        var result=repo.page("Blocked","puzzle","browser","title","","",0);
        assertThat(result.items()).hasSize(1);assertThat(result.items().getFirst().playInPage()).isFalse();
        db.update("UPDATE ai_games SET embed_status='CANDIDATE',embed_origins='{https://game.example}' WHERE id=?",id);
        assertThat(repo.page("Blocked","","","title","","",0).items().getFirst().playInPage()).isTrue();
        db.update("UPDATE ai_games SET access_status='LOGIN' WHERE id=?",id);
        assertThat(repo.page("Blocked","","","title","","",0).items().getFirst().playInPage()).isFalse();
    }
}
