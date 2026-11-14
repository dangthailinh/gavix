package com.gavix.games;

import com.gavix.shared.ApiException;
import java.io.InputStream;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.*;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

final class GoogleDriveStorage implements GameStorage {
    private final DriveProperties config;
    private final ObjectMapper json;
    private final String browserOrigin;
    private final HttpClient client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10))
            .followRedirects(HttpClient.Redirect.NEVER).build();
    private final URI api;
    private final URI upload;
    private final URI tokenEndpoint;
    private String accessToken;
    private Instant tokenUntil = Instant.EPOCH;

    GoogleDriveStorage(DriveProperties config, ObjectMapper json, String browserOrigin) {
        this(config, json, browserOrigin, URI.create("https://www.googleapis.com/drive/v3/"),
                URI.create("https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable"),
                URI.create("https://oauth2.googleapis.com/token"));
    }
    // Package-private endpoints allow local protocol fixtures, never environment-configured URLs.
    GoogleDriveStorage(DriveProperties config, ObjectMapper json, String browserOrigin, URI api, URI upload, URI tokenEndpoint) {
        this.config = config; this.json = json; this.api = api; this.upload = upload; this.tokenEndpoint = tokenEndpoint;
        this.browserOrigin = browserOrigin;
    }
    static void validateUploadUrl(String url) {
        try {
            URI uri = URI.create(url);
            if (!"https".equals(uri.getScheme()) || !"www.googleapis.com".equals(uri.getHost())
                    || uri.getPort() != -1 || uri.getRawUserInfo() != null || uri.getFragment() != null
                    || !"/upload/drive/v3/files".equals(uri.getPath()) || uri.getRawQuery() == null
                    || !uri.getRawQuery().contains("upload_id=")) throw new IllegalArgumentException();
        } catch (IllegalArgumentException ex) { throw new ApiException(503, "DRIVE_INVALID_UPLOAD_SESSION"); }
    }
    private synchronized String token() {
        if (!config.enabled()) throw new ApiException(503, "DRIVE_DISABLED");
        if (accessToken != null && Instant.now().isBefore(tokenUntil)) return accessToken;
        String form = "grant_type=refresh_token&client_id=" + encode(config.clientId())
                + "&client_secret=" + encode(config.clientSecret()) + "&refresh_token=" + encode(config.refreshToken());
        var response = send(HttpRequest.newBuilder(tokenEndpoint).timeout(Duration.ofSeconds(30))
                .header("Content-Type", "application/x-www-form-urlencoded")
                .POST(HttpRequest.BodyPublishers.ofString(form)).build(), HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() != 200) throw new ApiException(503, "DRIVE_AUTH_UNAVAILABLE");
        var data = json.readTree(response.body());
        accessToken = data.path("access_token").asText();
        if (accessToken.isBlank()) throw new ApiException(503, "DRIVE_AUTH_UNAVAILABLE");
        tokenUntil = Instant.now().plusSeconds(Math.max(0, data.path("expires_in").asLong() - 60));
        return accessToken;
    }
    private static String encode(String value) { return URLEncoder.encode(value, StandardCharsets.UTF_8); }
    private String id(String id) {
        if (!id.matches("[A-Za-z0-9_-]{1,200}")) throw new ApiException(503, "DRIVE_INVALID_FILE_ID");
        return id;
    }
    private HttpRequest.Builder request(URI uri) {
        return HttpRequest.newBuilder(uri).timeout(Duration.ofSeconds(30)).header("Authorization", "Bearer " + token());
    }
    private <T> HttpResponse<T> send(HttpRequest request, HttpResponse.BodyHandler<T> handler) {
        try { return client.send(request, handler); }
        catch (InterruptedException ex) { Thread.currentThread().interrupt(); throw new ApiException(503, "DRIVE_UNAVAILABLE"); }
        catch (java.io.IOException ex) { throw new ApiException(503, "DRIVE_UNAVAILABLE"); }
    }
    private JsonNode call(String method, String path, Object body, boolean allowMissing) {
        var builder = request(api.resolve(path));
        var publisher = body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(json.writeValueAsString(body));
        if (body != null) builder.header("Content-Type", "application/json");
        var response = send(builder.method(method, publisher).build(), HttpResponse.BodyHandlers.ofString());
        if (allowMissing && response.statusCode() == 404) return json.createObjectNode();
        if (response.statusCode() == 404) throw new ApiException(409, "DRIVE_FILE_NOT_READY");
        if (response.statusCode() < 200 || response.statusCode() >= 300) throw new ApiException(503, "DRIVE_UNAVAILABLE");
        return response.body().isBlank() ? json.createObjectNode() : json.readTree(response.body());
    }
    @Override public String allocateId() {
        return id(call("GET", "files/generateIds?count=1&space=drive&type=files", null, false).path("ids").path(0).asText());
    }
    private JsonNode metadata(String fileId) {
        return call("GET", "files/" + id(fileId) + "?fields=" + encode("id,mimeType,size,sha256Checksum,trashed,ownedByMe,parents,permissions(id,type,role),resourceKey"), null, false);
    }
    private boolean sharing(JsonNode file, boolean allowPublic) {
        boolean publicRead = false;
        if (!file.path("ownedByMe").asBoolean() || file.path("trashed").asBoolean() || !file.has("permissions"))
            throw new ApiException(409, "DRIVE_FILE_UNSAFE");
        for (JsonNode permission : file.path("permissions")) {
            if ("user".equals(permission.path("type").asText()) && "owner".equals(permission.path("role").asText())) continue;
            if (allowPublic && "anyone".equals(permission.path("type").asText()) && "reader".equals(permission.path("role").asText())) publicRead = true;
            else throw new ApiException(409, "DRIVE_FILE_UNSAFE");
        }
        return publicRead;
    }
    @Override public String begin(String fileId, UUID releaseId, long bytes) {
        var folder = metadata(config.folderId());
        sharing(folder, false);
        if (!"application/vnd.google-apps.folder".equals(folder.path("mimeType").asText()))
            throw new ApiException(409, "DRIVE_FOLDER_UNSAFE");
        var data = Map.of("id", id(fileId), "name", releaseId + ".zip", "mimeType", "application/zip",
                "parents", List.of(config.folderId()), "appProperties", Map.of("gavixRelease", releaseId.toString()));
        var response = send(request(upload).header("Content-Type", "application/json")
                // Drive binds final-upload CORS responses to the session's initiating Origin.
                // This is the validated operator setting, never a client-supplied header/body.
                .header("Origin", browserOrigin)
                .header("X-Upload-Content-Type", "application/zip").header("X-Upload-Content-Length", Long.toString(bytes))
                .POST(HttpRequest.BodyPublishers.ofString(json.writeValueAsString(data))).build(), HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() != 200) throw new ApiException(503, "DRIVE_UPLOAD_UNAVAILABLE");
        String location = response.headers().firstValue("Location").orElse("");
        validateUploadUrl(location);
        return location;
    }
    @Override public FileInfo inspect(String fileId) {
        var file = metadata(fileId);
        boolean shared = sharing(file, true);
        if (!"application/zip".equals(file.path("mimeType").asText())
                || !file.path("parents").toString().equals(json.writeValueAsString(List.of(config.folderId()))))
            throw new ApiException(409, "DRIVE_FILE_UNSAFE");
        return new FileInfo(file.path("size").asLong(), file.path("sha256Checksum").asText(), shared);
    }
    @Override public InputStream open(String fileId) {
        var response = send(request(api.resolve("files/" + id(fileId) + "?alt=media")).GET().build(), HttpResponse.BodyHandlers.ofInputStream());
        if (response.statusCode() != 200) {
            try { response.body().close(); } catch (java.io.IOException ignored) { }
            throw new ApiException(503, "DRIVE_UNAVAILABLE");
        }
        return response.body();
    }
    @Override public void publish(String fileId) {
        if (!inspect(fileId).publicRead()) call("POST", "files/" + id(fileId) + "/permissions",
                Map.of("type", "anyone", "role", "reader", "allowFileDiscovery", false), false);
    }
    @Override public void delete(String fileId) { call("DELETE", "files/" + id(fileId), null, true); }
    @Override public String downloadPage(String fileId) {
        var file = metadata(fileId);
        if (!sharing(file, true)) throw new ApiException(409, "DOWNLOAD_UNAVAILABLE");
        String key = file.path("resourceKey").asText("");
        return "https://drive.google.com/file/d/" + id(fileId) + "/view" + (key.isBlank() ? "" : "?resourcekey=" + encode(key));
    }
}
