package com.gavix.aigames;

import java.net.URI;
import java.util.Optional;
import org.jsoup.Jsoup;

/** Reads the creator's published HTML5 player, never arbitrary iframes or script code. */
final class AiGameEmbedResolver {
    private AiGameEmbedResolver() {}

    static Optional<String> creatorPlayerPath(String url) {
        URI uri=AiGameUrls.checked(url);
        if(uri.getHost().equals("cruisingbones.com") && uri.getPath().equals("/"))return Optional.of("/play/");
        if(uri.getHost().equals("chronos.chrono-cards.workers.dev") && uri.getPath().equals("/"))return Optional.of("/play/");
        if(uri.getHost().equals("pokeable.app") && uri.getPath().equals("/games/frostfall"))return Optional.of("/builds/frostfall/game.html");
        return Optional.empty();
    }

    static Optional<String> creatorPlayer(String url,String html) {
        var path=creatorPlayerPath(url);
        if(path.isEmpty())return Optional.empty();
        URI source=AiGameUrls.checked(url);
        for(var anchor:Jsoup.parse(html,url).select("a[href]")) {
            try {
                String candidate=source.resolve(anchor.attr("href")).toString();
                URI target=AiGameUrls.checked(candidate);
                if(AiGameUrls.origin(candidate).equals(AiGameUrls.origin(url)) && target.getPath().equals(path.get()))
                    return Optional.of(AiGameUrls.canonical(candidate));
            } catch(RuntimeException ignored) { /* Ignore malformed/unrelated links. */ }
        }
        return Optional.empty();
    }

    static boolean itchPage(String url) {
        URI uri=AiGameUrls.checked(url);
        return uri.getHost().matches("[a-z0-9-]+\\.itch\\.io") && uri.getPath().matches("/[a-zA-Z0-9_-]+/?");
    }

    static Optional<String> itchPlayer(String url,String html) {
        if(!itchPage(url))return Optional.empty();
        var document=Jsoup.parse(html,url);
        var frame=document.selectFirst("iframe#game_drop[src]");
        if(frame==null) {
            var placeholder=document.selectFirst(".iframe_placeholder[data-iframe]");
            if(placeholder!=null)frame=Jsoup.parse(placeholder.attr("data-iframe")).selectFirst("iframe#game_drop[src]");
        }
        if(frame==null)return Optional.empty();
        try {
            String candidate=frame.attr("src").replace(" ","%20");
            URI target=AiGameUrls.checked(candidate);
            if(!target.getHost().equals("html-classic.itch.zone") || !target.getPath().matches("/html/[0-9]+(?:-[0-9]+)?/.+"))return Optional.empty();
            return Optional.of(AiGameUrls.canonical(candidate));
        } catch(RuntimeException ignored) {return Optional.empty();}
    }

    static String itchWrapper(String player) {
        String upload=URI.create(player).getPath().split("/")[2].split("-")[0];
        return "https://itch.io/embed-upload/"+upload;
    }
}
