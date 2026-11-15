package com.gavix;

import java.sql.Connection;
import java.util.UUID;
import javax.sql.DataSource;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("test")
class MigrationUpgradeTests extends PostgresTestSupport {
    @Autowired DataSource dataSource;
    private record ResetSchema(Connection connection, String previous) implements AutoCloseable {
        ResetSchema(Connection connection) throws java.sql.SQLException { this(connection, connection.getSchema()); }
        public void close() throws java.sql.SQLException { connection.setSchema(previous); }
    }

    @org.junit.jupiter.params.ParameterizedTest
    @org.junit.jupiter.params.provider.ValueSource(strings={"db/migration","db/legacy-ui"})
    void profileUpgradePreservesAccountsAndBackfillsSelectivePrivacy(String initializer) throws Exception {
        String schema="migration_test_"+UUID.randomUUID().toString().replace("-","");
        UUID id=UUID.randomUUID();
        try(Connection db=dataSource.getConnection();var reset=new ResetSchema(db)) {
            Flyway.configure().dataSource(dataSource).schemas(schema).defaultSchema(schema).locations("classpath:"+initializer,"classpath:db/upgrade")
                    .target("202611130006").load().migrate();
            db.setSchema(schema);
            try(var insert=db.prepareStatement("INSERT INTO users(id,handle,display_name,bio,preferred_locale,lock_version) VALUES (?,'profile_upgrade','Kept name','Kept bio','vi',7)")) {
                insert.setObject(1,id);insert.executeUpdate();
            }
            var upgraded=Flyway.configure().dataSource(dataSource).schemas(schema).defaultSchema(schema)
                    .locations("classpath:"+initializer,"classpath:db/upgrade").load();
            upgraded.migrate();upgraded.validate();
            try(var statement=db.createStatement();var rows=statement.executeQuery("SELECT u.*,s.profile_visibility,s.library_visibility,s.comments_visibility,s.moderated_at,s.progression_visibility,s.playtime_visibility,s.featured_badge_id FROM users u JOIN profile_settings s ON s.user_id=u.id")) {
                assertThat(rows.next()).isTrue();assertThat(rows.getObject("id",UUID.class)).isEqualTo(id);
                assertThat(rows.getString("display_name")).isEqualTo("Kept name");assertThat(rows.getString("bio")).isEqualTo("Kept bio");
                assertThat(rows.getLong("lock_version")).isEqualTo(7);assertThat(rows.getString("email")).isNull();
                assertThat(rows.getString("profile_visibility")).isEqualTo("PUBLIC");assertThat(rows.getString("library_visibility")).isEqualTo("PRIVATE");
                assertThat(rows.getString("comments_visibility")).isEqualTo("FRIENDS_ONLY");assertThat(rows.getTimestamp("moderated_at")).isNull();
                assertThat(rows.getString("progression_visibility")).isEqualTo("PRIVATE");assertThat(rows.getString("playtime_visibility")).isEqualTo("PRIVATE");
                assertThat(rows.getObject("featured_badge_id")).isNull();
            }
        } finally {
            try(var db=dataSource.getConnection();var statement=db.createStatement()) {statement.execute("DROP SCHEMA IF EXISTS "+schema+" CASCADE");}
        }
    }

    @Test void existingReleaseCategoriesAndPublishedPointerSurviveDraftUpgrade() throws Exception {
        String schema = "migration_test_" + UUID.randomUUID().toString().replace("-", "");
        UUID owner = UUID.randomUUID(), game = UUID.randomUUID(), release = UUID.randomUUID();
        try (Connection db = dataSource.getConnection(); var reset = new ResetSchema(db)) {
            Flyway.configure().dataSource(dataSource).schemas(schema).defaultSchema(schema)
                    .locations("classpath:db/migration", "classpath:db/upgrade").target("202611130004").load().migrate();
            db.setSchema(schema);
            try (var user = db.prepareStatement("INSERT INTO users(id,handle,display_name,preferred_locale) VALUES (?,'draft_upgrade','Kept','vi')")) {
                user.setObject(1,owner); user.executeUpdate();
            }
            try (var insertGame = db.prepareStatement("INSERT INTO games(id,owner_id) VALUES (?,?)")) {
                insertGame.setObject(1,game); insertGame.setObject(2,owner); insertGame.executeUpdate();
            }
            try (var insertRelease = db.prepareStatement("""
                    INSERT INTO game_releases(id,game_id,owner_id,client_request_id,title,description,category,platform,
                        ai_assisted,version_label,file_name,file_bytes,sha256,storage_key,state)
                    VALUES (?,?,?,?, 'Kept game','Description kept unchanged','simulation','WINDOWS',false,
                        '1.0','game.zip',10,?,'migration-test-file','PUBLISHED')
                    """)) {
                insertRelease.setObject(1,release); insertRelease.setObject(2,game); insertRelease.setObject(3,owner);
                insertRelease.setObject(4,UUID.randomUUID()); insertRelease.setString(5,"a".repeat(64)); insertRelease.executeUpdate();
            }
            try (var current = db.prepareStatement("UPDATE games SET current_release_id=? WHERE id=?")) {
                current.setObject(1,release); current.setObject(2,game); current.executeUpdate();
            }
            var upgraded = Flyway.configure().dataSource(dataSource).schemas(schema).defaultSchema(schema)
                    .locations("classpath:db/migration", "classpath:db/upgrade").load();
            upgraded.migrate(); upgraded.validate();
            try (var statement = db.createStatement(); var rows = statement.executeQuery("SELECT count(*) FROM admin_role_audit")) {
                assertThat(rows.next()).isTrue();
                assertThat(rows.getInt(1)).isZero();
            }
            try (var statement = db.createStatement(); var rows = statement.executeQuery("""
                    SELECT r.title,r.categories,g.current_release_id FROM game_releases r JOIN games g ON g.id=r.game_id
                    """)) {
                assertThat(rows.next()).isTrue();
                assertThat(rows.getString("title")).isEqualTo("Kept game");
                assertThat((String[])rows.getArray("categories").getArray()).containsExactly("simulation");
                assertThat(rows.getObject("current_release_id",UUID.class)).isEqualTo(release);
            }
        } finally {
            try (var db = dataSource.getConnection(); var statement = db.createStatement()) {
                statement.execute("DROP SCHEMA IF EXISTS " + schema + " CASCADE");
            }
        }
    }

    @Test void legacyUiHistoryUpgradesWithoutInventingEmailsOrLosingIdentities() throws Exception {
        String schema = "migration_test_" + UUID.randomUUID().toString().replace("-", "");
        UUID user = UUID.randomUUID();
        try (Connection db = dataSource.getConnection(); var reset = new ResetSchema(db); var statement = db.createStatement()) {
            Flyway.configure().dataSource(dataSource).schemas(schema).defaultSchema(schema)
                    .locations("classpath:db/legacy-ui").load().migrate();
            db.setSchema(schema);
            statement.execute("INSERT INTO users(id,handle,display_name,created_at,updated_at) VALUES ('" + user + "','legacy_user','Legacy',now(),now())");
            // The old implementation allowed two identities of one provider on the same account.
            for (int i = 0; i < 2; i++) statement.execute("INSERT INTO oauth_identities(id,user_id,provider,subject,verified_email,connected_at) VALUES ('"
                    + UUID.randomUUID() + "','" + user + "','github','old-" + i + "',NULL,now())");
            var upgraded = Flyway.configure().dataSource(dataSource).schemas(schema).defaultSchema(schema)
                    .locations("classpath:db/legacy-ui", "classpath:db/upgrade").load();
            upgraded.migrate();
            upgraded.validate();
            try (var rows = statement.executeQuery("SELECT email,auth_version,display_name FROM users WHERE id='" + user + "'")) {
                assertThat(rows.next()).isTrue();
                assertThat(rows.getString("email")).isNull();
                assertThat(rows.getLong("auth_version")).isZero();
                assertThat(rows.getString("display_name")).isEqualTo("Legacy");
            }
            try (var rows = statement.executeQuery("SELECT count(*),count(created_at) FROM oauth_identities WHERE user_id='" + user + "'")) {
                rows.next(); assertThat(rows.getInt(1)).isEqualTo(2); assertThat(rows.getInt(2)).isEqualTo(2);
            }
            try (var rows = statement.executeQuery("SELECT role FROM user_roles WHERE user_id='" + user + "'")) {
                assertThat(rows.next()).isTrue(); assertThat(rows.getString(1)).isEqualTo("USER");
            }
        } finally {
            try (var db = dataSource.getConnection(); var statement = db.createStatement()) {
                statement.execute("DROP SCHEMA IF EXISTS " + schema + " CASCADE");
            }
        }
    }

    @Test void originalAuthHistoryRemainsValidAndBothHistoriesConverge() throws Exception {
        String schema = "migration_test_" + UUID.randomUUID().toString().replace("-", "");
        UUID id = UUID.randomUUID();
        try (Connection db = dataSource.getConnection(); var reset = new ResetSchema(db); var statement = db.createStatement()) {
            Flyway.configure().dataSource(dataSource).schemas(schema).defaultSchema(schema)
                    .locations("classpath:db/migration", "classpath:db/upgrade").target("202611120005").load().migrate();
            db.setSchema(schema);
            statement.execute("INSERT INTO users(id,email,email_normalized,handle,display_name,preferred_locale) VALUES ('"
                    + id + "','kept@example.com','kept@example.com','kept_user','Kept','vi')");
            var upgraded = Flyway.configure().dataSource(dataSource).schemas(schema).defaultSchema(schema)
                    .locations("classpath:db/migration", "classpath:db/upgrade").load();
            upgraded.migrate(); upgraded.validate();
            try (var rows = statement.executeQuery("SELECT email FROM users WHERE id='" + id + "'")) {
                rows.next(); assertThat(rows.getString(1)).isEqualTo("kept@example.com");
            }
            // Both schemas accept legacy accounts without manufacturing an email address.
            statement.execute("INSERT INTO users(id,handle,display_name,preferred_locale) VALUES ('"
                    + UUID.randomUUID() + "','no_email','Old user','vi')");
        } finally {
            try (var db = dataSource.getConnection(); var statement = db.createStatement()) {
                statement.execute("DROP SCHEMA IF EXISTS " + schema + " CASCADE");
            }
        }
    }
}
