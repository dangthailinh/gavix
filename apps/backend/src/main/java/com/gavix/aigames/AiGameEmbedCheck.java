package com.gavix.aigames;

import com.gavix.identity.AuthProperties;
import java.net.URI;
import java.util.*;
import org.springframework.stereotype.Component;

@Component
class AiGameEmbedCheck {
    record Result(String status,List<String> origins,String reason) {}
    private final AiGameFetcher fetcher; private final AiGameRobots robots; private final String platform;
    AiGameEmbedCheck(AiGameFetcher fetcher,AiGameRobots robots,AuthProperties auth) {this.fetcher=fetcher;this.robots=robots;platform=auth.origin();}
    Result check(String url) {
        List<String> origins=new ArrayList<>();String current=url;
        try {
            for(int hop=0;hop<5;hop++) {
                URI uri=AiGameUrls.checked(current);
                if(!externalHost(uri.getHost(),URI.create(platform).getHost()) || !AiGameUrls.browserTarget(current))return new Result("BLOCKED",List.of(),"AI_GAME_UNSAFE_URL");
                robots.requireAllowed(current);origins.add(AiGameUrls.origin(current));
                var r=fetcher.get(current,0,false);
                if(Set.of(301,302,303,307,308).contains(r.status())) {current=uri.resolve(r.header("location")).toString();continue;}
                if(r.status()!=200)return new Result("ERROR",List.of(),"AI_GAME_HTTP_"+r.status());
                if(!r.header("content-type").toLowerCase(Locale.ROOT).startsWith("text/html"))return new Result("BLOCKED",List.of(),"AI_GAME_NOT_HTML");
                if(!allows(r.headers(),platform,current))return new Result("BLOCKED",List.of(),"AI_GAME_FRAME_DENIED");
                return new Result("CANDIDATE",origins.stream().distinct().toList(),"AI_GAME_MANUAL_PLAY_REQUIRED");
            }
            return new Result("ERROR",List.of(),"AI_GAME_REDIRECT_LIMIT");
        } catch(AiGameFetcher.Failure ex) {if(ex.retrySeconds>0)throw ex;return new Result("ERROR",List.of(),ex.code);}
    }
    static boolean externalHost(String target,String platform) {
        return !target.equalsIgnoreCase(platform) && !target.toLowerCase(Locale.ROOT).endsWith("."+platform.toLowerCase(Locale.ROOT))
                && !platform.toLowerCase(Locale.ROOT).endsWith("."+target.toLowerCase(Locale.ROOT));
    }
    static boolean allows(Map<String,List<String>> headers,String platform,String target) {
        boolean ancestors=false;
        for(String policy:headers.getOrDefault("content-security-policy",List.of())) {
            // Multiple policies are all enforced. Ambiguous/comma-separated directives fail closed.
            if(policy.contains(",") && policy.toLowerCase(Locale.ROOT).contains("frame-ancestors"))return false;
            for(String directive:policy.split(";")) {
                String[] parts=directive.strip().split("\\s+",2);
                if(!parts[0].equalsIgnoreCase("frame-ancestors"))continue;
                if(parts.length<2)return false;
                ancestors=true;boolean matches=false;
                for(String token:parts[1].strip().split("\\s+")) {
                    if(token.equals("'none'"))return false;
                    if(token.equals("*") || token.equals("https:") && platform.startsWith("https:"))matches=true;
                    if(token.equals("'self'") && originOf(platform).equals(originOf(target)))matches=true;
                    if(token.replaceAll("/$","").equals(originOf(platform)))matches=true;
                    if(token.startsWith("https://*.")) {
                        String suffix=token.substring(10);URI p=URI.create(platform);
                        if(p.getScheme().equals("https") && p.getPort()==-1 && p.getHost().endsWith("."+suffix))matches=true;
                    }
                }
                if(!matches)return false;
            }
        }
        if(ancestors)return true;
        return headers.getOrDefault("x-frame-options",List.of()).stream().allMatch(String::isBlank);
    }
    private static String originOf(String value) {URI u=URI.create(value);return u.getScheme()+"://"+u.getHost()+(u.getPort()==-1?"":":"+u.getPort());}
}
