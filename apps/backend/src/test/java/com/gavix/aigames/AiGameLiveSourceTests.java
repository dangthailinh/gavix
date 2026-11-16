package com.gavix.aigames;

import com.gavix.PostgresTestSupport;
import java.util.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import static org.assertj.core.api.Assertions.*;

/** Explicit read-only upstream smoke. No accounts, imports, publishing or game-code downloads. */
@SpringBootTest
@ActiveProfiles("test")
@EnabledIfEnvironmentVariable(named="AI_GAMES_LIVE_TESTS",matches="true")
class AiGameLiveSourceTests extends PostgresTestSupport {
    @Autowired AiGameFetcher fetcher;@Autowired AiGameRobots robots;@Autowired TryAiGameSource tryai;@Autowired Ai8GameSource ai8;@Autowired AiGameEmbedCheck checks;
    @Test void publicSourcesAndOriginalGameRespondToProductionFetcher() {
        Set<String> ids=new HashSet<>();int excluded=0;
        for(String model:List.of("claude","gpt","gemini","deepseek")) {
            String url="https://tryaigame.com/made-with/"+model+"/";robots.requireAllowed(url);
            var response=fetcher.get(url,2*1024*1024,true);assertThat(response.status()).isEqualTo(200);
            var parsed=tryai.parse(url,response.body());parsed.games().forEach(g->ids.add(g.sourceId()));excluded+=parsed.excluded();
            assertThat(parsed.games()).allMatch(g->AiGameUrls.browserTarget(g.playUrl()));
        }
        robots.requireAllowed("https://ai8games.com/");var listing=ai8.parse("https://ai8games.com/",fetcher.get("https://ai8games.com/",2*1024*1024,true).body());
        assertThat(listing.links().size()).isGreaterThan(30);
        String detail="https://ai8games.com/games/wanfa-xiantu/";robots.requireAllowed(detail);
        var game=ai8.parse(detail,fetcher.get(detail,2*1024*1024,true).body()).games().getFirst();
        assertThat(game.playUrl()).isEqualTo("https://wanfa-xiantu.pages.dev/");
        var check=checks.check(game.playUrl());assertThat(check.status()).as(check.reason()).isEqualTo("CANDIDATE");
        assertThat(check.origins()).containsExactly("https://wanfa-xiantu.pages.dev");
        System.out.printf("LIVE_AI_CATALOG tryBrowserUnique=%d excludedListings=%d ai8DetailLinks=%d wanfa=%s%n",ids.size(),excluded,listing.links().size(),check.status());
        if("true".equals(System.getenv("AI_GAMES_LIVE_FULL"))) {
            int browserGames=0,excludedGames=0;
            for(var link:listing.links()) {
                robots.requireAllowed(link.url());var response=fetcher.get(link.url(),2*1024*1024,true);
                assertThat(response.status()).as(link.url()).isEqualTo(200);
                var parsed=ai8.parse(link.url(),response.body());browserGames+=parsed.games().size();excludedGames+=parsed.excluded();
            }
            assertThat(browserGames+excludedGames).isEqualTo(listing.links().size());
            System.out.printf("LIVE_AI8_FULL browser=%d excluded=%d%n",browserGames,excludedGames);
        }
    }
}
