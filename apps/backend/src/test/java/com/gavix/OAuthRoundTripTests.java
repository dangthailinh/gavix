package com.gavix;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.CookieManager;
import java.net.CookiePolicy;
import java.net.URI;
import java.net.URLDecoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;
import java.util.Date;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import com.gavix.identity.AuthProperties;
import com.gavix.identity.application.IdentityService;
import com.gavix.identity.infrastructure.GithubUserService;
import com.gavix.identity.infrastructure.OAuthProviders;
import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jose.JWSHeader;
import com.nimbusds.jose.crypto.RSASSASigner;
import com.nimbusds.jose.jwk.JWKSet;
import com.nimbusds.jose.jwk.RSAKey;
import com.nimbusds.jose.jwk.gen.RSAKeyGenerator;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.SignedJWT;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Primary;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockCookie;
import org.springframework.security.oauth2.client.registration.ClientRegistration;
import org.springframework.security.oauth2.core.AuthorizationGrantType;
import org.springframework.security.oauth2.core.ClientAuthenticationMethod;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;
import org.springframework.web.client.RestClient;
import tools.jackson.databind.ObjectMapper;
import static org.assertj.core.api.Assertions.*;

/** Real HTTP token/userinfo/JWKS exchange with an isolated local identity-provider fixture. */
@SpringBootTest(webEnvironment=SpringBootTest.WebEnvironment.RANDOM_PORT,
        properties="server.tomcat.use-relative-redirects=false")
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Import(OAuthRoundTripTests.ProviderConfig.class)
class OAuthRoundTripTests extends PostgresTestSupport {
    static final ProviderFixture PROVIDER=new ProviderFixture();
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired JdbcTemplate jdbc;
    @Autowired IdentityService identity;
    @LocalServerPort int port;
    Cookie cookie;
    String csrf;
    String clientIp;
    static final java.util.concurrent.atomic.AtomicInteger NEXT_IP = new java.util.concurrent.atomic.AtomicInteger();

    @TestConfiguration(proxyBeanMethods=false)
    static class ProviderConfig {
        @Bean @Primary OAuthProviders fixtureProviders(AuthProperties properties) {
            return new OAuthProviders(properties) {
                @Override public ClientRegistration findByRegistrationId(String id) {
                    if (!List.of("google","github").contains(id)) return null;
                    var builder=ClientRegistration.withRegistrationId(id).clientId("test-"+id+"-client")
                            .clientSecret("test-"+id+"-secret")
                            .clientAuthenticationMethod(ClientAuthenticationMethod.CLIENT_SECRET_BASIC)
                            .authorizationGrantType(AuthorizationGrantType.AUTHORIZATION_CODE)
                            .redirectUri("http://localhost:8080/login/oauth2/code/"+id)
                            .authorizationUri(PROVIDER.origin+"/"+id+"/authorize")
                            .tokenUri(PROVIDER.origin+"/"+id+"/token")
                            .userInfoUri(PROVIDER.origin+"/"+id+"/user")
                            .userNameAttributeName(id.equals("google") ? "sub" : "id");
                    if (id.equals("google")) builder.scope("openid","profile","email").issuerUri(PROVIDER.origin).jwkSetUri(PROVIDER.origin+"/jwks");
                    else builder.scope("read:user","user:email");
                    return builder.build();
                }
                @Override public Iterator<ClientRegistration> iterator() {
                    return List.of(findByRegistrationId("google"),findByRegistrationId("github")).iterator();
                }
            };
        }
        @Bean @Primary GithubUserService fixtureGithub() {
            return new GithubUserService(RestClient.create(),PROVIDER.origin+"/github/emails");
        }
    }
    @BeforeEach void reset() {
        jdbc.execute("TRUNCATE users, user_roles, oauth_identities, auth_tokens, auth_mail_jobs, spring_session, spring_session_attributes CASCADE");
        PROVIDER.nonce=null; PROVIDER.challenge=null; PROVIDER.invalidNonce=false; PROVIDER.verified=true; PROVIDER.primary=true; PROVIDER.tokenRequests=0;
        PROVIDER.googleEmail="google-fixture@gmail.com"; PROVIDER.githubEmail="github-private@example.com";
        PROVIDER.googleHostedDomain=null; PROVIDER.googleUserinfoEmail=null;
        cookie=null;
        clientIp="198.51.100."+NEXT_IP.incrementAndGet();
    }
    @AfterAll static void stopProvider() { PROVIDER.server.stop(0); }
    private MvcResult call(String method,String path,Object body) throws Exception {
        var request=MockMvcRequestBuilders.request(org.springframework.http.HttpMethod.valueOf(method),path)
                .with(req -> { req.setRemoteAddr(clientIp); return req; });
        if(cookie!=null) request.cookie(cookie);
        if(body!=null) request.header("Origin","http://localhost:8080").header("X-CSRF-TOKEN",csrf)
                .contentType("application/json").content(json.writeValueAsBytes(body));
        var result=mvc.perform(request).andReturn();
        for(String value:result.getResponse().getHeaders("Set-Cookie")) {
            var received=MockCookie.parse(value);
            if(received.getName().equals("GAVIX_SESSION")) cookie=received.getMaxAge()==0 ? null : received;
        }
        return result;
    }
    private MvcResult roundTrip(String provider) throws Exception {
        return roundTrip(provider,null);
    }
    private MvcResult roundTrip(String provider, String returnTo) throws Exception {
        var query = begin(provider, returnTo);
        return call("GET","/login/oauth2/code/"+provider+"?code=fixture-code&state="+query.get("state"),null);
    }
    private Map<String,String> begin(String provider, String returnTo) throws Exception {
        csrf=json.readTree(call("GET","/api/v1/auth/csrf",null).getResponse().getContentAsString()).get("token").asText();
        var start = returnTo == null
                ? call("POST","/api/v1/auth/oauth2/"+provider+"/authorization",Map.of("locale","vi","link",false))
                : call("POST","/api/v1/auth/oauth/"+provider,Map.of("locale","en","returnTo",returnTo));
        assertThat(start.getResponse().getStatus()).isEqualTo(200);
        String location=call("GET","/oauth2/authorization/"+provider,null).getResponse().getRedirectedUrl();
        var query=ProviderFixture.parameters(URI.create(location).getRawQuery());
        PROVIDER.nonce=query.get("nonce"); PROVIDER.challenge=query.get("code_challenge");
        return query;
    }
    private void logout() throws Exception {
        csrf=json.readTree(call("GET", "/api/v1/auth/csrf", null).getResponse().getContentAsString()).get("token").asText();
        assertThat(call("DELETE", "/api/v1/auth/session", Map.of()).getResponse().getStatus()).isEqualTo(204);
        assertThat(json.readTree(call("GET", "/api/v1/auth/session", null).getResponse().getContentAsString()).get("authenticated").asBoolean()).isFalse();
    }
    @Test void googleExchangesCodeAndValidatesSignedOidcToken() throws Exception {
        var callback=roundTrip("google");
        assertThat(callback.getResponse().getStatus()).as(callback.getResponse().getContentAsString()).isEqualTo(302);
        assertThat(callback.getResponse().getRedirectedUrl()).isEqualTo("/vi/account");
        assertThat(call("GET","/api/v1/me",null).getResponse().getContentAsString()).contains("google-fixture@gmail.com","\"emailVerified\":true");
        assertThat(PROVIDER.tokenRequests).isEqualTo(1);
        assertNoProviderTokens();
        // Replaying the callback has no stored state/authorization request and cannot exchange a second code.
        assertThat(call("GET","/login/oauth2/code/google?code=fixture-code&state=replay",null).getResponse().getStatus()).isEqualTo(401);
        assertThat(PROVIDER.tokenRequests).isEqualTo(1);
    }
    @Test void githubUsesVerifiedPrivateEmailAndCreatesPersistentSession() throws Exception {
        var callback=roundTrip("github");
        assertThat(callback.getResponse().getStatus()).as(callback.getResponse().getContentAsString()).isEqualTo(302);
        assertThat(call("GET","/api/v1/me",null).getResponse().getContentAsString()).contains("github-private@example.com","\"USER\"");
        assertThat(jdbc.queryForObject("SELECT subject FROM oauth_identities",String.class)).isEqualTo("987654");
        assertNoProviderTokens();
    }
    @ParameterizedTest @ValueSource(strings = {"google", "github"})
    void callbackAutomaticallyLinksTheVerifiedEmailAndCreatesTheExistingAccountSession(String provider) throws Exception {
        String otherProvider = "google".equals(provider) ? "github" : "google";
        String email = "google".equals(provider) ? PROVIDER.googleEmail : PROVIDER.githubEmail;
        var original = identity.oauth(otherProvider, "existing-subject", email, "vi", null, null);
        var callback = roundTrip(provider, "/en/library").getResponse();
        assertThat(callback.getRedirectedUrl()).isEqualTo("/en/library");
        var session = json.readTree(call("GET", "/api/v1/auth/session", null).getResponse().getContentAsString());
        assertThat(session.get("authenticated").asBoolean()).isTrue();
        assertThat(session.get("user").get("id").asText()).isEqualTo(original.id().toString());
        assertThat(session.get("user").get("locale").asText()).isEqualTo("vi");
        assertThat(call("GET", "/api/v1/me/connections", null).getResponse().getContentAsString()).contains("google", "github");
        assertThat(jdbc.queryForObject("SELECT count(*) FROM users", Integer.class)).isEqualTo(1);
        assertNoProviderTokens();
        // Logout and a fresh OAuth round-trip must resolve the persisted identity.
        logout();
        assertThat(roundTrip(provider).getResponse().getStatus()).isEqualTo(302);
        assertThat(json.readTree(call("GET", "/api/v1/me", null).getResponse().getContentAsString()).get("id").asText())
                .isEqualTo(original.id().toString());
        assertNoProviderTokens();
    }
    @ParameterizedTest @ValueSource(strings = {"google", "github"})
    void unverifiedProviderEmailCannotAutoLinkAnExistingVerifiedAccount(String provider) throws Exception {
        String otherProvider = "google".equals(provider) ? "github" : "google";
        String email = "google".equals(provider) ? PROVIDER.googleEmail : PROVIDER.githubEmail;
        var original = identity.oauth(otherProvider, "existing-subject", email, "vi", null, null);
        PROVIDER.verified=false;
        assertThat(roundTrip(provider).getResponse().getStatus()).isEqualTo(401);
        assertThat(json.readTree(call("GET", "/api/v1/auth/session", null).getResponse().getContentAsString()).get("authenticated").asBoolean()).isFalse();
        assertThat(jdbc.queryForObject("SELECT count(*) FROM oauth_identities WHERE provider=?", Integer.class, provider)).isZero();
        assertThat(jdbc.queryForObject("SELECT id FROM users", java.util.UUID.class)).isEqualTo(original.id());
    }
    @Test void githubVerifiedSecondaryEmailCannotAutoLinkAnExistingAccount() throws Exception {
        identity.oauth("google", "existing-google", "github-private@example.com", "vi", null, null);
        PROVIDER.primary=false;
        assertThat(roundTrip("github").getResponse().getStatus()).isEqualTo(401);
        assertThat(jdbc.queryForObject("SELECT count(*) FROM oauth_identities WHERE provider='github'", Integer.class)).isZero();
    }
    @Test void wrongOidcNonceCannotAuthenticate() throws Exception {
        PROVIDER.invalidNonce=true;
        assertThat(roundTrip("google").getResponse().getStatus()).isEqualTo(401);
        assertThat(jdbc.queryForObject("SELECT count(*) FROM users",Integer.class)).isZero();
    }
    @Test void githubUnverifiedPrimaryEmailCannotAuthenticate() throws Exception {
        PROVIDER.verified=false;
        assertThat(roundTrip("github").getResponse().getStatus()).isEqualTo(401);
        assertThat(jdbc.queryForObject("SELECT count(*) FROM users",Integer.class)).isZero();
    }
    @Test void webOAuthReturnsToAnAllowedPageAndCreatesTheSessionExpectedByTheUi() throws Exception {
        var response=roundTrip("google","/en/studio").getResponse();
        assertThat(response.getRedirectedUrl()).isEqualTo("/en/studio");
        var session=json.readTree(call("GET","/api/v1/auth/session",null).getResponse().getContentAsString());
        assertThat(session.get("authenticated").asBoolean()).isTrue();
        assertThat(session.get("user").get("locale").asText()).isEqualTo("en");
        assertThat(session.get("user").has("version")).isTrue();
        assertNoProviderTokens();
    }
    @Test void knownGithubSubjectCanLoginWhenProviderDoesNotReturnVerifiedEmail() throws Exception {
        var id=java.util.UUID.randomUUID();
        jdbc.update("INSERT INTO users(id,handle,display_name,preferred_locale) VALUES (?,'legacy_fixture','Legacy','vi')",id);
        jdbc.update("INSERT INTO user_roles(user_id,role) VALUES (?,'USER')",id);
        jdbc.update("INSERT INTO oauth_identities(provider,subject,user_id) VALUES ('github','987654',?)",id);
        PROVIDER.verified=false;
        var response=roundTrip("github").getResponse();
        assertThat(response.getStatus()).isEqualTo(302);
        assertThat(json.readTree(call("GET","/api/v1/me",null).getResponse().getContentAsString()).get("id").asText())
                .isEqualTo(id.toString());
    }
    @Test void webOAuthRejectsExternalReturnAndShowsFailureOnTheLocalizedLoginPage() throws Exception {
        PROVIDER.invalidNonce=true;
        var response=roundTrip("google","https://attacker.invalid/").getResponse();
        assertThat(response.getRedirectedUrl()).isEqualTo("/en/login?error=oauth_failed");
        assertThat(jdbc.queryForObject("SELECT count(*) FROM users",Integer.class)).isZero();
    }
    @ParameterizedTest @ValueSource(strings={"google","github"})
    void desktopProviderSuccessReturnsToTheLauncherHandoff(String provider) throws Exception {
        assertThat(roundTrip(provider,"/en/desktop-connect").getResponse().getRedirectedUrl())
                .isEqualTo("/en/desktop-connect");
    }
    @ParameterizedTest @ValueSource(strings={"google","github"})
    void catalogSignInReturnsToTheGameCatalog(String provider) throws Exception {
        assertThat(roundTrip(provider,"/en/ai-games").getResponse().getRedirectedUrl()).isEqualTo("/en/ai-games");
    }
    @Test void retryRetainsGamePage() throws Exception {
        PROVIDER.invalidNonce=true;
        String game="/en/ai-games/11111111-1111-1111-1111-111111111111";
        assertThat(roundTrip("google",game).getResponse().getRedirectedUrl())
                .isEqualTo("/en/login?error=oauth_failed&returnTo=" + game);
    }
    @Test void desktopRetryKeepsTheConnectionDestination() throws Exception {
        PROVIDER.invalidNonce=true;
        assertThat(roundTrip("google","/en/desktop-connect").getResponse().getRedirectedUrl())
                .isEqualTo("/en/login?error=oauth_failed&returnTo=/en/desktop-connect");
    }
    @Test void realHttpSuccessKeepsTheBrowserOnTheFrontendOrigin() throws Exception {
        var browser=new HttpBrowser();
        var query=browser.start("/en/studio");
        var callback=browser.call("GET","/login/oauth2/code/google?code=fixture-code&state="+query.get("state"),null);
        assertThat(callback.statusCode()).isEqualTo(302);
        assertThat(callback.headers().firstValue("Location")).contains("/en/studio");
        var session=json.readTree(browser.call("GET","/api/v1/auth/session",null).body());
        assertThat(session.get("authenticated").asBoolean()).isTrue();
        assertThat(PROVIDER.tokenRequests).isEqualTo(1);
        assertNoProviderTokens();
    }
    @Test void realHttpSuccessCannotRedirectToAnExternalReturnUrlOrForwardedHost() throws Exception {
        var browser=new HttpBrowser();
        var query=browser.start("https://attacker.invalid/");
        var callback=browser.call("GET","/login/oauth2/code/google?code=fixture-code&state="+query.get("state"),null);
        assertThat(callback.statusCode()).isEqualTo(302);
        assertThat(callback.headers().firstValue("Location")).contains("/en/account");
    }
    @Test void realHttpDeniedConsentReturnsToFrontendLoginWithoutAuthenticating() throws Exception {
        var browser=new HttpBrowser();
        var query=browser.start("/en/studio");
        var callback=browser.call("GET","/login/oauth2/code/google?error=access_denied&state="+query.get("state"),null);
        assertThat(callback.statusCode()).isEqualTo(302);
        assertThat(callback.headers().firstValue("Location")).contains("/en/login?error=oauth_failed");
        assertThat(json.readTree(browser.call("GET","/api/v1/auth/session",null).body()).get("authenticated").asBoolean()).isFalse();
        assertThat(PROVIDER.tokenRequests).isZero();
    }
    private class HttpBrowser {
        final HttpClient client=HttpClient.newBuilder()
                .cookieHandler(new CookieManager(null,CookiePolicy.ACCEPT_ALL))
                .followRedirects(HttpClient.Redirect.NEVER).build();
        String token;
        HttpResponse<String> call(String method,String path,Object body) throws Exception {
            var request=HttpRequest.newBuilder(URI.create("http://127.0.0.1:"+port+path))
                    .timeout(java.time.Duration.ofSeconds(15))
                    .header("X-Forwarded-Host","attacker.invalid")
                    .header("X-Forwarded-Proto","https");
            if (body!=null) request.header("Origin","http://localhost:8080")
                    .header("X-CSRF-TOKEN",token).header("Content-Type","application/json");
            request.method(method,body==null ? HttpRequest.BodyPublishers.noBody()
                    : HttpRequest.BodyPublishers.ofByteArray(json.writeValueAsBytes(body)));
            return client.send(request.build(),HttpResponse.BodyHandlers.ofString());
        }
        Map<String,String> start(String returnTo) throws Exception {
            token=json.readTree(call("GET","/api/v1/auth/csrf",null).body()).get("token").asText();
            var start=call("POST","/api/v1/auth/oauth/google",Map.of("locale","en","returnTo",returnTo));
            assertThat(start.statusCode()).as(start.body()).isEqualTo(200);
            var authorization=call("GET",json.readTree(start.body()).get("authorizationUrl").asText(),null);
            assertThat(authorization.statusCode()).isEqualTo(302);
            var query=ProviderFixture.parameters(URI.create(authorization.headers().firstValue("Location").orElseThrow()).getRawQuery());
            PROVIDER.nonce=query.get("nonce"); PROVIDER.challenge=query.get("code_challenge");
            return query;
        }
    }
    private void assertNoProviderTokens() {
        jdbc.queryForList("SELECT attribute_bytes FROM spring_session_attributes",byte[].class).forEach(bytes ->
            assertThat(new String(bytes,StandardCharsets.ISO_8859_1)).doesNotContain("fixture-access-token","OidcIdToken","OAuth2AuthenticationToken"));
    }
    @ParameterizedTest @ValueSource(strings = {"google", "github"})
    void switchingProvidersInEitherOrderKeepsTheSameAccount(String firstProvider) throws Exception {
        PROVIDER.googleEmail=PROVIDER.githubEmail="shared-fixture@gmail.com";
        String secondProvider = "google".equals(firstProvider) ? "github" : "google";
        String userId = null;
        for (String provider : List.of(firstProvider, secondProvider, firstProvider)) {
            assertThat(roundTrip(provider).getResponse().getStatus()).isEqualTo(302);
            var user = json.readTree(call("GET", "/api/v1/me", null).getResponse().getContentAsString());
            if (userId == null) userId=user.get("id").asText();
            assertThat(user.get("id").asText()).isEqualTo(userId);
            assertNoProviderTokens();
            logout();
        }
        assertThat(jdbc.queryForObject("SELECT count(*) FROM users", Integer.class)).isEqualTo(1);
        assertThat(jdbc.queryForObject("SELECT count(*) FROM oauth_identities", Integer.class)).isEqualTo(2);
    }
    @Test void googleWorkspaceEmailCanAutomaticallyLink() throws Exception {
        PROVIDER.googleEmail="workspace@example.com";
        PROVIDER.googleHostedDomain="example.com";
        var original = identity.oauth("github", "workspace-owner", PROVIDER.googleEmail, "vi", null, null);
        assertThat(roundTrip("google").getResponse().getStatus()).isEqualTo(302);
        assertThat(json.readTree(call("GET", "/api/v1/me", null).getResponse().getContentAsString()).get("id").asText())
                .isEqualTo(original.id().toString());
    }
    @Test void googleThirdPartyEmailDoesNotAutomaticallyLinkWithoutOwnershipProof() throws Exception {
        PROVIDER.googleEmail="external@example.com";
        identity.oauth("github", "external-owner", PROVIDER.googleEmail, "vi", null, null);
        var callback=roundTrip("google").getResponse();
        assertThat(callback.getStatus()).isEqualTo(409);
        assertThat(callback.getContentAsString()).contains("OAUTH_ACCOUNT_LINK_REQUIRED");
        assertThat(jdbc.queryForObject("SELECT count(*) FROM oauth_identities WHERE provider='google'", Integer.class)).isZero();
    }
    @Test void googleLinksUsingSignedIdTokenEmailInsteadOfUserinfoEmail() throws Exception {
        PROVIDER.googleUserinfoEmail="another-owner@gmail.com";
        var other=identity.oauth("github", "other-owner", PROVIDER.googleUserinfoEmail, "vi", null, null);
        assertThat(roundTrip("google").getResponse().getStatus()).isEqualTo(302);
        var user=json.readTree(call("GET", "/api/v1/me", null).getResponse().getContentAsString());
        assertThat(user.get("id").asText()).isNotEqualTo(other.id().toString());
        assertThat(user.get("email").asText()).isEqualTo(PROVIDER.googleEmail);
    }
    @ParameterizedTest @ValueSource(strings = {"google", "github"})
    void cancelledAuthorizationCannotCreateAnAccountOrExchangeCode(String provider) throws Exception {
        var query=begin(provider,null);
        var response=call("GET", "/login/oauth2/code/"+provider+"?error=access_denied&state="+query.get("state"), null).getResponse();
        assertThat(response.getStatus()).isEqualTo(401);
        assertThat(PROVIDER.tokenRequests).isZero();
        assertThat(jdbc.queryForObject("SELECT count(*) FROM users", Integer.class)).isZero();
        assertThat(call("GET", "/api/v1/me", null).getResponse().getStatus()).isEqualTo(401);
        assertThat(roundTrip(provider).getResponse().getStatus()).isEqualTo(302);
    }
    @ParameterizedTest @ValueSource(strings = {"google", "github"})
    void wrongStateCannotLinkOrAuthenticate(String provider) throws Exception {
        begin(provider,null);
        assertThat(call("GET", "/login/oauth2/code/"+provider+"?code=fixture-code&state=wrong", null).getResponse().getStatus()).isEqualTo(401);
        assertThat(PROVIDER.tokenRequests).isZero();
        assertThat(jdbc.queryForObject("SELECT count(*) FROM oauth_identities", Integer.class)).isZero();
        assertThat(roundTrip(provider).getResponse().getStatus()).isEqualTo(302);
    }
    static class ProviderFixture {
        final HttpServer server;
        final String origin;
        final RSAKey key;
        final ObjectMapper mapper=new ObjectMapper();
        volatile String nonce;
        volatile String challenge;
        volatile boolean invalidNonce;
        volatile boolean verified=true;
        volatile boolean primary=true;
        volatile String googleEmail="google-fixture@gmail.com";
        volatile String githubEmail="github-private@example.com";
        volatile String googleHostedDomain;
        volatile String googleUserinfoEmail;
        volatile int tokenRequests;
        ProviderFixture() {
            try {
                key=new RSAKeyGenerator(2048).keyID("fixture-key").generate();
                server=HttpServer.create(new InetSocketAddress("127.0.0.1",0),0);
                origin="http://127.0.0.1:"+server.getAddress().getPort();
                server.createContext("/",this::handle); server.start();
            } catch(Exception ex) { throw new IllegalStateException(ex); }
        }
        static Map<String,String> parameters(String query) {
            Map<String,String> result=new LinkedHashMap<>();
            for(String part:query.split("&")) {
                var pair=part.split("=",2);
                result.put(URLDecoder.decode(pair[0],StandardCharsets.UTF_8),URLDecoder.decode(pair[1],StandardCharsets.UTF_8));
            }
            return result;
        }
        void handle(HttpExchange exchange) throws IOException {
            try {
                String path=exchange.getRequestURI().getPath(); Object payload;
                if(path.endsWith("/token")) {
                    tokenRequests++;
                    var form=parameters(new String(exchange.getRequestBody().readAllBytes(),StandardCharsets.UTF_8));
                    String actualChallenge=Base64.getUrlEncoder().withoutPadding().encodeToString(MessageDigest.getInstance("SHA-256")
                            .digest(form.get("code_verifier").getBytes(StandardCharsets.US_ASCII)));
                    if(!actualChallenge.equals(challenge) || !"fixture-code".equals(form.get("code"))) throw new IllegalArgumentException("Bad PKCE exchange");
                    var tokens=new LinkedHashMap<String,Object>();
                    tokens.put("access_token","fixture-access-token"); tokens.put("token_type","Bearer"); tokens.put("expires_in",300);
                    if(path.startsWith("/google")) {
                        var claims=new JWTClaimsSet.Builder().issuer(origin).subject("google-fixture-sub")
                                .audience("test-google-client").issueTime(new Date()).expirationTime(Date.from(Instant.now().plusSeconds(300)))
                                .claim("nonce",invalidNonce ? "wrong-nonce" : nonce).claim("email",googleEmail)
                                .claim("email_verified",verified);
                        if (googleHostedDomain != null) claims.claim("hd",googleHostedDomain);
                        var jwt=new SignedJWT(new JWSHeader.Builder(JWSAlgorithm.RS256).keyID(key.getKeyID()).build(),claims.build());
                        jwt.sign(new RSASSASigner(key)); tokens.put("id_token",jwt.serialize()); tokens.put("scope","openid email profile");
                    } else tokens.put("scope","read:user user:email");
                    payload=tokens;
                } else if(path.equals("/jwks")) payload=new JWKSet(key.toPublicJWK()).toJSONObject();
                else if(path.equals("/google/user")) payload=Map.of("sub","google-fixture-sub","email",googleUserinfoEmail == null ? googleEmail : googleUserinfoEmail,"email_verified",verified);
                else if(path.equals("/github/user")) payload=Map.of("id",987654,"login","mutable-name");
                else if(path.equals("/github/emails")) payload=List.of(Map.of("email",githubEmail,"primary",primary,"verified",verified));
                else { exchange.sendResponseHeaders(404,-1); return; }
                byte[] body=mapper.writeValueAsBytes(payload);
                exchange.getResponseHeaders().set("Content-Type","application/json");
                exchange.sendResponseHeaders(200,body.length); exchange.getResponseBody().write(body);
            } catch(Exception ex) { exchange.sendResponseHeaders(400,-1); }
            finally { exchange.close(); }
        }
    }
}
