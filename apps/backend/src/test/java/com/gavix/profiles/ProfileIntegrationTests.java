package com.gavix.profiles;

import com.gavix.PostgresTestSupport;
import com.gavix.identity.domain.AccountPrincipal;
import com.gavix.shared.ApiException;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.*;
import javax.imageio.ImageIO;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpMethod;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.*;
import tools.jackson.databind.*;
import static org.assertj.core.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ProfileIntegrationTests extends PostgresTestSupport {
    @Autowired JdbcTemplate db;
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired ProfileSocialService social;
    AccountPrincipal owner,friend,stranger,moderator,unverified;
    @BeforeEach void setup() {
        db.execute("TRUNCATE users CASCADE");
        owner=actor("USER",true);friend=actor("USER",true);stranger=actor("USER",true);moderator=actor("MODERATOR",true);unverified=actor("USER",false);
    }
    AccountPrincipal actor(String role,boolean verified) {
        UUID id=UUID.randomUUID();String handle="u"+id.toString().replace("-","").substring(0,18);
        db.update("INSERT INTO users(id,handle,display_name,bio,preferred_locale,email_verified_at) VALUES (?,?,?,'Personal bio','vi',?)",id,handle,handle,verified?java.sql.Timestamp.from(Instant.now()):null);
        Set<String> roles=role.equals("USER")?Set.of("USER"):Set.of("USER",role);
        roles.forEach(r->db.update("INSERT INTO user_roles(user_id,role) VALUES (?,?)",id,r));
        return new AccountPrincipal(id,0,roles,Instant.now());
    }
    org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder requestFor(AccountPrincipal actor,String method,String path) {
        var request=request(HttpMethod.valueOf(method),"/api/v1"+path).header("Origin","http://localhost:8080");
        if(actor!=null) request.with(authentication(UsernamePasswordAuthenticationToken.authenticated(actor,null,actor.roles().stream().map(r->new SimpleGrantedAuthority("ROLE_"+r)).toList())));
        return request;
    }
    MvcResult call(AccountPrincipal actor,String method,String path,Object body,String match) throws Exception {
        var request=requestFor(actor,method,path).with(csrf().asHeader());
        if(body!=null)request.contentType("application/json").content(json.writeValueAsBytes(body));
        if(match!=null)request.header("If-Match",match);
        return mvc.perform(request).andReturn();
    }
    JsonNode data(MvcResult result,int status) throws Exception {
        assertThat(result.getResponse().getStatus()).as(result.getResponse().getContentAsString()).isEqualTo(status);
        return json.readTree(result.getResponse().getContentAsString());
    }
    JsonNode get(AccountPrincipal actor,String path) throws Exception {return data(call(actor,"GET",path,null,null),200);}
    int status(AccountPrincipal actor,String method,String path,Object body) throws Exception {return call(actor,method,path,body,null).getResponse().getStatus();}
    JsonNode settings(AccountPrincipal actor,Map<String,?> values) throws Exception {
        var current=call(actor,"GET","/me/profile-settings",null,null);
        return data(call(actor,"PATCH","/me/profile-settings",values,current.getResponse().getHeader("ETag")),200);
    }
    UUID invite(AccountPrincipal from,AccountPrincipal to) throws Exception {
        return UUID.fromString(data(call(from,"POST","/me/friend-requests",Map.of("targetUserId",to.id()),null),200).get("id").asText());
    }
    void friends(AccountPrincipal a,AccountPrincipal b) throws Exception {
        assertThat(status(b,"POST","/me/friend-requests/"+invite(a,b)+"/accept",null)).isEqualTo(204);
    }
    UUID game(AccountPrincipal creator,String state) {
        UUID id=UUID.randomUUID(),release=UUID.randomUUID();
        db.update("INSERT INTO games(id,owner_id) VALUES (?,?)",id,creator.id());
        db.update("""
            INSERT INTO game_releases(id,game_id,owner_id,client_request_id,title,description,category,platform,ai_assisted,
              version_label,file_name,file_bytes,sha256,storage_key,state) VALUES (?,?,?,?,'Fixture game','Description','puzzle','WINDOWS',false,'1','game.zip',10,?,?,?)
            """,release,id,creator.id(),UUID.randomUUID(),"a".repeat(64),"fixture_"+release,state);
        if(state.equals("PUBLISHED")) db.update("UPDATE games SET current_release_id=? WHERE id=?",release,id);
        return id;
    }
    @Test void viewerActionsReflectRelationshipsWithoutExposingPrivateSections() throws Exception {
        String path="/profiles/"+owner.id();
        assertThat(get(null,path).get("viewer").get("canInteract").asBoolean()).isFalse();
        assertThat(get(owner,path).get("viewer").get("canEdit").asBoolean()).isTrue();
        assertThat(get(unverified,path).get("viewer").get("canInteract").asBoolean()).isFalse();
        UUID request=invite(friend,owner);
        var incoming=get(owner,"/profiles/"+friend.id()).get("viewer");
        assertThat(incoming.get("relationship").asText()).isEqualTo("INCOMING");
        assertThat(incoming.get("friendRequestId").asText()).isEqualTo(request.toString());
        assertThat(get(friend,path).get("viewer").get("relationship").asText()).isEqualTo("OUTGOING");
        status(owner,"POST","/me/friend-requests/"+request+"/accept",null);
        assertThat(get(friend,path).get("viewer").get("canComment").asBoolean()).isTrue();
        status(friend,"PUT","/me/blocks/"+owner.id(),null);
        var blocked=get(friend,path);
        assertThat(blocked.get("viewer").get("blockedByMe").asBoolean()).isTrue();
        assertThat(blocked.get("viewer").get("canInteract").asBoolean()).isFalse();
        assertThat(blocked.get("viewer").get("relationship").asText()).isEqualTo("NONE");
        assertThat(blocked.get("sections").get("friends").get("count").isNull()).isTrue();
    }
    @Test void publicProfileUsesSafeDefaultsForNewAndExistingUsers() throws Exception {
        var result=get(null,"/profiles/"+owner.id());
        assertThat(result.get("bio").asText()).isEqualTo("Personal bio");
        assertThat(result.get("sections").get("library").get("count").isNull()).isTrue();
        assertThat(result.get("capabilities").get("progression").asBoolean()).isTrue();
        assertThat(result.get("progression").isNull()).isTrue();
        for(String field:List.of("email","roles","emailVerified","status","connections","version")) assertThat(result.has(field)).isFalse();
        assertThat(get(null,"/profiles/by-handle/"+result.get("handle").asText()).get("id")).isEqualTo(result.get("id"));
        assertThat(status(null,"GET","/profiles/"+owner.id()+"/library",null)).isEqualTo(403);
        assertThat(get(owner,"/profiles/"+owner.id()+"/library").get("items").isEmpty()).isTrue();
        assertThat(status(null,"GET","/profiles/"+UUID.randomUUID(),null)).isEqualTo(404);
    }
    @Test void settingsArePartialVersionedAndCannotMassAssignOrNullOutPolicy() throws Exception {
        var edited=settings(owner,Map.of("libraryVisibility","PUBLIC"));
        assertThat(edited.get("version").asLong()).isEqualTo(1);
        assertThat(edited.get("friendsVisibility").asText()).isEqualTo("PRIVATE");
        assertThat(status(owner,"PATCH","/me/profile-settings",Map.of("profileVisibility","PRIVATE"))).isEqualTo(428);
        assertThat(call(owner,"PATCH","/me/profile-settings",Map.of("profileVisibility","PRIVATE"),"\"0\"").getResponse().getStatus()).isEqualTo(412);
        assertThat(call(owner,"PATCH","/me/profile-settings",Map.of("userId",friend.id()),"\"1\"").getResponse().getStatus()).isEqualTo(400);
        assertThat(call(owner,"PATCH","/me/profile-settings",Collections.singletonMap("profileVisibility",null),"\"1\"").getResponse().getStatus()).isEqualTo(400);
        var me=get(owner,"/me");
        var edit=Map.of("handle",me.get("handle").asText(),"displayName","Changed","bio","secret","locale","vi");
        assertThat(call(owner,"PATCH","/me",edit,"\"0\"").getResponse().getStatus()).isEqualTo(412);
        assertThat(call(owner,"PATCH","/me",edit,"\"1\"").getResponse().getStatus()).isEqualTo(200);
    }
    @Test void outerPrivacyAndFriendshipGateAllSectionsAndCreatorBio() throws Exception {
        UUID game=game(owner,"PUBLISHED");friends(owner,friend);
        settings(owner,Map.of("profileVisibility","FRIENDS_ONLY","libraryVisibility","PUBLIC"));
        assertThat(get(null,"/profiles/"+owner.id()).get("bio").isNull()).isTrue();
        assertThat(status(stranger,"GET","/profiles/"+owner.id()+"/games",null)).isEqualTo(403);
        assertThat(get(friend,"/profiles/"+owner.id()).get("bio").asText()).isEqualTo("Personal bio");
        assertThat(get(null,"/creators/"+owner.id()).get("bio").asText()).isEmpty();
        assertThat(get(friend,"/games/"+game).get("creator").get("bio").asText()).isEqualTo("Personal bio");
        assertThat(status(owner,"PUT","/me/blocks/"+friend.id(),null)).isEqualTo(204);
        assertThat(get(friend,"/profiles/"+owner.id()).get("bio").isNull()).isTrue();
        assertThat(get(friend,"/me/friends").get("items").isEmpty()).isTrue();
        assertThat(status(owner,"DELETE","/me/blocks/"+friend.id(),null)).isEqualTo(204);
        assertThat(get(friend,"/me/friends").get("items").isEmpty()).isTrue();
    }
    @Test void requestsAreOwnedIdempotentAndNeverAutoAcceptReverseInvites() throws Exception {
        UUID id=invite(owner,friend);
        assertThat(invite(owner,friend)).isEqualTo(id);
        assertThat(get(friend,"/me/profile-notifications").get("unreadCount").asLong()).isEqualTo(1);
        assertThat(status(friend,"POST","/me/friend-requests",Map.of("targetUserId",owner.id()))).isEqualTo(409);
        assertThat(status(owner,"POST","/me/friend-requests/"+id+"/accept",null)).isEqualTo(404);
        assertThat(status(stranger,"DELETE","/me/friend-requests/"+id,null)).isEqualTo(404);
        assertThat(status(friend,"POST","/me/friend-requests/"+id+"/accept",null)).isEqualTo(204);
        assertThat(status(friend,"POST","/me/friend-requests/"+id+"/accept",null)).isEqualTo(204);
        assertThat(get(owner,"/me/friends").get("items").size()).isEqualTo(1);
        assertThat(get(owner,"/me/profile-notifications").get("unreadCount").asLong()).isEqualTo(1);
        assertThat(status(owner,"DELETE","/me/friends/"+friend.id(),null)).isEqualTo(204);
        assertThat(status(friend,"POST","/me/friend-requests/"+id+"/accept",null)).isEqualTo(204);
        assertThat(get(owner,"/me/friends").get("items").isEmpty()).isTrue();
    }
    @Test void blockCancelsPendingRequestsFollowsAndBothDirectionsOfInteraction() throws Exception {
        UUID game=game(owner,"PUBLISHED"),request=invite(owner,friend);
        assertThat(status(friend,"PUT","/me/following/"+owner.id(),null)).isEqualTo(204);
        assertThat(status(owner,"PUT","/me/blocks/"+friend.id(),null)).isEqualTo(204);
        assertThat(get(friend,"/me/friend-requests").get("items").isEmpty()).isTrue();
        assertThat(get(friend,"/me/following").get("items").isEmpty()).isTrue();
        assertThat(get(friend,"/me/profile-notifications").get("unreadCount").asLong()).isZero();
        assertThat(status(friend,"POST","/me/friend-requests/"+request+"/accept",null)).isEqualTo(409);
        assertThat(status(friend,"PUT","/me/following/"+owner.id(),null)).isEqualTo(403);
        assertThat(status(friend,"POST","/games/"+game+"/comments",Map.of("body","blocked"))).isEqualTo(403);
        assertThat(status(owner,"POST","/me/friend-requests",Map.of("targetUserId",friend.id()))).isEqualTo(403);
    }
    @Test void commentsEnforceAudienceAndAuthorOrOwnerRemoval() throws Exception {
        assertThat(status(stranger,"POST","/profiles/"+owner.id()+"/comments",Map.of("body","no"))).isEqualTo(403);
        friends(owner,friend);
        var comment=data(call(friend,"POST","/profiles/"+owner.id()+"/comments",Map.of("body","Hello <script>plain text</script>"),null),201);
        String id=comment.get("id").asText();
        assertThat(get(owner,"/profiles/"+owner.id()+"/comments").get("items").size()).isEqualTo(1);
        assertThat(status(stranger,"DELETE","/profile-comments/"+id,null)).isEqualTo(404);
        assertThat(status(owner,"DELETE","/profile-comments/"+id,null)).isEqualTo(204);
        assertThat(get(owner,"/profiles/"+owner.id()+"/comments").get("items").isEmpty()).isTrue();
        assertThat(get(owner,"/me/profile-notifications").get("items").toString()).doesNotContain(id);
        settings(owner,Map.of("commentsVisibility","PUBLIC","commentPermission","VERIFIED_USERS"));
        assertThat(status(unverified,"POST","/profiles/"+owner.id()+"/comments",Map.of("body","no"))).isEqualTo(403);
        assertThat(status(stranger,"POST","/profiles/"+owner.id()+"/comments",Map.of("body","allowed"))).isEqualTo(201);
        settings(owner,Map.of("commentPermission","DISABLED"));
        assertThat(status(friend,"POST","/profiles/"+owner.id()+"/comments",Map.of("body","no"))).isEqualTo(403);
    }
    @Test void moderationIsStickyAcrossProfileMediaAndLegacyProjectionsAndAudited() throws Exception {
        UUID game=game(owner,"PUBLISHED");
        assertThat(status(stranger,"POST","/profile-reports",Map.of("kind","PROFILE","targetId",owner.id(),"reason","Review this profile"))).isEqualTo(204);
        assertThat(status(stranger,"GET","/admin/profile-reports",null)).isEqualTo(403);
        String report=get(moderator,"/admin/profile-reports").get("items").get(0).get("id").asText();
        assertThat(status(moderator,"POST","/admin/profile-reports/"+report+"/resolve",Map.of("action","HIDE","reason","Policy violation"))).isEqualTo(204);
        assertThat(status(null,"GET","/profiles/"+owner.id(),null)).isEqualTo(404);
        assertThat(get(owner,"/me/profile-settings").get("moderated").asBoolean()).isTrue();
        assertThat(get(null,"/games/"+game).get("creator").get("displayName").asText()).isEqualTo("GAVIX user");
        assertThat(call(owner,"PATCH","/me/profile-settings",Map.of("profileVisibility","PUBLIC"),"\"1\"").getResponse().getStatus()).isEqualTo(403);
        var me=get(owner,"/me");
        assertThat(call(owner,"PATCH","/me",Map.of("handle",me.get("handle").asText(),"displayName","evade","locale","vi"),"\"1\"").getResponse().getStatus()).isEqualTo(403);
        assertThat(status(owner,"POST","/admin/profiles/"+owner.id()+"/restore",Map.of("reason","evade"))).isEqualTo(403);
        assertThat(status(moderator,"POST","/admin/profiles/"+owner.id()+"/restore",Map.of("reason","Reviewed appeal"))).isEqualTo(204);
        assertThat(status(null,"GET","/profiles/"+owner.id(),null)).isEqualTo(200);
        assertThat(db.queryForObject("SELECT count(*) FROM profile_moderation_audit",Long.class)).isEqualTo(2);
    }
    @Test void notificationsAreOwnedAndReadThroughDoesNotAffectOtherUsers() throws Exception {
        invite(owner,friend);invite(stranger,friend);invite(owner,stranger);
        var first=get(friend,"/me/profile-notifications?limit=1");
        assertThat(first.get("items").size()).isEqualTo(1);
        assertThat(first.get("unreadCount").asLong()).isEqualTo(2);
        var second=get(friend,"/me/profile-notifications?limit=1&cursor="+first.get("nextCursor").asText());
        assertThat(second.get("items").size()).isEqualTo(1);
        assertThat(status(friend,"POST","/me/profile-notifications/read",Map.of("throughId",first.get("items").get(0).get("id").asText()))).isEqualTo(204);
        assertThat(get(friend,"/me/profile-notifications").get("unreadCount").asLong()).isZero();
        assertThat(get(stranger,"/me/profile-notifications").get("unreadCount").asLong()).isEqualTo(1);
    }
    @Test void moderatorsCanInspectReportedPrivateImagesWithoutOpeningPublicAccess() throws Exception {
        var upload=mvc.perform(requestFor(owner,"PUT","/me/profile-media/banner").with(csrf().asHeader()).header("If-Match","\"0\"").contentType("image/png").content(image())).andReturn();
        String publicUrl=data(upload,200).get("bannerUrl").asText();
        settings(owner,Map.of("profileVisibility","PRIVATE"));
        assertThat(status(stranger,"POST","/profile-reports",Map.of("kind","PROFILE","targetId",owner.id(),"reason","Image report"))).isEqualTo(204);
        var report=get(moderator,"/admin/profile-reports").get("items").get(0);
        String adminUrl=report.get("bannerUrl").asText().substring("/api/v1".length());
        assertThat(status(stranger,"GET",adminUrl,null)).isEqualTo(403);
        assertThat(status(moderator,"GET",adminUrl,null)).isEqualTo(200);
        assertThat(mvc.perform(request(HttpMethod.GET,publicUrl)).andReturn().getResponse().getStatus()).isEqualTo(404);
        assertThat(status(moderator,"POST","/admin/profile-reports/"+report.get("id").asText()+"/resolve",Map.of("action","DISMISS","reason","No violation"))).isEqualTo(204);
        assertThat(get(moderator,"/admin/profile-reports").get("items").isEmpty()).isTrue();
    }
    @Test void profileCommentReportsHideOnlyTheirTargetAndSuppressNotifications() throws Exception {
        settings(owner,Map.of("commentsVisibility","PUBLIC","commentPermission","VERIFIED_USERS"));
        String comment=data(call(friend,"POST","/profiles/"+owner.id()+"/comments",Map.of("body","Reported content"),null),201).get("id").asText();
        assertThat(status(stranger,"POST","/profile-reports",Map.of("kind","PROFILE_COMMENT","targetId",comment,"reason","Comment report"))).isEqualTo(204);
        String report=get(moderator,"/admin/profile-reports").get("items").get(0).get("id").asText();
        assertThat(status(moderator,"POST","/admin/profile-reports/"+report+"/resolve",Map.of("action","HIDE","reason","Violation"))).isEqualTo(204);
        assertThat(get(null,"/profiles/"+owner.id()+"/comments").get("items").isEmpty()).isTrue();
        assertThat(get(owner,"/me/profile-notifications").get("unreadCount").asLong()).isZero();
        assertThat(status(null,"GET","/profiles/"+owner.id(),null)).isEqualTo(200);
    }
    @Test void collectionsFilterUnpublishedContentAndActivityUsesSectionPrivacy() throws Exception {
        UUID published=game(friend,"PUBLISHED"),draft=game(friend,"UPLOADING");
        db.update("INSERT INTO game_library(user_id,game_id,title,platform) VALUES (?,?,'Saved','WINDOWS'),(?,?,'Private','WINDOWS')",owner.id(),published,owner.id(),draft);
        settings(owner,Map.of("activityVisibility","PUBLIC","featuredGameIds",List.of(published)));
        assertThat(get(null,"/profiles/"+owner.id()+"/activity").get("items").isEmpty()).isTrue();
        settings(owner,Map.of("libraryVisibility","PUBLIC"));
        assertThat(get(null,"/profiles/"+owner.id()+"/library").get("items").size()).isEqualTo(1);
        assertThat(get(null,"/profiles/"+owner.id()+"/activity").get("items").size()).isEqualTo(1);
        assertThat(get(null,"/profiles/"+owner.id()).get("featuredGames").size()).isEqualTo(1);
        assertThat(call(owner,"PATCH","/me/profile-settings",Map.of("featuredGameIds",List.of(draft)),"\"2\"").getResponse().getStatus()).isEqualTo(422);
        db.update("UPDATE game_releases SET state='DELETED' WHERE game_id=?",published);
        assertThat(get(null,"/profiles/"+owner.id()).get("featuredGames").isEmpty()).isTrue();
        assertThat(get(null,"/profiles/"+owner.id()+"/library").get("items").isEmpty()).isTrue();
    }
    @Test void moderatorCanDismissOrphanedCommentReportAndExpiredPrincipalCannotMutate() throws Exception {
        UUID missing=UUID.randomUUID(),report=UUID.randomUUID();
        db.update("INSERT INTO profile_reports(id,reporter_id,kind,target_id,reason) VALUES (?,?,'PROFILE_COMMENT',?,'Original target deleted')",report,stranger.id(),missing);
        assertThat(status(moderator,"POST","/admin/profile-reports/"+report+"/resolve",Map.of("action","DISMISS","reason","Target no longer exists"))).isEqualTo(204);
        assertThat(get(moderator,"/admin/profile-reports").get("items").isEmpty()).isTrue();
        db.update("UPDATE users SET auth_version=auth_version+1 WHERE id=?",owner.id());
        assertThat(status(owner,"PUT","/me/blocks/"+stranger.id(),null)).isEqualTo(401);
        assertThat(db.queryForObject("SELECT count(*) FROM profile_blocks WHERE blocker_id=?",Long.class,owner.id())).isZero();
        var expired=new AccountPrincipal(friend.id(),0,friend.roles(),Instant.now().minus(java.time.Duration.ofDays(8)));
        assertThat(status(expired,"POST","/me/friend-requests",Map.of("targetUserId",stranger.id()))).isEqualTo(401);
    }
    @Test void cursorPaginationDoesNotSkipTiedRowsAndValidatesInputs() throws Exception {
        settings(owner,Map.of("commentsVisibility","PUBLIC","commentPermission","VERIFIED_USERS"));
        for(int i=0;i<3;i++)db.update("INSERT INTO profile_comments(id,profile_id,author_id,body,created_at) VALUES (?,?,?,'Comment','2026-01-01T00:00:00Z')",UUID.randomUUID(),owner.id(),friend.id());
        var one=get(null,"/profiles/"+owner.id()+"/comments?limit=2");
        var two=get(null,"/profiles/"+owner.id()+"/comments?limit=2&cursor="+one.get("nextCursor").asText());
        assertThat(one.get("items").size()).isEqualTo(2);assertThat(two.get("items").size()).isEqualTo(1);
        assertThat(one.get("items").toString()).doesNotContain(two.get("items").get(0).get("id").asText());
        assertThat(status(null,"GET","/profiles/"+owner.id()+"/comments?cursor=invalid",null)).isEqualTo(422);
        assertThat(status(null,"GET","/profiles/"+owner.id()+"/comments?limit=51",null)).isEqualTo(422);
    }
    @Test void imagesAreBoundedVersionedAndRevokedAndBannerHonorsPrivacy() throws Exception {
        byte[] bytes=image();
        var response=mvc.perform(requestFor(owner,"PUT","/me/profile-media/avatar").with(csrf().asHeader()).header("If-Match","\"0\"").contentType("image/png").content(bytes)).andReturn();
        String old=data(response,200).get("avatarUrl").asText();
        assertThat(mvc.perform(request(HttpMethod.GET,old)).andReturn().getResponse().getStatus()).isEqualTo(200);
        var updated=mvc.perform(requestFor(owner,"PUT","/me/profile-media/avatar").with(csrf().asHeader()).header("If-Match","\"1\"").contentType("image/png").content(bytes)).andReturn();
        String current=data(updated,200).get("avatarUrl").asText();assertThat(current).isNotEqualTo(old);
        assertThat(mvc.perform(request(HttpMethod.GET,old)).andReturn().getResponse().getStatus()).isEqualTo(404);
        var banner=mvc.perform(requestFor(owner,"PUT","/me/profile-media/banner").with(csrf().asHeader()).header("If-Match","\"2\"").contentType("image/png").content(bytes)).andReturn();
        String bannerUrl=data(banner,200).get("bannerUrl").asText();
        settings(owner,Map.of("profileVisibility","PRIVATE"));
        assertThat(mvc.perform(request(HttpMethod.GET,bannerUrl)).andReturn().getResponse().getStatus()).isEqualTo(404);
        assertThat(mvc.perform(request(HttpMethod.GET,current)).andReturn().getResponse().getStatus()).isEqualTo(200);
        assertThat(mvc.perform(requestFor(owner,"PUT","/me/profile-media/avatar").with(csrf().asHeader()).header("If-Match","\"4\"").contentType("image/png").content("<svg/>".getBytes())).andReturn().getResponse().getStatus()).isEqualTo(422);
        assertThat(mvc.perform(requestFor(owner,"PUT","/me/profile-media/avatar").with(csrf().asHeader()).header("If-Match","\"4\"").contentType("image/png").content(new byte[2*1024*1024+1])).andReturn().getResponse().getStatus()).isEqualTo(422);
        assertThat(db.queryForObject("SELECT count(*) FROM profile_media WHERE user_id=?",Integer.class,owner.id())).isEqualTo(2);
    }
    static byte[] image() throws Exception {
        var bytes=new ByteArrayOutputStream();ImageIO.write(new BufferedImage(3,3,BufferedImage.TYPE_INT_RGB),"png",bytes);return bytes.toByteArray();
    }
    @Test void csrfOriginSuspensionAndUnverifiedWritesAreEnforced() throws Exception {
        assertThat(mvc.perform(requestFor(owner,"POST","/me/friend-requests").contentType("application/json").content(json.writeValueAsBytes(Map.of("targetUserId",friend.id())))).andReturn().getResponse().getStatus()).isEqualTo(403);
        assertThat(mvc.perform(requestFor(owner,"PUT","/me/blocks/"+friend.id()).with(csrf().asHeader()).header("Origin","https://invalid.test")).andReturn().getResponse().getStatus()).isEqualTo(403);
        assertThat(status(unverified,"POST","/me/friend-requests",Map.of("targetUserId",owner.id()))).isEqualTo(403);
        assertThat(status(unverified,"PUT","/me/blocks/"+owner.id(),null)).isEqualTo(204);
        db.update("UPDATE users SET status='SUSPENDED' WHERE id=?",owner.id());
        assertThat(status(owner,"GET","/me/profile-settings",null)).isEqualTo(401);
        assertThat(status(null,"GET","/profiles/"+owner.id(),null)).isEqualTo(404);
        assertThat(status(null,"GET","/me/profile-settings",null)).isEqualTo(401);
    }
    @Test void concurrentCrossInvitesHaveOnePendingPairAndAcceptBlockRaceCannotRestoreFriendship() throws Exception {
        try(var pool=Executors.newFixedThreadPool(2)) {
            var start=new CountDownLatch(1);
            var a=pool.submit(()->attempt(()->{start.await();social.invite(owner,friend.id());}));
            var b=pool.submit(()->attempt(()->{start.await();social.invite(friend,owner.id());}));
            start.countDown();assertThat(List.of(a.get(),b.get())).containsExactlyInAnyOrder(200,409);
            assertThat(db.queryForObject("SELECT count(*) FROM profile_friend_requests WHERE state='PENDING'",Long.class)).isEqualTo(1);
            var row=db.queryForMap("SELECT id,recipient_id FROM profile_friend_requests WHERE state='PENDING'");
            AccountPrincipal recipient=row.get("recipient_id").equals(owner.id())?owner:friend;
            var race=new CountDownLatch(1);
            var accept=pool.submit(()->attempt(()->{race.await();social.resolve(recipient,(UUID)row.get("id"),"ACCEPTED");}));
            var block=pool.submit(()->attempt(()->{race.await();social.block(owner.id(),friend.id());}));
            race.countDown();assertThat(accept.get()).isIn(200,409);assertThat(block.get()).isEqualTo(200);
            assertThat(db.queryForObject("SELECT count(*) FROM profile_friendships",Long.class)).isZero();
            assertThat(db.queryForObject("SELECT count(*) FROM profile_blocks",Long.class)).isEqualTo(1);
        }
    }
    interface Work {void run() throws Exception;}
    int attempt(Work work) throws Exception {try{work.run();return 200;}catch(ApiException ex){return ex.status();}}
}
