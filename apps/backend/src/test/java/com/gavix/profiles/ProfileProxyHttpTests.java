package com.gavix.profiles;

import com.gavix.PostgresTestSupport;
import com.gavix.identity.api.AuthDtos;
import com.gavix.identity.application.IdentityService;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.net.*;
import java.net.http.*;
import java.nio.file.*;
import java.time.Duration;
import java.util.*;
import javax.imageio.ImageIO;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.testcontainers.Testcontainers;
import org.testcontainers.containers.GenericContainer;
import org.testcontainers.containers.wait.strategy.Wait;
import org.testcontainers.images.builder.Transferable;
import org.testcontainers.utility.DockerImageName;
import tools.jackson.databind.ObjectMapper;
import static org.assertj.core.api.Assertions.*;

/** Real cookie/login/CSRF/upload/logout HTTP through both committed Nginx configurations.
 * Only Turnstile is replaced in test source; the application has no test authentication route. */
@SpringBootTest(webEnvironment=SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class ProfileProxyHttpTests extends PostgresTestSupport {
    @LocalServerPort int port;
    @Autowired ObjectMapper json;
    @Autowired IdentityService identity;
    @MockitoBean com.gavix.identity.infrastructure.TurnstileClient turnstile;
    static final String NGINX="nginx:stable-alpine@sha256:583b7f2fce1cdb8da5ad5c39ebd3c33b98b87d493190e548bdee1fa8c619c311";

    @ParameterizedTest @ValueSource(strings={"nginx.conf","server.conf"})
    void profileUploadsAndSessionRevocationWorkThroughActualProxy(String name) throws Exception {
        Testcontainers.exposeHostPorts(port);
        String config=Files.readString(Path.of("../../infra/proxy",name))
                .replace("api:8080","host.testcontainers.internal:"+port).replace("web:3000","host.testcontainers.internal:"+port)
                // Testcontainers exposes its host tunnel through /etc/hosts, not Docker service DNS.
                .replace(" resolve;",";").replace("worker_processes auto;","worker_processes 1;");
        try(var proxy=new GenericContainer<>(DockerImageName.parse(NGINX)).withExposedPorts(8080)
                .withCopyToContainer(Transferable.of(config),"/etc/nginx/nginx.conf")
                .withCreateContainerCmdModifier(cmd->cmd.getHostConfig().withMemory(128*1024*1024L).withNanoCPUs(1_000_000_000L))
                .waitingFor(Wait.forHttp("/api/v1/auth/session").forStatusCode(200))) {
            proxy.start();
            String origin="http://"+proxy.getHost()+":"+proxy.getMappedPort(8080);
            var cookies=new CookieManager(null,CookiePolicy.ACCEPT_ALL);
            var client=HttpClient.newBuilder().cookieHandler(cookies).connectTimeout(Duration.ofSeconds(10)).build();
            String suffix=UUID.randomUUID().toString().replace("-","").substring(0,12);
            String email="proxy_"+suffix+"@example.test",password="A private test passphrase 804!";
            identity.register(new AuthDtos.Registration(email,password,"proxy_"+suffix,"vi"));
            String csrf=csrf(client,origin);
            var login=send(client,origin,"POST","/auth/sessions",json.writeValueAsBytes(Map.of("email",email,"password",password)),"application/json",csrf,null);
            assertThat(login.statusCode()).as(new String(login.body())).isEqualTo(200);
            assertThat(cookies.getCookieStore().getCookies()).anyMatch(c->c.getName().equals("GAVIX_SESSION") && c.isHttpOnly());
            csrf=csrf(client,origin);
            var settings=send(client,origin,"GET","/me/profile-settings",null,null,null,null);
            assertThat(settings.statusCode()).isEqualTo(200);
            String etag=settings.headers().firstValue("ETag").orElseThrow();
            // Incompressible valid PNG deliberately exceeds the general 1 MiB proxy limit.
            var image=new BufferedImage(700,700,BufferedImage.TYPE_INT_RGB);var random=new Random(42);
            for(int y=0;y<700;y++)for(int x=0;x<700;x++)image.setRGB(x,y,random.nextInt(0x1000000));
            var output=new ByteArrayOutputStream();ImageIO.write(image,"png",output);byte[] bytes=output.toByteArray();
            assertThat(bytes.length).isBetween(1024*1024+1,2*1024*1024);
            assertThat(send(client,origin,"PUT","/me/profile-media/avatar",bytes,"image/png",null,etag).statusCode()).isEqualTo(403);
            var uploaded=send(client,origin,"PUT","/me/profile-media/avatar",bytes,"image/png",csrf,etag);
            assertThat(uploaded.statusCode()).as(new String(uploaded.body())).isEqualTo(200);
            assertThat(uploaded.headers().firstValue("cache-control")).hasValue("no-store");
            String url=json.readTree(uploaded.body()).get("avatarUrl").asText();
            var avatar=client.send(HttpRequest.newBuilder(URI.create(origin+url)).GET().build(),HttpResponse.BodyHandlers.ofByteArray());
            assertThat(avatar.statusCode()).isEqualTo(200);assertThat(ImageIO.read(new java.io.ByteArrayInputStream(avatar.body())).getWidth()).isEqualTo(700);
            assertThat(avatar.headers().firstValue("X-Content-Type-Options")).hasValue("nosniff");
            assertThat(send(client,origin,"PUT","/me/profile-media/avatar",bytes,"image/png",csrf,etag).statusCode()).isEqualTo(412);
            String current=uploaded.headers().firstValue("ETag").orElseThrow();
            assertThat(send(client,origin,"PUT","/me/profile-media/banner",new byte[2*1024*1024+1],"image/png",csrf,current).statusCode()).isEqualTo(413);
            var removed=send(client,origin,"DELETE","/me/profile-media/avatar",null,null,csrf,current);
            assertThat(removed.statusCode()).isEqualTo(200);
            assertThat(client.send(HttpRequest.newBuilder(URI.create(origin+url)).GET().build(),HttpResponse.BodyHandlers.ofString()).statusCode()).isEqualTo(404);
            assertThat(send(client,origin,"DELETE","/auth/session",null,null,csrf,null).statusCode()).isEqualTo(204);
            assertThat(send(client,origin,"GET","/me/profile-settings",null,null,null,null).statusCode()).isEqualTo(401);
            assertThat(send(client,origin,"PUT","/me/profile-media/avatar",bytes,"image/png",csrf,current).statusCode()).isIn(401,403);
        }
    }
    String csrf(HttpClient client,String origin) throws Exception {
        var response=send(client,origin,"GET","/auth/csrf",null,null,null,null);
        assertThat(response.statusCode()).isEqualTo(200);return json.readTree(response.body()).get("token").asText();
    }
    HttpResponse<byte[]> send(HttpClient client,String origin,String method,String path,byte[] body,String mime,String csrf,String match) throws Exception {
        var request=HttpRequest.newBuilder(URI.create(origin+"/api/v1"+path)).timeout(Duration.ofSeconds(20));
        if(!method.equals("GET"))request.header("Origin","http://localhost:8080");
        if(csrf!=null)request.header("X-CSRF-TOKEN",csrf);
        if(match!=null)request.header("If-Match",match);
        if(mime!=null)request.header("Content-Type",mime);
        if(path.equals("/auth/sessions"))request.header("X-Turnstile-Token",UUID.randomUUID().toString());
        return client.send(request.method(method,body==null?HttpRequest.BodyPublishers.noBody():HttpRequest.BodyPublishers.ofByteArray(body)).build(),HttpResponse.BodyHandlers.ofByteArray());
    }
}
