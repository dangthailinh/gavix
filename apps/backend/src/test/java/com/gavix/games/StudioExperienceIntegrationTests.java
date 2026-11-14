package com.gavix.games;

import com.gavix.PostgresTestSupport;
import com.gavix.identity.domain.AccountPrincipal;
import com.gavix.shared.ApiException;
import java.io.*;
import java.nio.file.*;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.*;
import java.util.zip.*;
import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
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
class StudioExperienceIntegrationTests extends PostgresTestSupport {
    static final Path ROOT;
    static {try {ROOT=Files.createTempDirectory("gavix-studio-test-");}catch(IOException ex){throw new ExceptionInInitializerError(ex);}}
    @DynamicPropertySource static void properties(DynamicPropertyRegistry registry){registry.add("gavix.html5.directory",()->ROOT.toString());}
    @Autowired JdbcTemplate db;
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired ReleaseService releases;
    @Autowired ReleaseRepository repo;
    @Autowired ReleaseJobs jobs;
    @Autowired DraftService drafts;
    @Autowired StudioLibrary library;
    @Autowired StudioPreview previews;
    @Autowired StudioEvents events;
    @Autowired StudioMedia media;
    @MockitoBean GameStorage storage;
    @MockitoBean ArchiveScanner scanner;
    AccountPrincipal creator,other,moderator;
    byte[] archive;String hash;
    @BeforeEach void setup() throws Exception {
        db.execute("TRUNCATE users CASCADE");
        creator=actor("CREATOR");other=actor("CREATOR");moderator=actor("MODERATOR");
        var bytes=new ByteArrayOutputStream();
        try(var zip=new ZipOutputStream(bytes)){
            for(String entry:List.of("play/my game.html","help.html")){
                zip.putNextEntry(new ZipEntry(entry));zip.write(("<!doctype html><title>"+entry+"</title><button>Play</button>").getBytes());zip.closeEntry();
            }
        }
        archive=bytes.toByteArray();hash=HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(archive));
        when(storage.allocateId()).thenAnswer(i->"file_"+UUID.randomUUID());
        when(storage.begin(anyString(),any(),anyLong())).thenReturn("https://www.googleapis.com/upload/drive/v3/files?upload_id=fixture");
        when(storage.inspect(anyString())).thenReturn(new GameStorage.FileInfo(archive.length,hash,false));
        when(storage.open(anyString())).thenAnswer(i->new ByteArrayInputStream(archive));
        doAnswer(i->{when(storage.inspect(i.getArgument(0,String.class))).thenReturn(new GameStorage.FileInfo(archive.length,hash,true));return null;}).when(storage).publish(anyString());
    }
    AccountPrincipal actor(String role){
        UUID id=UUID.randomUUID();String handle="u"+id.toString().replace("-","").substring(0,18);
        db.update("INSERT INTO users(id,handle,display_name,preferred_locale,email_verified_at) VALUES (?,?,?,'vi',now())",id,handle,handle);
        db.update("INSERT INTO user_roles(user_id,role) VALUES (?,'USER'),(?,?)",id,id,role);
        return new AccountPrincipal(id,0,Set.of("USER",role),Instant.now());
    }
    GameDtos.Release upload(UUID game,String version,GamePresentation presentation){
        return releases.create(creator,new GameDtos.Create(UUID.randomUUID(),game,"Studio game","A complete studio test game",
            "puzzle","HTML5",false,version,"custom.zip",archive.length,hash,List.of("puzzle","casual"),"play/my game.html",presentation)).release();
    }
    void scanned(UUID id){releases.complete(creator,id);jobs.runOne();assertThat(repo.get(id).view().state()).isEqualTo("AWAITING_REVIEW");}
    void published(UUID id){scanned(id);releases.review(moderator,id,true,"Reviewed test build");jobs.runOne();assertThat(repo.get(id).view().state()).isEqualTo("PUBLISHED");}
    MvcResult call(AccountPrincipal actor,String method,String path,Object body,boolean csrf) throws Exception {
        var request=request(HttpMethod.valueOf(method),"/api/v1"+path).header("Origin","http://127.0.0.1:8080");
        if(actor!=null)request.with(authentication(UsernamePasswordAuthenticationToken.authenticated(actor,null,actor.roles().stream().map(r->new SimpleGrantedAuthority("ROLE_"+r)).toList())));
        if(csrf)request.with(csrf().asHeader());
        if(body!=null)request.contentType("application/json").content(json.writeValueAsBytes(body));
        return mvc.perform(request).andReturn();
    }
    @Test void explicitHtmlEntryAndPrivatePreviewAreScopedExpireAndRevoke() throws Exception {
        var build=upload(null,"1.0",null);
        assertThat(call(creator,"POST","/studio/releases/"+build.id()+"/preview",null,true).getResponse().getStatus()).isEqualTo(409);
        scanned(build.id());
        assertThat(Files.readString(ROOT.resolve(build.id()+"/index.html"))).contains("./play/my%20game.html");
        assertThat(call(other,"POST","/studio/releases/"+build.id()+"/preview",null,true).getResponse().getStatus()).isEqualTo(404);
        assertThat(call(creator,"POST","/studio/releases/"+build.id()+"/preview",null,false).getResponse().getStatus()).isEqualTo(403);
        var preview=previews.create(creator,build.id());String token=preview.playUrl().split("/")[4];
        assertThat(preview.playUrl()).endsWith("/play/my%20game.html");
        assertThat(previews.allowed(build.id(),token)).isTrue();
        assertThat(previews.allowed(UUID.randomUUID(),token)).isFalse();
        assertThat(call(null,"GET","/play-access/"+build.id(),null,true).getResponse().getStatus()).isEqualTo(403);
        previews.create(creator,build.id());assertThat(previews.allowed(build.id(),token)).isFalse();
        var moderatorPreview=previews.create(moderator,build.id());String modToken=moderatorPreview.playUrl().split("/")[4];
        assertThat(previews.allowed(build.id(),modToken)).isTrue();
        db.update("UPDATE game_preview_grants SET expires_at=now()-interval '1 second'");
        assertThat(previews.allowed(build.id(),modToken)).isFalse();
        token=previews.create(creator,build.id()).playUrl().split("/")[4];
        releases.remove(creator,build.id(),false);
        assertThat(previews.allowed(build.id(),token)).isFalse();
    }
    @Test void eventsAreDurableIdempotentAndUnreadCountsAreOwnerScoped() {
        var build=upload(null,"1.0",null);
        releases.complete(creator,build.id());releases.complete(creator,build.id());
        assertThat(events.list(creator,0).unreadCount()).isEqualTo(1);
        assertThat(events.list(other,0).items()).isEmpty();
        events.read(other,Long.toString(Long.MAX_VALUE));
        assertThat(events.list(creator,0).unreadCount()).isEqualTo(1);
        String through=events.list(creator,0).items().getFirst().id();
        jobs.runOne();
        events.read(creator,through);
        assertThat(events.list(creator,0).unreadCount()).isEqualTo(1); // New scan-completed event must remain unread.
        assertThat(events.timeline(creator,build.id()).stream().filter(e->e.state().equals("QUEUED"))).hasSize(1);
        assertThatThrownBy(()->events.timeline(other,build.id())).isInstanceOf(ApiException.class);
    }
    @Test void libraryGroupsVersionsDuplicateAndQuotaDoNotLeakOtherOwners() {
        var first=upload(null,"1.0",null);var second=upload(first.gameId(),"1.1",null);
        assertThat(library.games(creator,"studio","processing",0).items()).hasSize(1);
        assertThat(library.games(creator,null,"all",0).items().getFirst().versions()).isEqualTo(2);
        assertThat(library.versions(creator,first.gameId(),0).items()).hasSize(2);
        assertThat(library.duplicates(creator,hash)).hasSize(2);
        assertThat(library.duplicates(other,hash)).isEmpty();
        assertThat(library.usage(creator).usedBytes()).isEqualTo(archive.length*2L);
        assertThat(library.usage(other).usedBytes()).isZero();
        assertThatThrownBy(()->library.game(other,first.gameId())).isInstanceOf(ApiException.class);
        assertThat(library.edit(creator,second.gameId()).gameId()).isEqualTo(first.gameId());
    }
    @Test void mediaIsPrivateAndPresentationIsAnImmutableReviewedSnapshot() throws Exception {
        var draft=drafts.create(creator,new DraftDtos.Create(UUID.randomUUID(),new DraftDtos.Metadata("Studio game","A complete studio test game","puzzle","HTML5",false,List.of("puzzle"))));
        var bytes=new ByteArrayOutputStream();ImageIO.write(new BufferedImage(3,3,BufferedImage.TYPE_INT_RGB),"png",bytes);
        UUID cover=media.upload(creator.id(),draft.gameId(),bytes.toByteArray());
        assertThat(media.upload(creator.id(),draft.gameId(),bytes.toByteArray())).isEqualTo(cover);
        assertThat(call(null,"GET","/game-media/"+cover,null,true).getResponse().getStatus()).isEqualTo(404);
        assertThat(call(other,"GET","/game-media/"+cover,null,true).getResponse().getStatus()).isEqualTo(404);
        assertThat(call(creator,"GET","/game-media/"+cover,null,true).getResponse().getStatus()).isEqualTo(200);
        assertThatThrownBy(()->media.validateReferences(other.id(),draft.gameId(),new GamePresentation("","",List.of(),cover,List.of()))).isInstanceOf(ApiException.class);
        var presentation=new GamePresentation("Drag to rotate","First version",List.of("DESKTOP"),cover,List.of(cover));
        var release=upload(draft.gameId(),"1.0",presentation);
        published(release.id());
        assertThat(call(null,"GET","/game-media/"+cover,null,true).getResponse().getStatus()).isEqualTo(200);
        drafts.update(creator,draft.id(),"\"0\"",new DraftDtos.Metadata("New draft name","Changed description only","puzzle","HTML5",false,List.of("puzzle"),GamePresentation.empty()));
        assertThat(repo.get(release.id()).view().presentation()).isEqualTo(presentation);
        releases.remove(creator,release.id(),false);
        assertThat(call(null,"GET","/game-media/"+cover,null,true).getResponse().getStatus()).isEqualTo(404);
    }
    @Test void switchingVersionRequiresPriorReviewOwnershipAndCurrentPointer() {
        var first=upload(null,"1.0",null);published(first.id());
        var second=upload(first.gameId(),"1.1",null);
        assertThatThrownBy(()->library.activate(creator,second.id(),first.id())).isInstanceOf(ApiException.class);
        published(second.id());
        assertThatThrownBy(()->library.activate(other,first.id(),second.id())).isInstanceOf(ApiException.class);
        assertThatThrownBy(()->library.activate(creator,first.id(),first.id())).isInstanceOf(ApiException.class).hasMessage("CURRENT_RELEASE_CHANGED");
        library.activate(creator,first.id(),second.id());
        assertThat(repo.current(first.gameId()).view().id()).isEqualTo(first.id());
        assertThat(library.edit(creator,first.gameId()).gameId()).isEqualTo(first.gameId());
    }
    @Test void httpEndpointsRequireAuthenticationCsrfAndOwnership() throws Exception {
        var release=upload(null,"1.0",null);
        for(String path:List.of("/studio/library","/studio/usage","/studio/notifications","/studio/releases/"+release.id()))
            assertThat(call(null,"GET",path,null,true).getResponse().getStatus()).isEqualTo(401);
        assertThat(call(other,"GET","/studio/releases/"+release.id(),null,true).getResponse().getStatus()).isEqualTo(404);
        assertThat(call(creator,"POST","/studio/notifications/read",Map.of("throughId","1"),false).getResponse().getStatus()).isEqualTo(403);
        assertThat(call(creator,"GET","/studio/library?filter=bad",null,true).getResponse().getStatus()).isEqualTo(422);
        assertThat(call(creator,"GET","/studio/duplicates?sha256=bad",null,true).getResponse().getStatus()).isEqualTo(422);
        assertThat(call(creator,"GET","/studio/library/"+release.gameId(),null,true).getResponse().getStatus()).isEqualTo(200);
    }
}
