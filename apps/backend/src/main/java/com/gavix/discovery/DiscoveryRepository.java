package com.gavix.discovery;

import com.gavix.shared.ApiException;
import java.util.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
class DiscoveryRepository {
    private final JdbcTemplate db;
    private final boolean aiEnabled;
    DiscoveryRepository(JdbcTemplate db,@Value("${gavix.ai-games.enabled:true}") boolean aiEnabled) {
        this.db=db;this.aiEnabled=aiEnabled;
    }
    private static final Map<String,String> GENRES=Map.of(
        "action","action|shooter|fps|fighting|platformer|roguelike|动作|射击|格斗|弹幕|生存",
        "adventure","adventure|rpg|role.play|exploration|mmo|冒险|角色扮演|修仙|仙侠|探索",
        "puzzle","puzzle|logic|word|sudoku|chess|解谜|益智|棋",
        "casual","casual|arcade|sports|racing|rhythm|card|board|休闲|街机|音乐|节奏|竞速",
        "simulation","simulation|strategy|management|idle|clicker|sandbox|模拟|策略|经营|放置|沙盒");
    private static final String CATALOG="""
        WITH catalog AS (
          SELECT r.id,r.game_id,'RELEASE'::text kind,r.title,r.description,u.display_name creator,
            NULL::text thumbnail_url,coalesce(r.categories,ARRAY[r.category]) genres,
            '{}'::text[] models,r.platform,r.ai_assisted,r.version_label,r.file_bytes bytes,r.created_at published_at,
            r.html_ready,(r.platform='HTML5' AND r.html_ready) play_in_page,'{}'::text[] sources
          FROM game_releases r JOIN games g ON g.current_release_id=r.id JOIN users u ON u.id=r.owner_id
          WHERE r.state='PUBLISHED' AND u.status='ACTIVE'
          UNION ALL
          SELECT a.id,a.id,'AI',a.title,a.description,a.creator,a.thumbnail_url,a.genres,a.models,
            'HTML5',true,NULL,NULL,a.created_at,true,
            (a.embed_status IN ('CANDIDATE','VERIFIED') AND a.access_status NOT IN ('LOGIN','PAID') AND cardinality(a.embed_origins)>0),
            ARRAY(SELECT DISTINCT s.source FROM ai_game_sources s WHERE s.game_id=a.id)
          FROM ai_games a WHERE ? AND a.visibility='PUBLISHED'
        ) SELECT * FROM catalog WHERE
          (?='' OR position(lower(?) in lower(title||' '||description||' '||creator))>0)
          AND (?='' OR (kind='RELEASE' AND ?=ANY(genres)) OR (kind='AI' AND lower(array_to_string(genres,' ')) ~ ?))
          AND (?<>'ai' OR ai_assisted)
          AND (?<>'browser' OR (platform='HTML5' AND html_ready))
          AND (?='' OR ?=ANY(sources))
          AND (?='' OR EXISTS(SELECT 1 FROM unnest(models) m WHERE lower(m)=lower(?)))
        """;
    DiscoveryDtos.Page page(String q,String genre,String type,String sort,String source,String model,int page) {
        if(q.length()>100 || model.length()>80 || page<0 || page>10000 || !Set.of("","new","ai","browser").contains(type)
                || !Set.of("newest","oldest","title").contains(sort) || !Set.of("","TRYAIGAME","AI8GAMES").contains(source)
                || !genre.isEmpty() && !GENRES.containsKey(genre)) throw new ApiException(422,"INVALID_REQUEST");
        String order=switch(sort) {case "oldest"->"published_at ASC";case "title"->"lower(title) ASC";default->"published_at DESC";};
        var rows=db.query(CATALOG+" ORDER BY "+order+",kind,id LIMIT 25 OFFSET ?",(r,n)->new DiscoveryDtos.Game(
            r.getObject("id",UUID.class),r.getObject("game_id",UUID.class),r.getString("kind"),r.getString("title"),
            r.getString("description"),r.getString("creator"),r.getString("thumbnail_url"),
            Arrays.asList((String[])r.getArray("genres").getArray()),Arrays.asList((String[])r.getArray("models").getArray()),
            r.getString("platform"),r.getBoolean("ai_assisted"),r.getBoolean("play_in_page"),r.getString("version_label"),
            r.getObject("bytes",Long.class),r.getTimestamp("published_at").toInstant()),
            aiEnabled,q,q,genre,genre,GENRES.getOrDefault(genre,""),type,type,source,source,model,model,page*24);
        return new DiscoveryDtos.Page(rows.stream().limit(24).toList(),page,rows.size()>24);
    }
}
