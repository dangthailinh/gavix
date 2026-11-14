package com.gavix.games;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import tools.jackson.databind.ObjectMapper;

@Configuration
@EnableConfigurationProperties({DriveProperties.class,Html5Properties.class})
class GameConfiguration {
    @Bean GameStorage gameStorage(DriveProperties properties, ObjectMapper json, com.gavix.identity.AuthProperties auth) {
        return new GoogleDriveStorage(properties, json, auth.origin());
    }
    @Bean UploadCipher uploadCipher(DriveProperties properties) { return new UploadCipher(properties.uploadKey()); }
    @Bean ArchiveScanner archiveScanner(DriveProperties properties) { return new ClamArchiveScanner(properties); }
}
