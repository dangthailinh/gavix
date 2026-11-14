package com.gavix.games;

import com.gavix.PostgresTestSupport;
import com.gavix.identity.domain.AccountPrincipal;
import com.gavix.shared.ApiException;
import java.io.ByteArrayInputStream;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpMethod;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import tools.jackson.databind.ObjectMapper;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@SpringBootTest(properties={"gavix.drive.enabled=true","gavix.drive.client-id=fixture","gavix.drive.client-secret=fixture",
        "gavix.drive.refresh-token=fixture","gavix.drive.folder-id=fixture_folder","gavix.drive.upload-key=AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=",
        "gavix.drive.scan-enabled=true","gavix.drive.jobs-enabled=false"})
@AutoConfigureMockMvc
@ActiveProfiles("test")
class GameReleaseIntegrationTests extends PostgresTestSupport {
    @Autowired JdbcTemplate db;
    @Autowired ReleaseService service;
    @Autowired ReleaseRepository repo;
    @Autowired DraftService drafts;
    @Autowired ReleaseJobs jobs;
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @MockitoBean GameStorage storage;
    @MockitoBean ArchiveScanner scanner;
    private AccountPrincipal owner;
    private AccountPrincipal reviewer;
    private static final String HASH="a".repeat(64);

    @BeforeEach void prepare() {
        db.execute("TRUNCATE users CASCADE");
        owner=actor("CREATOR",true); reviewer=actor("MODERATOR",true);
        when(storage.allocateId()).thenAnswer(call -> "file_"+UUID.randomUUID());
        when(storage.begin(anyString(),any(),anyLong())).thenReturn("https://www.googleapis.com/upload/drive/v3/files?upload_id=test-capability");
        when(storage.inspect(anyString())).thenReturn(new GameStorage.FileInfo(10,HASH,false));
        when(storage.open(anyString())).thenAnswer(call -> new ByteArrayInputStream(new byte[10]));
        when(storage.downloadPage(anyString())).thenReturn("https://drive.google.com/file/d/test_file/view");
        doAnswer(call -> { when(storage.inspect(call.getArgument(0,String.class))).thenReturn(new GameStorage.FileInfo(10,HASH,true)); return null; }).when(storage).publish(anyString());
    }
    private AccountPrincipal actor(String role, boolean verified) {
        UUID id=UUID.randomUUID();
        String handle="u"+id.toString().replace("-","").substring(0,18);
        db.update("INSERT INTO users(id,handle,display_name,preferred_locale,email_verified_at) VALUES (?,?,?,'vi',?)",id,handle,handle,verified?java.sql.Timestamp.from(Instant.now()):null);
        db.update("INSERT INTO user_roles(user_id,role) VALUES (?,'USER')",id);
        if (!role.equals("USER")) db.update("INSERT INTO user_roles(user_id,role) VALUES (?,?)",id,role);
        return new AccountPrincipal(id,0,role.equals("USER")?Set.of("USER"):Set.of("USER",role),Instant.now());
    }
    private GameDtos.Create body() { return new GameDtos.Create(UUID.randomUUID(),null,"A game","A valid game description","puzzle","WINDOWS",true,"1.0.0","game.zip",10,HASH); }
    private MvcResult call(AccountPrincipal actor,String method,String path,Object body,boolean token) throws Exception {
        var request=request(HttpMethod.valueOf(method),"/api/v1"+path).header("Origin","http://localhost:8080");
        if (actor!=null) request.with(authentication(UsernamePasswordAuthenticationToken.authenticated(actor,null,actor.roles().stream().map(role -> new SimpleGrantedAuthority("ROLE_"+role)).toList())));
        if (token) request.with(csrf().asHeader());
        if (body!=null) request.contentType("application/json").content(json.writeValueAsBytes(body));
        return mvc.perform(request).andReturn();
    }
    private UUID scanned() {
        UUID id=service.create(owner,body()).release().id(); service.complete(owner,id); jobs.runOne();
        assertThat(repo.get(id).view().state()).isEqualTo("AWAITING_REVIEW"); return id;
    }
    @Test void draftBuildKeepsMultipleCategoriesAndPublishedSnapshotIsIndependent() {
        var metadata=new DraftDtos.Metadata("My draft","A valid game description","adventure","WINDOWS",false,List.of("adventure","puzzle"));
        var draft=drafts.create(owner,new DraftDtos.Create(UUID.randomUUID(),metadata));
        var request=new GameDtos.Create(UUID.randomUUID(),draft.gameId(),draft.title(),draft.description(),draft.category(),
                draft.platform(),draft.aiAssisted(),"1.0.0","game.zip",10,HASH,draft.categories());
        var release=service.create(owner,request).release();
        assertThat(release.gameId()).isEqualTo(draft.gameId());
        assertThat(release.categories()).containsExactly("adventure","puzzle");
        assertThat(service.create(owner,request).release().id()).isEqualTo(release.id());
        var changed=new GameDtos.Create(request.clientRequestId(),request.gameId(),request.title(),request.description(),request.category(),
                request.platform(),request.aiAssisted(),request.versionLabel(),request.fileName(),request.bytes(),request.sha256(),List.of("adventure","action"));
        assertThatThrownBy(()->service.create(owner,changed)).isInstanceOfSatisfying(ApiException.class,ex->assertThat(ex.code()).isEqualTo("IDEMPOTENCY_CONFLICT"));
        service.complete(owner,release.id()); jobs.runOne(); service.review(reviewer,release.id(),true); jobs.runOne();
        assertThat(service.catalog(null,"puzzle",null,0).items()).extracting(GameDtos.Release::id).containsExactly(release.id());
        assertThat(service.catalog(null,"action",null,0).items()).isEmpty();
        drafts.update(owner,draft.id(),"\"0\"",new DraftDtos.Metadata("Changed draft","Changed draft description","action","WINDOWS",false,List.of("action")));
        assertThat(repo.current(draft.gameId()).view().title()).isEqualTo("My draft");
        assertThat(repo.current(draft.gameId()).view().categories()).containsExactly("adventure","puzzle");
    }
    @Test void legacyCategoryOnlyRequestsAndLegacyRowsRemainReadable() {
        var release=service.create(owner,body()).release();
        assertThat(release.categories()).containsExactly("puzzle");
        db.update("UPDATE game_releases SET categories=NULL WHERE id=?",release.id());
        assertThat(repo.get(release.id()).view().categories()).containsExactly("puzzle");
    }
    @Test void invalidCategorySelectionIsRejectedBeforeStorageAllocation() throws Exception {
        var b=body();
        for(var categories: List.of(List.<String>of(),List.of("puzzle","puzzle"),List.of("puzzle","unknown"),List.of("action","puzzle"))) {
            var invalid=new GameDtos.Create(b.clientRequestId(),null,b.title(),b.description(),b.category(),b.platform(),b.aiAssisted(),b.versionLabel(),b.fileName(),b.bytes(),b.sha256(),categories);
            assertThat(call(owner,"POST","/creator/game-builds",invalid,true).getResponse().getStatus()).isEqualTo(422);
        }
        verify(storage,never()).allocateId();
    }
    @Test void fullPrivateUploadScanReviewPublishDownloadAndWithdrawal() throws Exception {
        var request=body();
        var created=call(owner,"POST","/creator/game-builds",request,true).getResponse();
        assertThat(created.getStatus()).isEqualTo(201);
        assertThat(created.getHeader("Cache-Control")).contains("no-store");
        UUID id=UUID.fromString(json.readTree(created.getContentAsString()).path("release").path("id").asText());
        assertThat(repo.get(id).session()).doesNotContain("test-capability");
        assertThat(service.create(owner,request).release().id()).isEqualTo(id);
        assertThat(service.catalog(null,null,null,0).items()).isEmpty();
        service.complete(owner,id); service.complete(owner,id); jobs.runOne();
        verify(scanner).scan(any(),eq(10L),eq(HASH));
        verify(storage,never()).publish(anyString());
        assertThat(call(reviewer,"POST","/admin/game-builds/"+id+"/review",Map.of("approve",true),true).getResponse().getStatus()).isEqualTo(200);
        assertThat(service.catalog(null,null,null,0).items()).isEmpty();
        jobs.runOne();
        assertThat(repo.get(id).view().state()).isEqualTo("PUBLISHED");
        UUID game=repo.get(id).view().gameId();
        assertThat(call(null,"GET","/games/"+game+"/download",null,false).getResponse().getStatus()).isEqualTo(302);
        assertThat(service.catalog(null,null,"browser",0).items()).isEmpty();
        assertThat(service.catalog("A game","puzzle","ai",0).items()).hasSize(1);
        assertThat(call(owner,"DELETE","/creator/game-builds/"+id,null,true).getResponse().getStatus()).isEqualTo(204);
        assertThat(service.catalog(null,null,null,0).items()).isEmpty();
        assertThat(call(null,"GET","/games/"+game+"/download",null,false).getResponse().getStatus()).isEqualTo(404);
        jobs.runOne(); verify(storage).delete(repo.get(id).key());
        assertThat(repo.get(id).view().state()).isEqualTo("DELETE_PENDING");
        db.update("UPDATE game_releases SET retain_until=now()-interval '1 second',next_attempt_at=now() WHERE id=?",id);
        jobs.runOne(); assertThat(repo.get(id).view().state()).isEqualTo("DELETED");
    }
    @Test void csrfRoleOwnershipAndUnknownFieldsAreEnforced() throws Exception {
        var user=actor("USER",true);
        assertThat(call(null,"POST","/creator/game-builds",body(),true).getResponse().getStatus()).isEqualTo(401);
        assertThat(call(owner,"POST","/creator/game-builds",body(),false).getResponse().getStatus()).isEqualTo(403);
        assertThat(call(user,"POST","/creator/game-builds",body(),true).getResponse().getStatus()).isEqualTo(403);
        assertThat(call(actor("CREATOR",false),"POST","/creator/game-builds",body(),true).getResponse().getStatus()).isEqualTo(403);
        UUID id=service.create(owner,body()).release().id();
        for(String suffix:List.of("/upload-session","/complete")) assertThat(call(actor("CREATOR",true),suffix.equals("/complete")?"POST":"GET","/creator/game-builds/"+id+suffix,null,true).getResponse().getStatus()).isEqualTo(404);
        assertThat(call(user,"DELETE","/creator/game-builds/"+id,null,true).getResponse().getStatus()).isEqualTo(404);
        assertThat(call(owner,"GET","/admin/game-builds",null,false).getResponse().getStatus()).isEqualTo(403);
        var malicious=json.valueToTree(body()); malicious.asObject().put("ownerId",reviewer.id().toString());
        assertThat(call(owner,"POST","/creator/game-builds",malicious,true).getResponse().getStatus()).isEqualTo(400);
    }
    @Test void unscannedSelfReviewedAndChangedFilesCannotBePublished() throws Exception {
        UUID id=service.create(owner,body()).release().id();
        assertThatThrownBy(() -> service.review(reviewer,id,true)).hasMessage("RELEASE_NOT_REVIEWABLE");
        when(storage.inspect(anyString())).thenReturn(new GameStorage.FileInfo(11,HASH,false));
        assertThatThrownBy(() -> service.complete(owner,id)).hasMessage("FILE_HASH_OR_ACCESS_MISMATCH");
        when(storage.inspect(anyString())).thenReturn(new GameStorage.FileInfo(10,HASH,false));
        service.complete(owner,id); jobs.runOne();
        assertThatThrownBy(() -> service.review(owner,id,true)).hasMessage("SELF_REVIEW_DENIED");
        service.review(reviewer,id,true);
        when(storage.inspect(anyString())).thenReturn(new GameStorage.FileInfo(10,"b".repeat(64),false));
        jobs.runOne(); assertThat(repo.get(id).view().state()).isEqualTo("DELETE_PENDING");
        verify(storage,never()).publish(anyString());
    }
    @Test void malwareIsRemovedAndScannerOutageNeverMeansClean() {
        UUID id=service.create(owner,body()).release().id(); service.complete(owner,id);
        doThrow(new ApiException(503,"SCANNER_UNAVAILABLE")).when(scanner).scan(any(),anyLong(),anyString());
        jobs.runOne(); assertThat(repo.get(id).view().state()).isEqualTo("SCANNING");
        assertThatThrownBy(() -> service.review(reviewer,id,true)).hasMessage("RELEASE_NOT_REVIEWABLE");
        doThrow(new ApiException(422,"FILE_REJECTED_BY_SCANNER")).when(scanner).scan(any(),anyLong(),anyString());
        db.update("UPDATE game_releases SET next_attempt_at=now() WHERE id=?",id);
        jobs.runOne(); assertThat(repo.get(id).view().state()).isEqualTo("DELETE_PENDING");
    }
    @Test void expiredUploadsAreHiddenAndRetainedForLateArrivalCleanup() {
        UUID id=service.create(owner,body()).release().id();
        db.update("UPDATE game_releases SET expires_at=now()-interval '1 second' WHERE id=?",id);
        assertThatThrownBy(() -> service.ticket(owner,id)).hasMessage("UPLOAD_NOT_RESUMABLE");
        jobs.runOne(); assertThat(repo.get(id).view().state()).isEqualTo("DELETE_PENDING");
        verify(storage).delete(repo.get(id).key());
        db.update("UPDATE game_releases SET next_attempt_at=now() WHERE id=?",id);
        jobs.runOne(); verify(storage,times(2)).delete(repo.get(id).key());
    }
    @Test void concurrentReservationsCannotExceedPendingQuota() throws Exception {
        try(var executor=Executors.newFixedThreadPool(4)) {
            var tasks=new ArrayList<Callable<Boolean>>();
            for(int i=0;i<4;i++) tasks.add(() -> { try { service.create(owner,body()); return true; } catch(ApiException ex) { assertThat(ex.code()).isEqualTo("STORAGE_QUOTA_EXCEEDED"); return false; } });
            int accepted=0;
            for(var result:executor.invokeAll(tasks)) if(result.get()) accepted++;
            assertThat(accepted).isEqualTo(2);
        }
    }
    @Test void idempotencyKeyCannotChangeMetadataAndVersionCannotTargetAnotherOwner() {
        var first=body(); var original=service.create(owner,first).release();
        var changed=new GameDtos.Create(first.clientRequestId(),null,first.title(),"Different description",first.category(),first.platform(),first.aiAssisted(),first.versionLabel(),first.fileName(),first.bytes(),first.sha256());
        assertThatThrownBy(() -> service.create(owner,changed)).hasMessage("IDEMPOTENCY_CONFLICT");
        var other=actor("CREATOR",true);
        var next=new GameDtos.Create(UUID.randomUUID(),original.gameId(),first.title(),first.description(),first.category(),first.platform(),false,"2.0.0",first.fileName(),first.bytes(),first.sha256());
        assertThatThrownBy(() -> service.create(other,next)).hasMessage("GAME_NOT_FOUND");
    }
    @Test void canceledBytesStayReservedUntilLateUploadWindowCloses() {
        var ids=new ArrayList<UUID>();
        for(int i=0;i<10;i++) {
            var base=body();
            var large=new GameDtos.Create(base.clientRequestId(),null,base.title(),base.description(),base.category(),base.platform(),false,base.versionLabel(),base.fileName(),DriveProperties.MAX_FILE,HASH);
            UUID id=service.create(owner,large).release().id(); ids.add(id); repo.queue(id);
        }
        var base=body();
        var extra=new GameDtos.Create(base.clientRequestId(),null,base.title(),base.description(),base.category(),base.platform(),false,base.versionLabel(),base.fileName(),DriveProperties.MAX_FILE,HASH);
        assertThatThrownBy(() -> service.create(owner,extra)).hasMessage("STORAGE_QUOTA_EXCEEDED");
        for(UUID id:ids) service.remove(owner,id,false);
        assertThatThrownBy(() -> service.create(owner,extra)).hasMessage("STORAGE_QUOTA_EXCEEDED");
        db.update("UPDATE game_releases SET retain_until=now()-interval '1 second',next_attempt_at=now()");
        for(int i=0;i<10;i++) jobs.runOne();
        assertThat(service.create(owner,extra).release().state()).isEqualTo("UPLOADING");
    }
    @Test void publicationThenTamperingIsHiddenAndSuspensionQueuesDeletion() {
        UUID id=scanned(); service.review(reviewer,id,true); jobs.runOne();
        var row=repo.get(id);
        when(storage.inspect(row.key())).thenReturn(new GameStorage.FileInfo(10,"b".repeat(64),true));
        assertThatThrownBy(() -> service.download(row.view().gameId())).hasMessage("FILE_HASH_OR_ACCESS_MISMATCH");
        assertThat(repo.get(id).view().state()).isEqualTo("DELETE_PENDING");
        assertThat(service.catalog(null,null,null,0).items()).isEmpty();
        db.update("UPDATE game_releases SET state='PUBLISHED',next_attempt_at=now() WHERE id=?",id);
        db.update("UPDATE users SET status='SUSPENDED' WHERE id=?",owner.id());
        jobs.runOne(); verify(storage).delete(row.key());
        assertThat(repo.get(id).view().reason()).isEqualTo("OWNER_UNAVAILABLE");
    }
    @Test void interruptedPublicationIsRetriedWithoutLosingTheApproval() {
        UUID id=scanned(); service.review(reviewer,id,true);
        doThrow(new ApiException(503,"DRIVE_UNAVAILABLE")).doNothing().when(storage).publish(anyString());
        jobs.runOne(); assertThat(repo.get(id).view().state()).isEqualTo("PUBLISHING");
        db.update("UPDATE game_releases SET next_attempt_at=now() WHERE id=?",id);
        when(storage.inspect(anyString())).thenReturn(new GameStorage.FileInfo(10,HASH,true));
        jobs.runOne(); assertThat(repo.get(id).view().state()).isEqualTo("PUBLISHED");
    }
    @Test void cancellationDuringPublicationCannotResurrectTheCatalogEntry() throws Exception {
        UUID id=scanned(); service.review(reviewer,id,true);
        var started=new CountDownLatch(1); var finish=new CountDownLatch(1);
        doAnswer(invocation -> { started.countDown(); if(!finish.await(5,TimeUnit.SECONDS)) throw new AssertionError("timeout"); return null; }).when(storage).publish(anyString());
        try(var executor=Executors.newSingleThreadExecutor()) {
            var job=executor.submit(jobs::runOne);
            assertThat(started.await(5,TimeUnit.SECONDS)).isTrue();
            service.remove(owner,id,false); finish.countDown(); job.get(5,TimeUnit.SECONDS);
        }
        assertThat(repo.get(id).view().state()).isEqualTo("DELETE_PENDING");
        assertThat(service.catalog(null,null,null,0).items()).isEmpty();
        jobs.runOne(); verify(storage).delete(repo.get(id).key());
    }
}
