package com.gavix.aigames;
import static com.gavix.aigames.AiGameSource.*;

import java.net.URI;
import java.util.*;
import org.jsoup.Jsoup;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@Component
class Ai8GameSource implements AiGameSource {
    private final ObjectMapper json;
    Ai8GameSource(ObjectMapper json) {this.json=json;}
    public Parsed parse(String url,String html) {
        var doc=Jsoup.parse(html,url);
        if(URI.create(url).getPath().equals("/")) {
            var links=doc.select("a[data-id][href]").stream().map(a->a.absUrl("href"))
                    .filter(u->u.matches("https://ai8games\\.com/games/[a-z0-9_-]+/")).distinct().map(u->new Link("DETAIL",u)).toList();
            if(links.isEmpty()) throw new AiGameFetcher.Failure("AI_SOURCE_MARKUP_CHANGED",0);
            return new Parsed(List.of(),links,0);
        }
        for(var script:doc.select("script[type=application/ld+json]")) {
            JsonNode graph;
            try {graph=json.readTree(script.data()).path("@graph");} catch(RuntimeException ex) {continue;}
            for(var node:graph) if(node.path("@type").asText().equals("VideoGame")) {
                String play=node.path("sameAs").asText();
                if(!node.path("gamePlatform").asText().toLowerCase(Locale.ROOT).contains("browser") || !AiGameUrls.browserTarget(play))
                    return new Parsed(List.of(),List.of(),1);
                var root=doc.selectFirst("article.game[data-id]");
                if(root==null || !root.attr("data-id").matches("[a-z0-9_-]{1,200}"))throw new AiGameFetcher.Failure("AI_SOURCE_MARKUP_CHANGED",0);
                String creatorUrl=node.path("author").path("url").asText(null);
                try {if(creatorUrl!=null)AiGameUrls.checked(creatorUrl);} catch(RuntimeException e){creatorUrl=null;}
                String creator=text(node.path("author").path("name").asText(),200);
                // Some listings use their publisher as a fallback author. It is not a creator credit.
                if(Set.of("ai8games","tryaigame").contains(creator.toLowerCase(Locale.ROOT))) {creator="";creatorUrl=null;}
                List<String> models=new ArrayList<>();
                for(var dt:doc.select("dt"))if(dt.text().equalsIgnoreCase("Model") && dt.nextElementSibling()!=null)models.add(dt.nextElementSibling().text());
                var item=new Candidate("AI8GAMES",root.attr("data-id"),url,text(node.path("name").asText(),200),
                        creator,creatorUrl,AiGameUrls.canonical(play),
                        AiGameUrls.thumbnail(node.path("image").asText()),strings(node.path("genre")),labels(models),strings(node.path("inLanguage")),"UNKNOWN");
                if(item.title().isBlank())throw new AiGameFetcher.Failure("AI_SOURCE_MARKUP_CHANGED",0);
                return new Parsed(List.of(item),List.of(),0);
            }
        }
        throw new AiGameFetcher.Failure("AI_SOURCE_MARKUP_CHANGED",0);
    }
    private static List<String> strings(JsonNode node) {
        List<String> values=new ArrayList<>();if(node.isArray())node.forEach(v->values.add(v.asText()));else if(node.isTextual())values.add(node.asText());
        return labels(values);
    }
}
