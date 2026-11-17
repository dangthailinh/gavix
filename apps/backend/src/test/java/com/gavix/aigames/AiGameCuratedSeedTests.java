package com.gavix.aigames;

import com.gavix.PostgresTestSupport;
import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;
import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(properties={"gavix.ai-games.enabled=true","gavix.ai-games.jobs-enabled=false"})
@ActiveProfiles("test")
@Transactional
class AiGameCuratedSeedTests extends PostgresTestSupport {
    @Autowired JdbcTemplate db;

    @Test void reviewedSnapshotImportsWithoutAccountsAndPreservesExistingEditsAndHiddenState() throws Exception {
        db.execute("TRUNCATE ai_games,ai_game_import_jobs,ai_game_audit CASCADE");
        long users=db.queryForObject("SELECT count(*) FROM users",Long.class);
        String sql=new ClassPathResource("db/upgrade/V202611160002__curated_ai_catalog.sql")
                .getContentAsString(StandardCharsets.UTF_8);
        db.execute(sql);
        long count=db.queryForObject("SELECT count(*) FROM ai_games",Long.class);
        assertThat(count).isPositive();
        assertThat(db.queryForObject("SELECT count(*) FROM ai_games WHERE visibility='PUBLISHED' AND embed_status='VERIFIED' AND access_status='FREE'",Long.class)).isPositive().isLessThanOrEqualTo(count);
        assertThat(db.queryForObject("SELECT count(*) FROM ai_games WHERE embed_status IN ('BLOCKED','ERROR') AND visibility<>'DRAFT'",Long.class)).isZero();
        assertThat(db.queryForObject("SELECT count(*) FROM ai_game_audit WHERE action='CURATED_IMPORT' AND actor_id IS NULL",Long.class)).isEqualTo(count);
        assertThat(db.queryForObject("SELECT count(*) FROM ai_games g WHERE NOT EXISTS(SELECT FROM ai_game_sources s WHERE s.game_id=g.id)",Long.class)).isZero();
        db.update("UPDATE ai_games SET title='Owner edit',visibility='HIDDEN',edited=true");
        // Flyway applies once; replay also must not republish or overwrite owner decisions.
        db.execute("DROP TABLE gavix_reviewed_ai_seed");
        db.execute(sql);
        assertThat(db.queryForObject("SELECT count(*) FROM ai_games WHERE title='Owner edit' AND visibility='HIDDEN' AND edited",Long.class)).isEqualTo(count);
        assertThat(db.queryForObject("SELECT count(*) FROM ai_game_audit",Long.class)).isEqualTo(count);
        assertThat(db.queryForObject("SELECT count(*) FROM users",Long.class)).isEqualTo(users);
    }
    @Test void ownerPublicationListsSnapshotWithoutChangingChecksOrHiddenDecisions() throws Exception {
        db.execute("TRUNCATE ai_games,ai_game_import_jobs,ai_game_audit CASCADE");
        db.execute(new ClassPathResource("db/upgrade/V202611160002__curated_ai_catalog.sql").getContentAsString(StandardCharsets.UTF_8));
        var before=db.queryForList("SELECT id,embed_status,access_status,embed_origins::text FROM ai_games ORDER BY id");
        long count=db.queryForObject("SELECT count(*) FROM ai_games",Long.class);
        String publish=new ClassPathResource("db/upgrade/V202611160003__publish_external_catalog.sql").getContentAsString(StandardCharsets.UTF_8);
        db.execute(publish);
        assertThat(db.queryForObject("SELECT count(*) FROM ai_games WHERE visibility='PUBLISHED'",Long.class)).isEqualTo(count);
        assertThat(db.queryForList("SELECT id,embed_status,access_status,embed_origins::text FROM ai_games ORDER BY id")).isEqualTo(before);
        db.update("UPDATE ai_games SET visibility='HIDDEN'");db.execute(publish);
        assertThat(db.queryForObject("SELECT count(*) FROM ai_games WHERE visibility='HIDDEN'",Long.class)).isEqualTo(count);
    }
    @Test void playerCorrectionPreservesHiddenGamesAndNewerOperatorChecks() throws Exception {
        db.execute("TRUNCATE ai_games,ai_game_import_jobs,ai_game_audit CASCADE");
        db.execute(new ClassPathResource("db/upgrade/V202611160002__curated_ai_catalog.sql").getContentAsString(StandardCharsets.UTF_8));
        db.update("UPDATE ai_games SET visibility='HIDDEN' WHERE play_url='https://blasin.itch.io/blindside'");
        db.update("UPDATE ai_games SET checked_at=now()+interval '1 day',check_reason='NEWER_CHECK' WHERE play_url='https://bannerfall.itch.io/siege-wing'");
        String fix=new ClassPathResource("db/upgrade/V202611170002__resolve_creator_players.sql").getContentAsString(StandardCharsets.UTF_8);
        db.execute(fix);
        assertThat(db.queryForObject("SELECT embed_url FROM ai_games WHERE play_url='https://cult-of-communication.itch.io/technical-debt'",String.class)).isEqualTo("https://itch.io/embed-upload/18679141");
        assertThat(db.queryForObject("SELECT embed_status FROM ai_games WHERE play_url='https://idnn.tv/play/thoon-run'",String.class)).isEqualTo("CANDIDATE");
        assertThat(db.queryForObject("SELECT embed_status FROM ai_games WHERE play_url='https://blasin.itch.io/blindside'",String.class)).isEqualTo("BLOCKED");
        assertThat(db.queryForObject("SELECT check_reason FROM ai_games WHERE play_url='https://bannerfall.itch.io/siege-wing'",String.class)).isEqualTo("NEWER_CHECK");
        long audits=db.queryForObject("SELECT count(*) FROM ai_game_audit",Long.class);db.execute(fix);
        assertThat(db.queryForObject("SELECT count(*) FROM ai_game_audit",Long.class)).isEqualTo(audits);
    }
    @Test void playAuditIsIdempotentAndPreservesOwnerContentHiddenGamesAndNewerChecks() throws Exception {
        db.execute("TRUNCATE ai_games,ai_game_import_jobs,ai_game_audit CASCADE");
        for(String file:java.util.List.of("V202611160002__curated_ai_catalog.sql","V202611160003__publish_external_catalog.sql",
                "V202611170002__resolve_creator_players.sql")) {
            db.execute(new ClassPathResource("db/upgrade/"+file).getContentAsString(StandardCharsets.UTF_8));
        }
        db.update("UPDATE ai_games SET embed_url=play_url WHERE embed_status IN ('CANDIDATE','VERIFIED') AND embed_url IS NULL");
        db.update("UPDATE ai_games SET title='Kept edit',description='Kept description',edited=true WHERE play_url='https://cruisingbones.com/'");
        db.update("UPDATE ai_games SET visibility='HIDDEN' WHERE play_url='https://ip-please.github.io/'");
        db.update("UPDATE ai_games SET checked_at=now()+interval '1 day',check_reason='NEWER' WHERE play_url='https://kansogame.com/'");
        db.update("UPDATE ai_games SET embed_url='https://turbo-tails.vercel.app/new-build',check_reason='CHANGED_TARGET' WHERE play_url='https://turbo-tails.vercel.app/'");
        long published=db.queryForObject("SELECT count(*) FROM ai_games WHERE visibility='PUBLISHED'",Long.class);
        String audit=new ClassPathResource("db/upgrade/V202611170003__browser_playability_audit.sql").getContentAsString(StandardCharsets.UTF_8);
        db.execute(audit);
        assertThat(db.queryForObject("SELECT embed_url FROM ai_games WHERE play_url='https://cruisingbones.com/'",String.class)).isEqualTo("https://cruisingbones.com/play/");
        assertThat(db.queryForObject("SELECT title FROM ai_games WHERE play_url='https://cruisingbones.com/'",String.class)).isEqualTo("Kept edit");
        assertThat(db.queryForObject("SELECT description FROM ai_games WHERE play_url='https://cruisingbones.com/'",String.class)).isEqualTo("Kept description");
        assertThat(db.queryForObject("SELECT visibility FROM ai_games WHERE play_url='https://ip-please.github.io/'",String.class)).isEqualTo("HIDDEN");
        assertThat(db.queryForObject("SELECT check_reason FROM ai_games WHERE play_url='https://kansogame.com/'",String.class)).isEqualTo("NEWER");
        assertThat(db.queryForObject("SELECT check_reason FROM ai_games WHERE play_url='https://turbo-tails.vercel.app/'",String.class)).isEqualTo("CHANGED_TARGET");
        assertThat(db.queryForObject("SELECT count(*) FROM ai_games WHERE visibility='PUBLISHED'",Long.class)).isEqualTo(published);
        assertThat(db.queryForObject("SELECT count(*) FROM ai_game_audit WHERE action='PLAYABILITY_AUDIT'",Long.class)).isEqualTo(57);
        assertThat(db.queryForObject("SELECT embed_status FROM ai_games WHERE play_url='https://patch.gg/blendi/oil-paint'",String.class)).isEqualTo("BLOCKED");
        long count=db.queryForObject("SELECT count(*) FROM ai_game_audit",Long.class);
        db.execute(audit);
        assertThat(db.queryForObject("SELECT count(*) FROM ai_game_audit",Long.class)).isEqualTo(count);
    }
}
