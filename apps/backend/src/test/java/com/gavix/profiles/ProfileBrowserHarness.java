package com.gavix.profiles;

import com.gavix.PostgresTestSupport;
import com.gavix.identity.api.AuthDtos;
import com.gavix.identity.application.IdentityService;
import java.nio.file.*;
import java.time.*;
import java.util.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import tools.jackson.databind.ObjectMapper;

/**
 * Opt-in browser fixture: mvnw -Dtest=ProfileBrowserHarness test.
 * Starts a disposable PostgreSQL/API instance; never compiled into the application JAR.
 * The browser uses real password/session/CSRF HTTP, with only external Turnstile replaced here.
 */
@SpringBootTest(webEnvironment=SpringBootTest.WebEnvironment.RANDOM_PORT,
        properties={"gavix.auth.origin=${GAVIX_QA_ORIGIN:http://127.0.0.1:3000}",
                "gavix.html5.enabled=true","gavix.html5.origin=https://games.test.example"})
@ActiveProfiles("test")
class ProfileBrowserHarness extends PostgresTestSupport {
    @LocalServerPort int port;
    @Autowired IdentityService identity;
    @Autowired JdbcTemplate db;
    @Autowired ObjectMapper json;
    @MockitoBean com.gavix.identity.infrastructure.TurnstileClient turnstile;

    @Test void browserFixture() throws Exception {
        if (!"1".equals(System.getenv("GAVIX_PROFILE_BROWSER_QA"))) throw new IllegalStateException("Opt in with GAVIX_PROFILE_BROWSER_QA=1");
        Path directory=Path.of("../../.local/profile-ui-real").toAbsolutePath().normalize();
        Files.createDirectories(directory);Files.deleteIfExists(directory.resolve("stop"));
        String password="Disposable browser fixture 804!";
        UUID owner=actor("minh_an","Minh An",password),other=actor("lan_anh","Lan Anh",password),
                viewer=actor("bao_tran","Bảo Trần",password),moderator=actor("qa_moderator","GAVIX Moderator",password);
        db.update("INSERT INTO user_roles(user_id,role) VALUES (?,'MODERATOR')",moderator);
        db.update("INSERT INTO user_roles(user_id,role) VALUES (?,'CREATOR'),(?,'CREATOR')",owner,other);
        db.update("UPDATE users SET bio=? WHERE id=?","Làm game nhỏ, kể những câu chuyện lớn. Yêu những thế giới có thể khám phá và những ý tưởng được chia sẻ.",owner);
        db.update("""
                INSERT INTO profile_settings(user_id,library_visibility,reviews_visibility,friends_visibility,activity_visibility,comments_visibility,comment_permission)
                VALUES (?,'PUBLIC','PUBLIC','PUBLIC','PUBLIC','PUBLIC','VERIFIED_USERS')
                """,owner);
        List<UUID> games=new ArrayList<>();
        String[] titles={"Mê cung ánh sáng","Quỹ đạo","Khu vườn bình yên","Thành phố trên mây","Đường về nhà","Nhịp điệu sắc màu","Hành tinh nhỏ"};
        for(int i=0;i<titles.length;i++) games.add(game(i%2==0?owner:other,titles[i]));
        for(int i:new int[]{0,2,6})db.update("UPDATE game_releases SET platform='HTML5',html_ready=true WHERE game_id=?",games.get(i));
        for(int i=0;i<3;i++)db.update("INSERT INTO profile_featured_games(user_id,game_id,position) VALUES (?,?,?)",owner,games.get(i),i);
        for(UUID game:games)db.update("INSERT INTO game_library(user_id,game_id,title,platform) VALUES (?,?,'Game','WINDOWS')",owner,game);
        db.update("INSERT INTO game_reviews(id,game_id,author_id,rating,body) VALUES (?,?,?,5,?)",UUID.randomUUID(),games.get(1),owner,"Một thế giới nhỏ rất đáng khám phá.");
        for(int i=0;i<23;i++)db.update("INSERT INTO profile_comments(id,profile_id,author_id,body) VALUES (?,?,?,?)",UUID.randomUUID(),owner,other,"Bình luận kiểm thử "+(i+1)+": cùng chia sẻ những ý tưởng game mới.");
        db.update("INSERT INTO profile_friend_requests(id,sender_id,recipient_id) VALUES (?,?,?)",UUID.randomUUID(),other,owner);
        var accounts=Map.of("owner",owner,"other",other,"viewer",viewer,"moderator",moderator);
        Files.writeString(directory.resolve("runtime.json"),json.writeValueAsString(Map.of("port",port,"password",password,"accounts",accounts,"games",games)));
        Instant deadline=Instant.now().plus(Duration.ofMinutes(40));
        while(!Files.exists(directory.resolve("stop")) && Instant.now().isBefore(deadline)) Thread.sleep(250);
        if(!Files.exists(directory.resolve("stop"))) throw new IllegalStateException("Browser QA did not signal completion");
    }
    UUID actor(String handle,String name,String password) {
        identity.register(new AuthDtos.Registration(handle+"@example.test",password,handle,"vi"));
        UUID id=db.queryForObject("SELECT id FROM users WHERE handle=?",UUID.class,handle);
        db.update("UPDATE users SET email_verified_at=now(),display_name=? WHERE id=?",name,id);
        return id;
    }
    UUID game(UUID creator,String title) {
        UUID id=UUID.randomUUID(),release=UUID.randomUUID();
        db.update("INSERT INTO games(id,owner_id) VALUES (?,?)",id,creator);
        db.update("""
                INSERT INTO game_releases(id,game_id,owner_id,client_request_id,title,description,category,platform,ai_assisted,
                version_label,file_name,file_bytes,sha256,storage_key,state)
                VALUES (?,?,?,?,?,'Browser QA fixture','puzzle','WINDOWS',false,'1','fixture.zip',10,?,?,'PUBLISHED')
                """,release,id,creator,UUID.randomUUID(),title,"a".repeat(64),"fixture_"+release);
        db.update("UPDATE games SET current_release_id=? WHERE id=?",release,id);
        return id;
    }
}
