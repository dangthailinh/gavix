package com.gavix.aigames;

import com.gavix.identity.AuthProperties;
import com.gavix.shared.ApiException;
import java.net.URI;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

class AiGameNetworkPolicyTests {
    private final AiGameFetcher fetcher=mock(AiGameFetcher.class);
    private final AiGameRobots robots=mock(AiGameRobots.class);
    private AiGameEmbedCheck checker() {
        AuthProperties auth=mock(AuthProperties.class);when(auth.origin()).thenReturn("https://gavix.example");
        return new AiGameEmbedCheck(fetcher,robots,auth);
    }
    @Test void redirectCannotReachPrivateLiteralOrPlatformOrigin() {
        for(String destination:List.of("https://127.0.0.1/","https://169.254.169.254/","https://[::1]/","http://public.example/","https://name:pass@public.example/")) {
            reset(fetcher,robots);
            when(fetcher.get("https://public.example/",0,false)).thenReturn(new AiGameFetcher.Response(URI.create("https://public.example/"),302,Map.of("location",List.of(destination)),""));
            assertThatThrownBy(()->checker().check("https://public.example/")).isInstanceOf(ApiException.class);
            verify(fetcher,times(1)).get(anyString(),anyInt(),anyBoolean());
        }
        assertThat(checker().check("https://games.gavix.example/").status()).isEqualTo("BLOCKED");
    }
    @Test void sourceExclusionsAreEnforcedBeforeFetchingRobots() {
        var actual=new AiGameRobots(fetcher);
        for(String url:List.of("https://tryaigame.com/fragments/list","https://tryaigame.com/zh/fragments/list","https://ai8games.com/api/list"))
            assertThatThrownBy(()->actual.requireAllowed(url)).hasMessage("AI_ROBOTS_DENIED");
        verifyNoInteractions(fetcher);
    }
    @Test void redirectOriginsAreRetainedAndHeadersNeverVerifyGameplay() {
        when(fetcher.get("https://public.example/",0,false)).thenReturn(new AiGameFetcher.Response(URI.create("https://public.example/"),302,Map.of("location",List.of("https://play.example/game")),""));
        when(fetcher.get("https://play.example/game",0,false)).thenReturn(new AiGameFetcher.Response(URI.create("https://play.example/game"),200,Map.of("content-type",List.of("text/html")),""));
        var check=checker().check("https://public.example/");
        assertThat(check.status()).isEqualTo("CANDIDATE");assertThat(check.origins()).containsExactly("https://public.example","https://play.example");
        assertThat(AiGameFetcher.retryAfter("120")).isEqualTo(120);
        assertThat(AiGameFetcher.retryAfter("99999999")).isEqualTo(3600);
    }
    @Test void resolvesOnlyThePublishedItchGamePlayerAndChecksItsHeaders() {
        String page="https://author.itch.io/game", player="https://html-classic.itch.zone/html/123/Web%20build/index.html?v=2";
        String html="<div class='iframe_placeholder' data-iframe='&lt;iframe id=&quot;game_drop&quot; src=&quot;https://html-classic.itch.zone/html/123/Web build/index.html?v=2&quot;&gt;&lt;/iframe&gt;'></div>";
        when(fetcher.get(page,1024*1024,true)).thenReturn(new AiGameFetcher.Response(URI.create(page),200,Map.of("x-frame-options",List.of("SAMEORIGIN")),html));
        when(fetcher.get(player,0,false)).thenReturn(new AiGameFetcher.Response(URI.create(player),200,Map.of("content-type",List.of("text/html")),""));
        var check=checker().check(page);
        assertThat(check.status()).isEqualTo("CANDIDATE");assertThat(check.embedUrl()).isEqualTo("https://itch.io/embed-upload/123");
        assertThat(check.origins()).containsExactly("https://itch.io");
        verify(fetcher,never()).get(eq("https://itch.io/embed-upload/123"),anyInt(),anyBoolean());
        verify(robots).requireAllowed(page);verify(robots).requireAllowed(player);
        when(fetcher.get(player,0,false)).thenReturn(new AiGameFetcher.Response(URI.create(player),200,Map.of("content-type",List.of("text/html"),"x-frame-options",List.of("DENY")),""));
        assertThat(checker().check(page).status()).isEqualTo("BLOCKED");
    }
    @Test void resolverRejectsUnrelatedFramesAndUnsafeDestinations() {
        String page="https://author.itch.io/game";
        for(String target:List.of("https://127.0.0.1/","https://evil.example/html/1/index.html","https://html-classic.itch.zone.evil.example/html/1/a","https://html-classic.itch.zone/login","http://html-classic.itch.zone/html/1/a","https://name:pass@html-classic.itch.zone/html/1/a"))
            assertThat(AiGameEmbedResolver.itchPlayer(page,"<iframe id='game_drop' src='"+target+"'></iframe>")).isEmpty();
        assertThat(AiGameEmbedResolver.itchPlayer(page,"<iframe src='https://html-classic.itch.zone/html/1/a'></iframe>")).isEmpty();
        assertThat(AiGameEmbedResolver.itchPlayer("https://evil.example/game","<iframe id='game_drop' src='https://html-classic.itch.zone/html/1/a'></iframe>")).isEmpty();
        assertThat(AiGameEmbedResolver.itchPlayer(page,"<iframe id='game_drop' src='https://html-classic.itch.zone/html/123/a.html'></iframe>")).contains("https://html-classic.itch.zone/html/123/a.html");
    }
    @Test void transientResponsesRetryInsteadOfPermanentlyRemovingThePlayer() {
        String url="https://public.example/";
        for(int status:List.of(202,408,425,500,502,504)) {
            when(fetcher.get(url,0,false)).thenReturn(new AiGameFetcher.Response(URI.create(url),status,Map.of(),""));
            assertThatThrownBy(()->checker().check(url)).isInstanceOfSatisfying(AiGameFetcher.Failure.class,e->{
                assertThat(e.code).isEqualTo("AI_GAME_HTTP_"+status);assertThat(e.retrySeconds).isPositive();
            });
        }
    }
    @Test void creatorLandingPageResolvesOnlyItsExplicitSameOriginPlayLink() {
        String source="https://cruisingbones.com/",target=source+"play/";
        when(fetcher.get(source,1024*1024,true)).thenReturn(new AiGameFetcher.Response(URI.create(source),200,Map.of(),
                "<a href='https://evil.example/play/'>Ad</a><a href='/play/'>Play now</a>"));
        when(fetcher.get(target,0,false)).thenReturn(new AiGameFetcher.Response(URI.create(target),200,Map.of("content-type",List.of("text/html")),""));
        var result=checker().check(source);
        assertThat(result.status()).isEqualTo("CANDIDATE");assertThat(result.embedUrl()).isEqualTo(target);
        verify(robots).requireAllowed(source);verify(robots).requireAllowed(target);
        assertThat(AiGameEmbedResolver.creatorPlayer(source,"<a href='https://evil.example/play/'>Play</a>")).isEmpty();
        assertThat(AiGameEmbedResolver.creatorPlayer(source,"<a href='https://127.0.0.1/play/'>Play</a>")).isEmpty();
        assertThat(AiGameEmbedResolver.creatorPlayer("https://other.example/","<a href='/play/'>Play</a>")).isEmpty();
        assertThat(AiGameEmbedResolver.creatorPlayer("https://pokeable.app/games/frostfall",
                "<a href='/builds/frostfall/game.html?v=30a62d242f'>Play</a>")).contains("https://pokeable.app/builds/frostfall/game.html?v=30a62d242f");
    }
}
