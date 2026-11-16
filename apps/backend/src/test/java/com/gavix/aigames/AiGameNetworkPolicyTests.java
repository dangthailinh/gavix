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
}
