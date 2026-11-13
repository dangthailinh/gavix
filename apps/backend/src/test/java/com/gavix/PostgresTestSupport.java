package com.gavix;

import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.postgresql.PostgreSQLContainer;
import org.testcontainers.utility.DockerImageName;

public abstract class PostgresTestSupport {
    private static PostgreSQLContainer postgres;
    @DynamicPropertySource
    static void database(DynamicPropertyRegistry properties) {
        String url=System.getenv("TEST_DATABASE_URL");
        if (url!=null && !url.isBlank()) {
            // This suite truncates identity tables. Refuse databases not explicitly named for tests.
            if (!url.matches("jdbc:postgresql://[^/]+/[^?]*_test")) throw new IllegalArgumentException("TEST_DATABASE_URL must end in _test");
            properties.add("spring.datasource.url",() -> url);
            properties.add("spring.datasource.username",() -> System.getenv().getOrDefault("TEST_DATABASE_USERNAME","gavix"));
            properties.add("spring.datasource.password",() -> System.getenv().getOrDefault("TEST_DATABASE_PASSWORD",""));
        } else {
            if (postgres==null) {
                var image= DockerImageName.parse("postgres:18.6-bookworm@sha256:f1ea2a1a4fb7b68d4836be1fdcb8a6466a89b072158bf9d97663600538c294c5")
                        .asCompatibleSubstituteFor("postgres");
                postgres=new PostgreSQLContainer(image);
                postgres.start();
            }
            properties.add("spring.datasource.url",postgres::getJdbcUrl);
            properties.add("spring.datasource.username",postgres::getUsername);
            properties.add("spring.datasource.password",postgres::getPassword);
        }
    }
}
