package com.gavix.documentation;

import java.io.IOException;
import java.util.Properties;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

/** Serves the canonical contract and locally packaged Swagger UI, without generating a second spec. */
@RestController
@ConditionalOnProperty(name = "gavix.docs.enabled", havingValue = "true")
public class SwaggerUiController {
    private final String webjarRoot;

    public SwaggerUiController() throws IOException {
        var metadata = new Properties();
        try (var stream = new ClassPathResource("META-INF/maven/org.webjars/swagger-ui/pom.properties").getInputStream()) {
            metadata.load(stream);
        }
        webjarRoot = "META-INF/resources/webjars/swagger-ui/" + metadata.getProperty("version") + "/";
        if (!new ClassPathResource("openapi/openapi.yaml").exists()) {
            throw new IllegalStateException("Canonical OpenAPI contract is missing from the backend artifact");
        }
    }

    @GetMapping({"/swagger-ui", "/swagger-ui/", "/swagger-ui.html"})
    ResponseEntity<Void> redirect() {
        return ResponseEntity.status(HttpStatus.FOUND).header("Location", "/swagger-ui/index.html").build();
    }

    @GetMapping(value = "/swagger-ui/index.html", produces = MediaType.TEXT_HTML_VALUE)
    ResponseEntity<Resource> index() {
        return ResponseEntity.ok()
                .header("Content-Security-Policy", "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; "
                        + "img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'")
                .body(new ClassPathResource("api-docs/index.html"));
    }

    @GetMapping("/swagger-ui/{asset}")
    ResponseEntity<Resource> asset(@PathVariable String asset) {
        return switch (asset) {
            case "swagger-initializer.js" -> resource("api-docs/" + asset, "text/javascript");
            case "swagger-ui-bundle.js" -> resource(webjarRoot + asset, "text/javascript");
            case "swagger-ui.css" -> resource(webjarRoot + asset, "text/css");
            case "favicon-32x32.png" -> resource(webjarRoot + asset, "image/png");
            default -> throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        };
    }

    @GetMapping(value = "/v3/api-docs.yaml", produces = "application/yaml")
    Resource specification() {
        return new ClassPathResource("openapi/openapi.yaml");
    }

    private ResponseEntity<Resource> resource(String path, String contentType) {
        return ResponseEntity.ok().contentType(MediaType.parseMediaType(contentType)).body(new ClassPathResource(path));
    }
}
