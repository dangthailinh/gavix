package com.gavix.aigames;
import static com.gavix.aigames.AiGameSource.*;

import java.util.*;
import org.jsoup.Jsoup;
import org.springframework.stereotype.Component;

@Component
class TryAiGameSource implements AiGameSource {
    public Parsed parse(String url,String html) {
        var doc=Jsoup.parse(html,url); List<Candidate> games=new ArrayList<>(); List<Link> links=new ArrayList<>();int excluded=0;
        if(java.net.URI.create(url).getPath().equals("/")) {
            for(String model:List.of("claude","gpt","gemini","deepseek"))
                links.add(new Link("CATALOG","https://tryaigame.com/made-with/"+model+"/"));
        }
        var cards=doc.select("[data-gid]");
        if(cards.isEmpty() && !java.net.URI.create(url).getPath().equals("/")) throw new AiGameFetcher.Failure("AI_SOURCE_MARKUP_CHANGED",0);
        Set<String> seen=new HashSet<>();
        for(var card:cards) {
            String id=card.attr("data-gid");if(!id.matches("[a-z0-9_-]{1,200}") || !seen.add(id))continue;
            var play=card.select(".rk__side a.btn:not([data-open])").stream()
                    .filter(a->a.text().matches("(?i)^play(?:\\s.*)?$")).findFirst().orElse(null);
            if(play==null || !AiGameUrls.browserTarget(play.absUrl("href"))) {excluded++;continue;}
            var title=card.selectFirst("h3");var author=card.selectFirst(".via__who");var cover=card.selectFirst("img");
            if(title==null || author==null)throw new AiGameFetcher.Failure("AI_SOURCE_MARKUP_CHANGED",0);
            String side=card.select(".rk__side").text().toLowerCase(Locale.ROOT);
            String access="UNKNOWN";
            if(side.contains("free"))access="FREE";
            if(side.matches(".*(?:sign.in|login|account required).*" ) && !side.matches(".*(?:no sign.in|no login|no account).*"))access="LOGIN";
            games.add(new Candidate("TRYAIGAME",id,url.split("#")[0]+"#"+id,text(title.text(),200),text(author.text(),200),null,
                    AiGameUrls.canonical(play.absUrl("href")),cover==null?null:AiGameUrls.thumbnail(cover.absUrl("src")),List.of(),
                    labels(card.select(".ctags .chip").eachText()),List.of(),access));
        }
        return new Parsed(games,links,excluded);
    }
}
