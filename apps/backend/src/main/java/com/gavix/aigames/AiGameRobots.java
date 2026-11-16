package com.gavix.aigames;

import java.net.URI;
import java.time.Instant;
import java.util.*;
import java.util.regex.Pattern;
import org.springframework.stereotype.Component;

@Component
class AiGameRobots {
    private record Cached(String body,Instant until) {}
    private final Map<String,Cached> cache=new java.util.concurrent.ConcurrentHashMap<>();
    private final AiGameFetcher fetcher;
    AiGameRobots(AiGameFetcher fetcher) {this.fetcher=fetcher;}
    void requireAllowed(String url) {
        URI uri=AiGameUrls.checked(url); String origin=AiGameUrls.origin(url),path=uri.getPath();
        if(uri.getHost().equals("tryaigame.com") && path.contains("/fragments/")
                || uri.getHost().equals("ai8games.com") && (path.startsWith("/api/") || path.startsWith("/admin")))
            throw new AiGameFetcher.Failure("AI_ROBOTS_DENIED",0);
        Cached rules=cache.get(origin);
        if(rules==null || rules.until().isBefore(Instant.now())) {
            var r=fetcher.robots(origin+"/robots.txt");
            if(r.status()!=404 && (r.status()<200 || r.status()>=300)) throw new AiGameFetcher.Failure("AI_ROBOTS_UNAVAILABLE",30);
            rules=new Cached(r.status()==404?"":r.body(),Instant.now().plusSeconds(900));
            if(cache.size()>1024) cache.clear(); cache.put(origin,rules);
        }
        if(!allows(rules.body(),uri.getRawPath()+(uri.getRawQuery()==null?"":"?"+uri.getRawQuery())))
            throw new AiGameFetcher.Failure("AI_ROBOTS_DENIED",0);
    }
    static boolean allows(String text,String path) {
        record Rule(boolean allow,String path) {}
        Map<String,List<Rule>> groups=new HashMap<>(); List<String> agents=new ArrayList<>();boolean hadRule=false;
        for(String raw:text.split("\\R")) {
            String line=raw.split("#",2)[0].strip();int colon=line.indexOf(':');if(colon<0)continue;
            String key=line.substring(0,colon).strip().toLowerCase(Locale.ROOT),value=line.substring(colon+1).strip();
            if(key.equals("user-agent")) {if(hadRule){agents.clear();hadRule=false;}agents.add(value.toLowerCase(Locale.ROOT));}
            else if(key.equals("allow") || key.equals("disallow")) {
                hadRule=true;if(value.isEmpty())continue;
                for(String agent:agents) groups.computeIfAbsent(agent,k->new ArrayList<>()).add(new Rule(key.equals("allow"),value));
            }
        }
        int specificity=groups.keySet().stream().filter(k->!k.equals("*") && "gavix-gamecatalog".contains(k)).mapToInt(String::length).max().orElse(0);
        int best=-1; boolean allowed=true;
        for(var entry:groups.entrySet()) {
            if(specificity==0?!entry.getKey().equals("*"):entry.getKey().length()!=specificity || !"gavix-gamecatalog".contains(entry.getKey()))continue;
            for(var rule:entry.getValue()) {
                String pattern=rule.path();boolean end=pattern.endsWith("$");if(end)pattern=pattern.substring(0,pattern.length()-1);
                String regex="^"+String.join(".*",Arrays.stream(pattern.split("\\*",-1)).map(Pattern::quote).toList())+(end?"$":"");
                int size=pattern.replace("*","").length();
                if(Pattern.compile(regex).matcher(path).find() && (size>best || size==best && rule.allow())) {best=size;allowed=rule.allow();}
            }
        }
        return allowed;
    }
}
