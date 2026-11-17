package com.gavix.aigames;

import java.net.InetAddress;
import java.util.*;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;
import static org.assertj.core.api.Assertions.*;

class AiGameSourceTests {
    @Test void tryAiExcludesSteamAndVideoAndRetainsFunctionalUrlParts() {
        String html="""
            <li data-gid="web"><h3>A browser game</h3><span class="via__who">Creator</span><div class="ctags"><span class="chip">Claude</span></div>
            <div class="rk__side"><a class="btn" href="https://games.example/play?level=2&amp;utm_source=try#world">Play</a></div></li>
            <li data-gid="steam"><h3>Native</h3><div class="rk__side"><a class="btn" href="https://store.steampowered.com/app/42">View on Steam</a></div></li>
            <li data-gid="video"><div class="rk__side"><a class="btn" href="https://youtube.com/watch?v=1">Play</a></div></li>
            """;
        var parsed=new TryAiGameSource().parse("https://tryaigame.com/made-with/claude/",html);
        assertThat(parsed.excluded()).isEqualTo(2);assertThat(parsed.games()).hasSize(1);
        assertThat(parsed.games().getFirst().playUrl()).isEqualTo("https://games.example/play?level=2#world");
        assertThat(parsed.games().getFirst().models()).containsExactly("Claude");
        assertThatThrownBy(()->new TryAiGameSource().parse("https://tryaigame.com/made-with/claude/","<html>changed</html>"))
                .isInstanceOf(AiGameFetcher.Failure.class);
    }
    @Test void ai8UsesOfficialUrlAndDoesNotCopyEditorialDescription() {
        var source=new Ai8GameSource(JsonMapper.builder().build());
        var listing=source.parse("https://ai8games.com/","<a data-id='one' href='./games/one/'>Game</a><a data-id='one' href='./games/one/'>Duplicate</a><a data-id='video' href='./videos/'>Video</a>");
        assertThat(listing.links()).hasSize(1);
        String html="""
            <article class="game" data-id="one"></article><dl><dt>Model</dt><dd>Claude Opus</dd></dl>
            <script type="application/ld+json">{"@graph":[{"@type":"VideoGame","name":"One","sameAs":"https://game.example/", "description":"Do not copy this editorial",
            "gamePlatform":"Web browser","author":{"name":"A creator"},"genre":["Action"],"inLanguage":["en"],"image":"https://ai8games.com/shots/one.webp"}]}</script>
            """;
        var game=source.parse("https://ai8games.com/games/one/",html).games().getFirst();
        assertThat(game.playUrl()).isEqualTo("https://game.example/");assertThat(game.models()).containsExactly("Claude Opus");
        assertThat(game.genres()).containsExactly("Action");assertThat(game.toString()).doesNotContain("editorial");
        var missingAuthor=source.parse("https://ai8games.com/games/one/",html.replace("A creator","AI8Games")).games().getFirst();
        assertThat(missingAuthor.creator()).isEmpty();assertThat(missingAuthor.creatorUrl()).isNull();
        assertThat(source.parse("https://ai8games.com/games/one/",html.replace("https://game.example/","https://store.steampowered.com/app/1")).excluded()).isEqualTo(1);
    }
    @Test void urlValidationRejectsLocalAndNonHttpsTargets() throws Exception {
        for(String bad:List.of("http://games.example/","https://user:pass@games.example/","https://localhost/","https://games.example:8080/","javascript:alert(1)","https://games.example./"))
            assertThatThrownBy(()->AiGameUrls.checked(bad)).isInstanceOf(RuntimeException.class);
        for(String address:List.of("127.0.0.1","10.1.2.3","169.254.169.254","100.64.0.1","192.168.1.1","::1","fc00::1","2001:db8::1","0.0.0.0","224.0.0.1"))
            assertThat(AiGameUrls.publicAddress(InetAddress.getByName(address))).as(address).isFalse();
        assertThat(AiGameUrls.publicAddress(InetAddress.getByName("1.1.1.1"))).isTrue();
        assertThat(AiGameUrls.thumbnail("https://evil.example/file.png")).isNull();
        assertThat(AiGameUrls.thumbnail("https://ai8games.com/shots/one.webp")).isNotNull();
        assertThat(AiGameEmbedCheck.externalHost("games.gavix.example","gavix.example")).isFalse();
    }
    @Test void robotsSpecificAgentWildcardAndAllowPrecedence() {
        String rules="User-agent: *\nDisallow: /api/\nDisallow: /fragments/\nAllow: /api/public/\n";
        assertThat(AiGameRobots.allows(rules,"/api/x")).isFalse();
        assertThat(AiGameRobots.allows(rules,"/api/public/x")).isTrue();
        assertThat(AiGameRobots.allows("User-agent: *\nDisallow: /*.zip$","/foo.zip")).isFalse();
        assertThat(AiGameRobots.allows("User-agent: *\nDisallow: /\nUser-agent: GAVIX-GameCatalog\nAllow: /","/games/")).isTrue();
    }
    @Test void allEnforcedAncestorPoliciesMustAllowPlatform() {
        String platform="https://gavix.example",target="https://play.example/";
        assertThat(AiGameEmbedCheck.allows(Map.of(),platform,target)).isTrue();
        assertThat(AiGameEmbedCheck.allows(Map.of("x-frame-options",List.of("SAMEORIGIN")),platform,target)).isFalse();
        assertThat(AiGameEmbedCheck.allows(Map.of("content-security-policy",List.of("frame-ancestors 'self'")),platform,target)).isFalse();
        assertThat(AiGameEmbedCheck.allows(Map.of("content-security-policy",List.of("frame-ancestors https://gavix.example")),platform,target)).isTrue();
        assertThat(AiGameEmbedCheck.allows(Map.of("content-security-policy",List.of("frame-ancestors *","frame-ancestors 'none'")),platform,target)).isFalse();
        assertThat(AiGameEmbedCheck.allows(Map.of("content-security-policy",List.of("frame-ancestors\t'none'")),platform,target)).isFalse();
        assertThat(AiGameEmbedCheck.allows(Map.of("content-security-policy",List.of("frame-ancestors")),platform,target)).isFalse();
        assertThat(AiGameEmbedCheck.allows(Map.of("content-security-policy",List.of("frame-ancestors https://gavix.example, frame-ancestors 'none'")),platform,target)).isFalse();
    }
}
