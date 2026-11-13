package com.gavix.games;

import com.gavix.PostgresTestSupport;
import com.gavix.identity.domain.AccountPrincipal;
import java.io.*;
import java.nio.file.*;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.*;
import java.util.zip.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.*;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.*;
import tools.jackson.databind.ObjectMapper;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@SpringBootTest(properties={"gavix.auth.origin=http://127.0.0.1:8080","gavix.html5.enabled=true","gavix.html5.origin=http://localhost:8091",
    "gavix.drive.enabled=true","gavix.drive.client-id=fixture","gavix.drive.client-secret=fixture","gavix.drive.refresh-token=fixture",
    "gavix.drive.folder-id=fixture_folder","gavix.drive.upload-key=AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=",
    "gavix.drive.scan-enabled=true","gavix.drive.jobs-enabled=false"})
@AutoConfigureMockMvc
@ActiveProfiles("test")
class CommunityPlayIntegrationTests extends PostgresTestSupport {
    static final Path ROOT;
    static {try {ROOT=Files.createTempDirectory("gavix-html5-test-");}catch(IOException ex){throw new ExceptionInInitializerError(ex);}}
    @DynamicPropertySource static void properties(DynamicPropertyRegistry registry) {registry.add("gavix.html5.directory",()->ROOT.toString());}
    @Autowired JdbcTemplate db;
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired ReleaseService releases;
    @Autowired ReleaseRepository repo;
    @Autowired ReleaseJobs jobs;
    @MockitoBean GameStorage storage;
    @MockitoBean ArchiveScanner scanner;
    AccountPrincipal creator,reader,other,moderator;
    byte[] archive;String hash;UUID game,release;
    @BeforeEach void setup() throws Exception {
        db.execute("TRUNCATE users CASCADE");
        creator=actor("CREATOR",true);reader=actor("USER",true);other=actor("USER",true);moderator=actor("MODERATOR",true);
        var bytes=new ByteArrayOutputStream();try(var zip=new ZipOutputStream(bytes)){zip.putNextEntry(new ZipEntry("index.html"));zip.write("<!doctype html><title>Isolated fixture</title><button>Play</button>".getBytes());zip.closeEntry();}
        archive=bytes.toByteArray();hash=HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(archive));
        when(storage.allocateId()).thenAnswer(i->"file_"+UUID.randomUUID());
        when(storage.begin(anyString(),any(),anyLong())).thenReturn("https://www.googleapis.com/upload/drive/v3/files?upload_id=fixture");
        when(storage.inspect(anyString())).thenReturn(new GameStorage.FileInfo(archive.length,hash,false));
        when(storage.open(anyString())).thenAnswer(i->new ByteArrayInputStream(archive));
        doAnswer(i->{when(storage.inspect(i.getArgument(0,String.class))).thenReturn(new GameStorage.FileInfo(archive.length,hash,true));return null;}).when(storage).publish(anyString());
        var ticket=releases.create(creator,new GameDtos.Create(UUID.randomUUID(),null,"Fixture game","An isolated browser game","puzzle","HTML5",false,"1.0","game.zip",archive.length,hash));
        release=ticket.release().id();game=ticket.release().gameId();
    }
    AccountPrincipal actor(String role,boolean verified) {
        UUID id=UUID.randomUUID();String handle="u"+id.toString().replace("-","").substring(0,18);
        db.update("INSERT INTO users(id,handle,display_name,preferred_locale,email_verified_at) VALUES (?,?,?,'vi',?)",id,handle,handle,verified?java.sql.Timestamp.from(Instant.now()):null);
        db.update("INSERT INTO user_roles(user_id,role) VALUES (?,'USER')",id);
        if(!role.equals("USER"))db.update("INSERT INTO user_roles(user_id,role) VALUES (?,?)",id,role);
        return new AccountPrincipal(id,0,role.equals("USER")?Set.of("USER"):Set.of("USER",role),Instant.now());
    }
    MvcResult call(AccountPrincipal actor,String method,String path,Object body,boolean csrf) throws Exception {
        var request=request(HttpMethod.valueOf(method),"/api/v1"+path).header("Origin","http://127.0.0.1:8080");
        if(actor!=null)request.with(authentication(UsernamePasswordAuthenticationToken.authenticated(actor,null,actor.roles().stream().map(r->new SimpleGrantedAuthority("ROLE_"+r)).toList())));
        if(csrf)request.with(csrf().asHeader());
        if(body!=null)request.contentType("application/json").content(json.writeValueAsBytes(body));
        return mvc.perform(request).andReturn();
    }
    int status(AccountPrincipal actor,String method,String path,Object body) throws Exception {return call(actor,method,path,body,true).getResponse().getStatus();}
    void publish() {releases.complete(creator,release);jobs.runOne();releases.review(moderator,release,true);jobs.runOne();assertThat(repo.get(release).view().state()).isEqualTo("PUBLISHED");}
    @Test void htmlIsPreparedPrivatelyApprovedPlayedAndImmediatelyRevoked() throws Exception {
        assertThat(status(null,"GET","/play-access/"+release,null)).isEqualTo(403);
        releases.complete(creator,release);jobs.runOne();
        assertThat(Files.readString(ROOT.resolve(release+"/index.html"))).contains("Isolated fixture");
        assertThat(status(null,"GET","/play-access/"+release,null)).isEqualTo(403);
        releases.review(moderator,release,true);jobs.runOne();
        assertThat(status(null,"GET","/play-access/"+release,null)).isEqualTo(204);
        var detail=json.readTree(call(null,"GET","/games/"+game,null,false).getResponse().getContentAsString());
        assertThat(detail.path("playUrl").asText()).isEqualTo("http://localhost:8091/"+release+"/index.html");
        assertThat(detail.path("creator").has("email")).isFalse();
        assertThat(releases.catalog(null,null,"browser",0).items()).hasSize(1);
        releases.remove(creator,release,false);
        assertThat(status(null,"GET","/play-access/"+release,null)).isEqualTo(403);
        jobs.runOne();assertThat(Files.exists(ROOT.resolve(release.toString()))).isFalse();
    }
    @Test void libraryIsPrivateIdempotentAndPreservesUnavailableSnapshot() throws Exception {
        assertThat(status(reader,"PUT","/me/library/"+game,null)).isEqualTo(404);publish();
        assertThat(status(null,"PUT","/me/library/"+game,null)).isEqualTo(401);
        assertThat(call(reader,"PUT","/me/library/"+game,null,false).getResponse().getStatus()).isEqualTo(403);
        for(int i=0;i<2;i++)assertThat(status(reader,"PUT","/me/library/"+game,null)).isEqualTo(204);
        assertThat(db.queryForObject("SELECT count(*) FROM game_library",Integer.class)).isEqualTo(1);
        assertThat(json.readTree(call(other,"GET","/me/library",null,false).getResponse().getContentAsString()).path("items").size()).isZero();
        releases.remove(creator,release,false);
        var item=json.readTree(call(reader,"GET","/me/library",null,false).getResponse().getContentAsString()).path("items").get(0);
        assertThat(item.path("available").asBoolean()).isFalse();assertThat(item.path("title").asText()).isEqualTo("Fixture game");
        assertThat(status(reader,"DELETE","/me/library/"+game,null)).isEqualTo(204);
    }
    @Test void reviewsCommentsFollowsRespectOwnershipVerificationAndModeration() throws Exception {
        publish();var review=Map.of("rating",4,"body","A useful review <script>alert(1)</script>");
        var unverified=actor("USER",false);
        assertThat(status(unverified,"PUT","/games/"+game+"/reviews/me",review)).isEqualTo(403);
        assertThat(status(creator,"PUT","/games/"+game+"/reviews/me",review)).isEqualTo(403);
        assertThat(status(reader,"PUT","/games/"+game+"/reviews/me",Map.of("rating",6,"body","invalid"))).isEqualTo(422);
        assertThat(status(reader,"PUT","/games/"+game+"/reviews/me",review)).isEqualTo(204);
        assertThat(status(reader,"PUT","/games/"+game+"/reviews/me",Map.of("rating",5,"body","Updated"))).isEqualTo(204);
        assertThat(db.queryForObject("SELECT count(*) FROM game_reviews",Integer.class)).isEqualTo(1);
        var ratings=json.readTree(call(null,"GET","/games/"+game+"/ratings",null,false).getResponse().getContentAsString());
        assertThat(ratings.path("average").asDouble()).isEqualTo(5);
        UUID reviewId=db.queryForObject("SELECT id FROM game_reviews",UUID.class);
        assertThat(status(other,"DELETE","/community/review/"+reviewId,null)).isEqualTo(404);
        assertThat(status(other,"POST","/community/reports",Map.of("kind","review","targetId",reviewId,"reason","spam"))).isEqualTo(204);
        UUID reportId=db.queryForObject("SELECT id FROM community_reports",UUID.class);
        assertThat(status(reader,"POST","/admin/community/reports/"+reportId,Map.of("hide",true))).isEqualTo(403);
        assertThat(status(moderator,"POST","/admin/community/reports/"+reportId,Map.of("hide",true))).isEqualTo(204);
        assertThat(status(reader,"PUT","/games/"+game+"/reviews/me",review)).isEqualTo(409);
        assertThat(json.readTree(call(null,"GET","/games/"+game+"/reviews",null,false).getResponse().getContentAsString()).path("items").size()).isZero();
        assertThat(status(reader,"POST","/games/"+game+"/comments",Map.of("body","Hello"))).isEqualTo(204);
        UUID commentId=db.queryForObject("SELECT id FROM game_comments",UUID.class);
        assertThat(status(other,"DELETE","/community/comment/"+commentId,null)).isEqualTo(404);
        assertThat(status(reader,"DELETE","/community/comment/"+commentId,null)).isEqualTo(204);
        for(int i=0;i<2;i++)assertThat(status(reader,"PUT","/me/following/"+creator.id(),null)).isEqualTo(204);
        assertThat(db.queryForObject("SELECT count(*) FROM developer_follows",Integer.class)).isEqualTo(1);
        assertThat(status(creator,"PUT","/me/following/"+creator.id(),null)).isEqualTo(422);
        assertThat(status(reader,"DELETE","/me/following/"+creator.id(),null)).isEqualTo(204);
    }
    @Test void paginationSpamAndUntrustedFieldsAreBounded() throws Exception {
        publish();assertThat(status(null,"GET","/games/"+game+"/comments?page=-1",null)).isEqualTo(422);
        assertThat(status(reader,"POST","/games/"+game+"/comments",Map.of("body","hi","authorId",creator.id()))).isEqualTo(400);
        for(int i=0;i<20;i++)assertThat(status(reader,"POST","/games/"+game+"/comments",Map.of("body","comment "+i))).isEqualTo(204);
        assertThat(status(reader,"POST","/games/"+game+"/comments",Map.of("body","spam"))).isEqualTo(429);
        db.update("UPDATE users SET status='SUSPENDED' WHERE id=?",creator.id());
        assertThat(status(null,"GET","/play-access/"+release,null)).isEqualTo(403);
        assertThat(status(null,"GET","/games/"+game+"/comments",null)).isEqualTo(404);
    }
    @AfterAll static void cleanup() throws IOException {try(var files=Files.walk(ROOT)){for(Path file:files.sorted(Comparator.reverseOrder()).toList())Files.deleteIfExists(file);}}
}
