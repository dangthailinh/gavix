package com.gavix.aigames;

import jakarta.annotation.PreDestroy;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.time.*;
import java.util.*;
import java.util.concurrent.*;
import org.apache.hc.client5.http.DnsResolver;
import org.apache.hc.client5.http.classic.methods.HttpGet;
import org.apache.hc.client5.http.config.ConnectionConfig;
import org.apache.hc.client5.http.config.RequestConfig;
import org.apache.hc.client5.http.impl.classic.CloseableHttpClient;
import org.apache.hc.client5.http.impl.classic.HttpClients;
import org.apache.hc.client5.http.impl.io.PoolingHttpClientConnectionManagerBuilder;
import org.apache.hc.core5.util.Timeout;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/** No cookies, credentials, proxies, automatic redirects, or execution of remote code. */
@Component
class AiGameFetcher {
    record Response(URI uri,int status,Map<String,List<String>> headers,String body) {
        String header(String name) { return String.join(",",headers.getOrDefault(name,List.of())); }
    }
    static class Failure extends RuntimeException {
        final String code; final int retrySeconds;
        Failure(String code,int retrySeconds) { super(code); this.code=code;this.retrySeconds=retrySeconds; }
    }
    private final JdbcTemplate db;
    private final CloseableHttpClient http;
    private final ScheduledExecutorService deadlines=Executors.newSingleThreadScheduledExecutor(r->{var t=new Thread(r,"ai-fetch-deadline");t.setDaemon(true);return t;});
    AiGameFetcher(JdbcTemplate db) {
        this.db=db;
        var pool=PoolingHttpClientConnectionManagerBuilder.create().setMaxConnTotal(3).setMaxConnPerRoute(1)
                .setDefaultConnectionConfig(ConnectionConfig.custom().setConnectTimeout(Timeout.ofSeconds(5)).setSocketTimeout(Timeout.ofSeconds(15)).build())
                .setDnsResolver(new DnsResolver() {
                    public InetAddress[] resolve(String host) throws UnknownHostException {
                        var addresses=InetAddress.getAllByName(host);
                        if(addresses.length==0 || Arrays.stream(addresses).anyMatch(a->!AiGameUrls.publicAddress(a)))
                            throw new UnknownHostException("Non-public destination");
                        return addresses; // These exact addresses are used for the socket; no second DNS lookup.
                    }
                    public String resolveCanonicalHostname(String host) { return host; }
                }).build();
        http=HttpClients.custom().setConnectionManager(pool).disableRedirectHandling().disableAutomaticRetries()
                .disableCookieManagement().setUserAgent("GAVIX-GameCatalog/1.0 (public browser game metadata)")
                .setDefaultRequestConfig(RequestConfig.custom().setConnectionRequestTimeout(Timeout.ofSeconds(5))
                        .setResponseTimeout(Timeout.ofSeconds(15)).build()).build();
    }
    Response get(String value,int limit,boolean bodyRequired) {
        return get(value,limit,bodyRequired,false);
    }
    Response robots(String value) {
        return get(value,256*1024,true,true);
    }
    private Response get(String value,int limit,boolean bodyRequired,boolean plainTextOnly) {
        URI uri=AiGameUrls.checked(value);
        reserve(uri.getHost());
        var request=new HttpGet(uri);
        request.setHeader("Accept","text/html,text/plain,application/xhtml+xml;q=0.9");
        var deadline=deadlines.schedule(request::cancel,25,TimeUnit.SECONDS);
        org.apache.hc.core5.http.ClassicHttpResponse response=null;
        try {
                response=http.executeOpen(null,request,null);
                Map<String,List<String>> headers=new HashMap<>();
                for(var h:response.getHeaders()) headers.computeIfAbsent(h.getName().toLowerCase(Locale.ROOT),k->new ArrayList<>()).add(h.getValue());
                int status=response.getCode();
                if(status==429 || status==503) {
                    int delay=retryAfter(headers.getOrDefault("retry-after",List.of("30")).getFirst());
                    db.update("UPDATE ai_game_fetch_limits SET next_request_at=GREATEST(next_request_at,now()+(? * interval '1 second')) WHERE host=?",delay,uri.getHost());
                    throw new Failure("AI_SOURCE_RATE_LIMITED",delay);
                }
                String body="";
                if(bodyRequired && status>=200 && status<300 && response.getEntity()!=null) {
                    String type=headers.getOrDefault("content-type",List.of("")).getFirst().toLowerCase(Locale.ROOT);
                    // Static SPA hosts often return the entire game for a missing robots.txt.
                    // This is not a robots file; never download that executable fallback.
                    if(plainTextOnly && (type.startsWith("text/html") || type.startsWith("application/xhtml+xml"))) {
                        request.cancel();return new Response(uri,status,headers,"");
                    }
                    if(!type.startsWith("text/") && !type.startsWith("application/xhtml+xml")) throw new Failure("AI_SOURCE_CONTENT_TYPE",0);
                    byte[] bytes=response.getEntity().getContent().readNBytes(limit+1);
                    if(bytes.length>limit) throw new Failure("AI_SOURCE_TOO_LARGE",0);
                    body=new String(bytes,StandardCharsets.UTF_8);
                } else request.cancel(); // Do not download a game's executable response body or drain a large redirect.
                return new Response(uri,status,headers,body);
        } catch(Failure e) { throw e; }
        catch(Exception e) { throw new Failure("AI_SOURCE_UNREACHABLE",30); }
        finally {
            // Cancel before closing: stream/response close must never drain an unbounded body.
            request.cancel();deadline.cancel(false);
            if(response!=null)try {response.close();}catch(IOException ignored) { /* cancelled socket */ }
        }
    }
    private void reserve(String host) {
        Instant slot=db.queryForObject("""
            INSERT INTO ai_game_fetch_limits(host,next_request_at) VALUES (?,now()+interval '1 second')
            ON CONFLICT(host) DO UPDATE SET next_request_at=GREATEST(now(),ai_game_fetch_limits.next_request_at)+interval '1 second'
            RETURNING next_request_at-interval '1 second'
            """,(r,n)->r.getTimestamp(1).toInstant(),host);
        long wait=Duration.between(Instant.now(),slot).toMillis();
        if(wait>2000) throw new Failure("AI_SOURCE_RATE_LIMITED",(int)Math.min(3600,wait/1000+1));
        if(wait>0) try { Thread.sleep(wait); } catch(InterruptedException e) {Thread.currentThread().interrupt();throw new Failure("AI_SOURCE_INTERRUPTED",5);}
    }
    static int retryAfter(String value) {
        try { return Math.max(1,Math.min(3600,Integer.parseInt(value.trim()))); }
        catch(NumberFormatException e) {
            try {return (int)Math.max(1,Math.min(3600,Duration.between(Instant.now(),ZonedDateTime.parse(value,java.time.format.DateTimeFormatter.RFC_1123_DATE_TIME).toInstant()).toSeconds()));}
            catch(RuntimeException ignored) {return 30;}
        }
    }
    @PreDestroy void close() throws IOException { deadlines.shutdownNow();http.close(); }
}
