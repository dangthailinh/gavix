package com.gavix;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.Executors;
import com.gavix.identity.api.AuthDtos;
import com.gavix.identity.api.AuthException;
import com.gavix.identity.application.IdentityService;
import com.gavix.identity.infrastructure.AccountRepository;
import com.gavix.identity.infrastructure.AuthMailWorker;
import com.gavix.identity.infrastructure.OAuthFlow;
import com.gavix.identity.infrastructure.SessionLogin;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpMethod;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mail.MailSendException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mock.web.MockCookie;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.oidc.OidcIdToken;
import org.springframework.security.oauth2.core.oidc.user.DefaultOidcUser;
import org.springframework.security.oauth2.core.user.DefaultOAuth2User;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;
import tools.jackson.databind.ObjectMapper;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class BackendApplicationTests extends PostgresTestSupport {
    private static final String PASSWORD="Some safe passphrase 935!";
    @org.springframework.test.context.bean.override.mockito.MockitoBean
    com.gavix.identity.infrastructure.TurnstileClient turnstile;
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired JdbcTemplate jdbc;
    @Autowired IdentityService identity;
    @Autowired AccountRepository accounts;
    @Autowired AuthMailWorker worker;
    @Autowired OAuthFlow oauth;
    @Autowired SessionLogin sessions;
    @MockitoBean JavaMailSender sender;
    private final List<SimpleMailMessage> mailbox=new ArrayList<>();

    @BeforeEach void clean() {
        jdbc.execute("TRUNCATE users, user_roles, auth_tokens, auth_mail_jobs, oauth_identities, spring_session, spring_session_attributes CASCADE");
        mailbox.clear();
        doAnswer(invocation -> { mailbox.add(new SimpleMailMessage(invocation.getArgument(0,SimpleMailMessage.class))); return null; })
                .when(sender).send(any(SimpleMailMessage.class));
        SecurityContextHolder.clearContext();
    }
    private class Browser {
        final String ip="192.0.2."+UUID.randomUUID();
        Cookie cookie;
        String csrf;
        MvcResult call(String method,String path,Object body,boolean token,String origin) throws Exception {
            var builder=MockMvcRequestBuilders.request(HttpMethod.valueOf(method),path)
                    .with(request -> { request.setRemoteAddr(ip); return request; });
            if (cookie!=null) builder.cookie(cookie);
            if (origin!=null) builder.header("Origin",origin);
            if (token && csrf!=null) builder.header("X-CSRF-TOKEN",csrf);
            builder.header("X-Turnstile-Token", UUID.randomUUID().toString());
            if (body!=null) builder.contentType("application/json").content(json.writeValueAsBytes(body));
            var result=mvc.perform(builder).andReturn();
            for (String value:result.getResponse().getHeaders("Set-Cookie")) {
                var received=MockCookie.parse(value);
                if (received.getName().equals("GAVIX_SESSION")) cookie=received.getMaxAge()==0 ? null : received;
            }
            return result;
        }
        MvcResult get(String path) throws Exception { return call("GET",path,null,false,null); }
        MvcResult post(String path,Object body) throws Exception { return call("POST",path,body,true,"http://localhost:8080"); }
        void csrf() throws Exception {
            var result=get("/api/v1/auth/csrf");
            assertThat(result.getResponse().getStatus()).isEqualTo(200);
            csrf=json.readTree(result.getResponse().getContentAsString()).get("token").asText();
        }
    }
    private String register(Browser b,String email) throws Exception {
        b.csrf();
        var result=b.post("/api/v1/auth/registrations",Map.of("email",email,"password",PASSWORD,"handle","player_"+UUID.randomUUID().toString().substring(0,8),"locale","vi"));
        assertThat(result.getResponse().getStatus()).as(result.getResponse().getContentAsString()).isEqualTo(202);
        worker.processOne();
        return mailbox.getLast().getText().split("#token=")[1].split("\\s")[0];
    }
    private void login(Browser b,String email) throws Exception {
        var result=b.post("/api/v1/auth/sessions",Map.of("email",email,"password",PASSWORD));
        assertThat(result.getResponse().getStatus()).as(result.getResponse().getContentAsString()).isEqualTo(200);
        b.csrf();
    }
    @Test void fullPasswordJourneyUsesPersistentRotatedSession() throws Exception {
        var b=new Browser();
        String token=register(b,"Player@Example.com");
        assertThat(jdbc.queryForObject("SELECT password_hash FROM users",String.class)).startsWith("$argon2id$").doesNotContain(PASSWORD);
        assertThat(jdbc.queryForObject("SELECT token_hash FROM auth_tokens",String.class)).isNotEqualTo(token).hasSize(64);
        assertThat(b.post("/api/v1/auth/email-verifications",Map.of("token",token)).getResponse().getStatus()).isEqualTo(204);
        assertThat(b.post("/api/v1/auth/email-verifications",Map.of("token",token)).getResponse().getStatus()).isEqualTo(422);
        Cookie anonymous=b.cookie;
        assertThat(anonymous.isHttpOnly()).isTrue();
        assertThat(anonymous.getDomain()).isNull();
        assertThat(((MockCookie)anonymous).getSameSite()).isEqualTo("Lax");
        login(b,"player@example.com");
        assertThat(b.cookie.getValue()).isNotEqualTo(anonymous.getValue());
        var me=b.get("/api/v1/me");
        assertThat(me.getResponse().getContentAsString()).contains("\"emailVerified\":true","\"USER\"").doesNotContain("passwordHash","authVersion","CREATOR");
        assertThat(me.getResponse().getHeader("ETag")).isNotBlank();
        assertThat(me.getResponse().getHeader("Cache-Control")).isEqualTo("no-store");
        assertThat(jdbc.queryForObject("SELECT count(*) FROM spring_session WHERE principal_name IS NOT NULL",Integer.class)).isEqualTo(1);
        var stale=new Browser(); stale.cookie=anonymous;
        assertThat(stale.get("/api/v1/me").getResponse().getStatus()).isEqualTo(401);
        Cookie loggedIn=b.cookie;
        assertThat(b.call("DELETE","/api/v1/auth/session",null,true,"http://localhost:8080").getResponse().getStatus()).isEqualTo(204);
        assertThat(b.cookie).isNull();
        b.cookie=loggedIn;
        assertThat(b.get("/api/v1/me").getResponse().getStatus()).isEqualTo(401);
    }
    @Test void csrfOriginAndMassAssignmentAreRejected() throws Exception {
        var b=new Browser(); b.csrf();
        var payload=Map.of("email","test@example.com","password",PASSWORD);
        assertThat(b.call("POST","/api/v1/auth/sessions",payload,false,"http://localhost:8080").getResponse().getStatus()).isEqualTo(403);
        assertThat(b.call("POST","/api/v1/auth/sessions",payload,true,"https://game.example").getResponse().getStatus()).isEqualTo(403);
        assertThat(b.call("POST","/api/v1/auth/sessions",payload,true,null).getResponse().getStatus()).isEqualTo(403);
        assertThat(b.post("/api/v1/auth/registrations",Map.of("email","x@example.com","password",PASSWORD,"handle","testuser","locale","vi","roles",List.of("ADMIN"))).getResponse().getStatus()).isEqualTo(400);
        assertThat(jdbc.queryForObject("SELECT count(*) FROM users",Integer.class)).isZero();
    }
    @Test void duplicateRegistrationAndResetRequestsAreGeneric() throws Exception {
        var b=new Browser(); register(b,"private@example.com");
        var duplicate=b.post("/api/v1/auth/registrations",Map.of("email","PRIVATE@example.com","password",PASSWORD,"handle","different","locale","vi"));
        assertThat(duplicate.getResponse().getStatus()).isEqualTo(202);
        var known=b.post("/api/v1/auth/password-reset-requests",Map.of("email","private@example.com","locale","vi"));
        var unknown=b.post("/api/v1/auth/password-reset-requests",Map.of("email","nobody@example.com","locale","vi"));
        assertThat(known.getResponse().getContentAsString()).isEqualTo(unknown.getResponse().getContentAsString());
        assertThat(jdbc.queryForObject("SELECT count(*) FROM users",Integer.class)).isEqualTo(1);
    }
    @Test void passwordResetRevokesEverySessionAndToken() throws Exception {
        var a=new Browser(); register(a,"reset@example.com"); login(a,"reset@example.com");
        var b=new Browser(); b.csrf(); login(b,"reset@example.com");
        a.post("/api/v1/auth/password-reset-requests",Map.of("email","reset@example.com","locale","en")); worker.processOne();
        String token=mailbox.getLast().getText().split("#token=")[1].split("\\s")[0];
        var reset=new Browser(); reset.csrf();
        var body=Map.of("token",token,"newPassword","My replacement passphrase 786!");
        assertThat(reset.post("/api/v1/auth/password-resets",body).getResponse().getStatus()).isEqualTo(204);
        assertThat(a.get("/api/v1/me").getResponse().getStatus()).isEqualTo(401);
        assertThat(b.get("/api/v1/me").getResponse().getStatus()).isEqualTo(401);
        assertThat(reset.post("/api/v1/auth/password-resets",body).getResponse().getStatus()).isEqualTo(422);
        assertThat(reset.post("/api/v1/auth/sessions",Map.of("email","reset@example.com","password",PASSWORD)).getResponse().getStatus()).isEqualTo(401);
        assertThat(reset.post("/api/v1/auth/sessions",Map.of("email","reset@example.com","password","My replacement passphrase 786!")).getResponse().getStatus()).isEqualTo(200);
    }
    @Test void expiredTokensAndWrongPurposeFail() throws Exception {
        var b=new Browser(); String token=register(b,"expired@example.com");
        assertThat(b.post("/api/v1/auth/password-resets",Map.of("token",token,"newPassword",PASSWORD)).getResponse().getStatus()).isEqualTo(422);
        jdbc.update("UPDATE auth_tokens SET expires_at=now()-interval '1 second'");
        assertThat(b.post("/api/v1/auth/email-verifications",Map.of("token",token)).getResponse().getStatus()).isEqualTo(422);
    }
    @Test void rateLimitSurvivesNewSessionsAndReturnsRetryAfter() throws Exception {
        String email=UUID.randomUUID()+"@example.com";
        for(int i=0;i<5;i++) {
            var b=new Browser(); b.csrf();
            assertThat(b.post("/api/v1/auth/sessions",Map.of("email",email,"password",PASSWORD)).getResponse().getStatus()).isEqualTo(401);
        }
        var b=new Browser(); b.csrf();
        var limited=b.post("/api/v1/auth/sessions",Map.of("email",email,"password",PASSWORD));
        assertThat(limited.getResponse().getStatus()).isEqualTo(429);
        assertThat(limited.getResponse().getHeader("Retry-After")).isNotBlank();
    }
    @Test void suspendAndRoleChangesInvalidateLiveSession() throws Exception {
        var b=new Browser(); register(b,"suspend@example.com"); login(b,"suspend@example.com");
        jdbc.update("UPDATE users SET status='SUSPENDED'");
        assertThat(b.get("/api/v1/me").getResponse().getStatus()).isEqualTo(401);
        b.csrf();
        assertThat(b.post("/api/v1/auth/sessions",Map.of("email","suspend@example.com","password",PASSWORD)).getResponse().getStatus()).isEqualTo(401);
        jdbc.update("UPDATE users SET status='ACTIVE'"); login(b,"suspend@example.com");
        jdbc.update("INSERT INTO user_roles(user_id,role) SELECT id,'CREATOR' FROM users");
        assertThat(b.get("/api/v1/me").getResponse().getStatus()).isEqualTo(401);
    }
    @Test void emailJobRetriesWithoutPersistingRawToken() throws Exception {
        var b=new Browser(); b.csrf();
        b.post("/api/v1/auth/registrations",Map.of("email","retry@example.com","password",PASSWORD,"handle","retry_user","locale","vi"));
        doThrow(new MailSendException("SMTP unavailable")).when(sender).send(any(SimpleMailMessage.class));
        worker.processOne();
        assertThat(jdbc.queryForObject("SELECT attempts FROM auth_mail_jobs",Integer.class)).isEqualTo(1);
        assertThat(jdbc.queryForObject("SELECT count(*) FROM auth_tokens",Integer.class)).isZero();
        assertThat(jdbc.queryForObject("SELECT count(*) FROM users",Integer.class)).isEqualTo(1);
    }
    @Test void concurrentTokenConsumptionHasExactlyOneWinner() throws Exception {
        var b=new Browser(); String token=register(b,"race@example.com");
        Callable<Boolean> consume=() -> { try { identity.consume(token,"VERIFY_EMAIL",null); return true; } catch(AuthException ex) { return false; } };
        try(var executor=Executors.newFixedThreadPool(2)) {
            var results=executor.invokeAll(List.of(consume,consume));
            assertThat(results.stream().filter(r -> { try { return r.get(); } catch(Exception ex) { throw new RuntimeException(ex); } }).count()).isEqualTo(1);
        }
    }
    @Test void oauthRequiresCsrfIntentAndUsesPkceAndState() throws Exception {
        var b=new Browser(); b.csrf();
        assertThat(b.get("/api/v1/auth/oauth2/providers").getResponse().getContentAsString()).contains("google","github");
        assertThat(b.post("/api/v1/auth/oauth2/google/authorization",Map.of("link",false,"locale","vi")).getResponse().getStatus()).isEqualTo(200);
        var authorize=b.get("/oauth2/authorization/google");
        assertThat(authorize.getResponse().getStatus()).isEqualTo(302);
        assertThat(authorize.getResponse().getRedirectedUrl()).startsWith("https://accounts.google.com/")
                .contains("state=","nonce=","code_challenge=","code_challenge_method=S256")
                .contains("redirect_uri=http://localhost:8080/login/oauth2/code/google");
        var callback=b.get("/login/oauth2/code/google?code=fake&state=wrong");
        assertThat(callback.getResponse().getStatus()).isEqualTo(401);
        assertThat(b.get("/api/v1/me").getResponse().getStatus()).isEqualTo(401);
        var noIntent=new Browser();
        assertThat(noIntent.get("/oauth2/authorization/github").getResponse().getStatus()).isBetween(300,499);
    }
    @Test void googleRejectsAnotherSubjectForTheSameProviderAndDoesNotGrantProviderRoles() {
        var first=identity.oauth("google","google-sub","social@gmail.com","vi",null,null);
        assertThat(first.roles()).containsExactly("USER");
        assertThat(first.emailVerified()).isTrue();
        assertThat(first.passwordHash()).isNull();
        assertThat(identity.oauth("google","google-sub","changed@example.com","en",null,null).id()).isEqualTo(first.id());
        assertThatThrownBy(() -> identity.oauth("google","different-google-sub","social@gmail.com","vi",null,null))
                .isInstanceOf(AuthException.class).hasMessage("OAUTH_IDENTITY_IN_USE");
        assertThat(identity.oauth("github","1234","social@example.com","vi",first.id(),first.authVersion()).id()).isEqualTo(first.id());
        assertThat(identity.oauth("github","1234","social@example.com","vi",null,null).id()).isEqualTo(first.id());
    }
    @Test void oauthRejectsUnverifiedEmailAndIdentityTheft() {
        assertThatThrownBy(() -> identity.oauth("google","unverified",null,"vi",null,null)).hasMessage("OAUTH_VERIFIED_EMAIL_REQUIRED");
        var a=identity.oauth("google","subject-a","a@example.com","vi",null,null);
        var b=identity.oauth("google","subject-b","b@example.com","vi",null,null);
        assertThatThrownBy(() -> identity.oauth("google","subject-a","a@example.com","vi",b.id(),b.authVersion())).hasMessage("OAUTH_IDENTITY_IN_USE");
        jdbc.update("UPDATE users SET status='SUSPENDED' WHERE id=?",a.id());
        assertThatThrownBy(() -> identity.oauth("google","subject-a","a@example.com","vi",null,null)).hasMessage("INVALID_CREDENTIALS");
    }
    @Test void googleAndGithubSuccessHandlersCreateLocalSessionWithoutProviderSecrets() throws Exception {
        for(String provider:List.of("google","github")) {
            var request=new MockHttpServletRequest(); var response=new MockHttpServletResponse();
            oauth.start(provider,false,"vi",request);
            var authorities=Set.of(new SimpleGrantedAuthority("ROLE_ADMIN"));
            var user=provider.equals("google")
                    ? new DefaultOidcUser(authorities,new OidcIdToken("sensitive-provider-token",Instant.now(),Instant.now().plusSeconds(300),
                        Map.of("sub","google-sub","email","google@example.com","email_verified",true)))
                    : new DefaultOAuth2User(authorities,Map.of("id","12345","gavix_verified_email","github@example.com"),"id");
            oauth.success(request,response,new OAuth2AuthenticationToken(user,authorities,provider));
            assertThat(response.getRedirectedUrl()).isEqualTo("/vi/account");
            assertThat(SecurityContextHolder.getContext().getAuthentication().getAuthorities()).extracting("authority").containsExactly("ROLE_USER");
            assertThat(SecurityContextHolder.getContext().getAuthentication().getCredentials()).isNull();
            assertThat(request.getSession().getAttribute("SPRING_SECURITY_CONTEXT").toString()).doesNotContain("sensitive-provider-token");
            SecurityContextHolder.clearContext();
        }
    }
    @Test void linkStartRequiresAuthenticationAndDisabledProviderIsNotFound() throws Exception {
        var b=new Browser(); b.csrf();
        assertThat(b.post("/api/v1/auth/oauth2/github/authorization",Map.of("link",true,"locale","vi")).getResponse().getStatus()).isEqualTo(401);
        assertThat(b.post("/api/v1/auth/oauth2/facebook/authorization",Map.of("link",false,"locale","vi")).getResponse().getStatus()).isEqualTo(404);
        assertThat(b.get("/api/v1/admin/users").getResponse().getStatus()).isIn(401,403);
    }
    @Test void adminGrantRequiresFreshLoginAndRevocationInvalidatesSession() throws Exception {
        var b=new Browser(); String email="admin-grant@example.com";
        String token=register(b,email);
        assertThat(b.post("/api/v1/auth/email-verifications",Map.of("token",token)).getResponse().getStatus()).isEqualTo(204);
        assertThat(b.get("/api/v1/admin/community/reports").getResponse().getStatus()).isEqualTo(401);
        login(b,email);
        assertThat(b.get("/api/v1/admin/community/reports").getResponse().getStatus()).isEqualTo(403);
        assertThat(b.get("/api/v1/admin/game-builds").getResponse().getStatus()).isEqualTo(403);
        UUID id=accounts.byEmail(email).orElseThrow().id();
        jdbc.update("INSERT INTO user_roles(user_id,role) VALUES (?,'ADMIN')",id);
        jdbc.update("UPDATE users SET auth_version=auth_version+1 WHERE id=?",id);
        // Even an in-flight session missed by explicit deletion cannot retain stale roles.
        assertThat(b.get("/api/v1/me").getResponse().getStatus()).isEqualTo(401);
        b.csrf(); login(b,email);
        var me=b.get("/api/v1/me");
        assertThat(me.getResponse().getStatus()).isEqualTo(200);
        assertThat(me.getResponse().getContentAsString()).contains("\"ADMIN\"","\"USER\"");
        assertThat(b.get("/api/v1/admin/community/reports").getResponse().getStatus()).isEqualTo(200);
        assertThat(b.get("/api/v1/admin/game-builds").getResponse().getStatus()).isEqualTo(200);
        assertThat(b.get("/api/v1/admin/users").getResponse().getStatus()).isEqualTo(200);
        assertThat(jdbc.queryForObject("SELECT max_inactive_interval FROM spring_session WHERE principal_name=?",Integer.class,id.toString())).isEqualTo(900);
        jdbc.update("DELETE FROM user_roles WHERE user_id=? AND role='ADMIN'",id);
        assertThat(b.get("/api/v1/admin/community/reports").getResponse().getStatus()).isEqualTo(401);
        b.csrf(); login(b,email);
        assertThat(b.get("/api/v1/admin/community/reports").getResponse().getStatus()).isEqualTo(403);
    }
    @Test void adminRoleApiRevokesRealTargetCookieButKeepsActorSession() throws Exception {
        var admin=new Browser(); var target=new Browser();
        String adminEmail="role-actor@example.com", targetEmail="role-target@example.com";
        String token=register(admin,adminEmail);
        assertThat(admin.post("/api/v1/auth/email-verifications",Map.of("token",token)).getResponse().getStatus()).isEqualTo(204);
        var adminId=accounts.byEmail(adminEmail).orElseThrow().id();
        jdbc.update("INSERT INTO user_roles(user_id,role) VALUES (?,'ADMIN')",adminId);
        login(admin,adminEmail);
        token=register(target,targetEmail);
        assertThat(target.post("/api/v1/auth/email-verifications",Map.of("token",token)).getResponse().getStatus()).isEqualTo(204);
        login(target,targetEmail);
        var account=accounts.byEmail(targetEmail).orElseThrow();
        assertThat(target.get("/api/v1/me").getResponse().getStatus()).isEqualTo(200);
        admin.csrf();
        var result=mvc.perform(MockMvcRequestBuilders.patch("/api/v1/admin/users/"+account.id()+"/roles")
            .cookie(admin.cookie).header("Origin","http://localhost:8080").header("X-CSRF-TOKEN",admin.csrf)
            .header("If-Match","\""+account.lockVersion()+"\"").contentType("application/json")
            .content(json.writeValueAsBytes(Map.of("roles",List.of("USER","CREATOR"),"reason","Project owner approved")))).andReturn();
        assertThat(result.getResponse().getStatus()).isEqualTo(200);
        assertThat(target.get("/api/v1/me").getResponse().getStatus()).isEqualTo(401);
        assertThat(admin.get("/api/v1/admin/users").getResponse().getStatus()).isEqualTo(200);
        target.csrf(); login(target,targetEmail);
        assertThat(target.get("/api/v1/me").getResponse().getContentAsString()).contains("CREATOR");
    }
    @Test void idleAndAbsoluteExpiryDenyPreviouslyValidSession() throws Exception {
        var b=new Browser(); register(b,"lifetime@example.com"); login(b,"lifetime@example.com");
        jdbc.update("UPDATE spring_session SET last_access_time=0, expiry_time=0");
        assertThat(b.get("/api/v1/me").getResponse().getStatus()).isEqualTo(401);
        b.csrf(); login(b,"lifetime@example.com");
        byte[] stored=jdbc.queryForObject("SELECT attribute_bytes FROM spring_session_attributes WHERE attribute_name='SPRING_SECURITY_CONTEXT'",byte[].class);
        org.springframework.security.core.context.SecurityContext context;
        try(var stream=new java.io.ObjectInputStream(new java.io.ByteArrayInputStream(stored))) {
            context=(org.springframework.security.core.context.SecurityContext)stream.readObject();
        }
        var old=(com.gavix.identity.domain.AccountPrincipal)context.getAuthentication().getPrincipal();
        var expired=new com.gavix.identity.domain.AccountPrincipal(old.id(),old.authVersion(),old.roles(),Instant.now().minusSeconds(8*86400));
        context.setAuthentication(org.springframework.security.authentication.UsernamePasswordAuthenticationToken.authenticated(expired,null,context.getAuthentication().getAuthorities()));
        var bytes=new java.io.ByteArrayOutputStream();
        try(var stream=new java.io.ObjectOutputStream(bytes)) { stream.writeObject(context); }
        jdbc.update("UPDATE spring_session_attributes SET attribute_bytes=? WHERE attribute_name='SPRING_SECURITY_CONTEXT'",bytes.toByteArray());
        assertThat(b.get("/api/v1/me").getResponse().getStatus()).isEqualTo(401);
    }
    @Test void verifiedRecentSessionCanExplicitlyLinkGithub() throws Exception {
        var b=new Browser(); String token=register(b,"link@example.com");
        b.post("/api/v1/auth/email-verifications",Map.of("token",token)); login(b,"link@example.com");
        assertThat(b.post("/api/v1/auth/oauth2/github/authorization",Map.of("link",true,"locale","vi")).getResponse().getStatus()).isEqualTo(200);
        var user=accounts.byEmail("link@example.com").orElseThrow();
        assertThat(identity.oauth("github","linked-id","different-owned@example.com","vi",user.id(),user.authVersion()).id()).isEqualTo(user.id());
        jdbc.update("UPDATE users SET auth_version=auth_version+1 WHERE id=?",user.id());
        assertThatThrownBy(() -> identity.oauth("google","other-sub","another@example.com","vi",user.id(),user.authVersion()))
                .hasMessage("OAUTH_LINK_NOT_ALLOWED");
    }
    @Test void invalidPasswordAndDuplicateHandlesDoNotExposeExistingEmail() throws Exception {
        var b=new Browser(); b.csrf();
        var weak=Map.of("email","policy@example.com","password","password123456","handle","same_handle","locale","vi");
        assertThat(b.post("/api/v1/auth/registrations",weak).getResponse().getStatus()).isEqualTo(422);
        var registration=Map.of("email","policy@example.com","password",PASSWORD,"handle","same_handle","locale","vi");
        assertThat(b.post("/api/v1/auth/registrations",registration).getResponse().getStatus()).isEqualTo(202);
        var existing=b.post("/api/v1/auth/registrations",registration);
        var different=b.post("/api/v1/auth/registrations",Map.of("email","other@example.com","password",PASSWORD,"handle","same_handle","locale","vi"));
        assertThat(existing.getResponse().getStatus()).isEqualTo(409);
        assertThat(different.getResponse().getStatus()).isEqualTo(409);
        assertThat(json.readTree(existing.getResponse().getContentAsString()).get("code").asText()).isEqualTo("HANDLE_TAKEN");
        assertThat(json.readTree(different.getResponse().getContentAsString()).get("code").asText()).isEqualTo("HANDLE_TAKEN");
        assertThat(jdbc.queryForObject("SELECT count(*) FROM users",Integer.class)).isEqualTo(1);
    }
    @Test void legacyAccountWithoutEmailCannotQueueBrokenVerificationMail() {
        UUID id=UUID.randomUUID();
        jdbc.update("INSERT INTO users(id,handle,display_name,preferred_locale) VALUES (?,?,?,?)",id,"no_email","Legacy","vi");
        assertThatThrownBy(() -> identity.requestVerification(id)).hasMessage("EMAIL_REQUIRED");
        assertThat(jdbc.queryForObject("SELECT count(*) FROM auth_mail_jobs WHERE user_id=?",Integer.class,id)).isZero();
    }
}
