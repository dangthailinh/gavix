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
