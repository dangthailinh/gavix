package com.gavix.profiles;

import java.sql.*;
import java.util.*;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.namedparam.*;
import org.springframework.stereotype.Repository;
import static com.gavix.profiles.ProfileDtos.*;

/** Every collection source filters unavailable content before counting or applying its cursor. */
@Repository
class ProfileQueries {
    private final NamedParameterJdbcTemplate db;
    private final PublicProfiles identities;
    ProfileQueries(NamedParameterJdbcTemplate db,PublicProfiles identities) {this.db=db;this.identities=identities;}
    private static final String PUBLISHED = """
            JOIN game_releases r ON r.id=g.current_release_id AND r.state='PUBLISHED'
            JOIN users owner ON owner.id=g.owner_id AND owner.status='ACTIVE'
            """;
    // Actor identities are public, but hidden/suspended/blocked accounts must not enter
    // social collections, counts or notification payloads through an alternate route.
    static String visiblePerson(String column) {
        return " EXISTS(SELECT 1 FROM users person LEFT JOIN profile_settings ps ON ps.user_id=person.id WHERE person.id="+column+
                " AND person.status='ACTIVE' AND ps.moderated_at IS NULL) AND NOT EXISTS(SELECT 1 FROM profile_blocks pb WHERE (pb.blocker_id="+
                column+" AND pb.blocked_id=:viewer) OR (pb.blocked_id="+column+" AND pb.blocker_id=:viewer)) ";
    }
    private String source(Section section) {
        return switch(section) {
            case games -> "SELECT g.id,r.created_at AS at,'' AS cursor_kind,r.title,r.platform,r.presentation->>'coverId' AS cover FROM games g "+PUBLISHED+" WHERE g.owner_id=:target";
            case library -> "SELECT g.id,l.saved_at AS at,'' AS cursor_kind,r.title,r.platform,r.presentation->>'coverId' AS cover FROM game_library l JOIN games g ON g.id=l.game_id "+PUBLISHED+" WHERE l.user_id=:target";
            case reviews -> "SELECT e.id,e.created_at AS at,'' AS cursor_kind,e.game_id,r.title,e.rating,e.body FROM game_reviews e JOIN games g ON g.id=e.game_id "+PUBLISHED+" WHERE e.author_id=:target AND NOT e.hidden";
            case friends -> """
                    SELECT f.other_id AS id,f.created_at AS at,'' AS cursor_kind FROM (
                      SELECT user_high AS other_id,created_at FROM profile_friendships WHERE user_low=:target
                      UNION ALL SELECT user_low AS other_id,created_at FROM profile_friendships WHERE user_high=:target
                    ) f WHERE
                    """+visiblePerson("f.other_id");
            case followers -> "SELECT f.user_id AS id,f.created_at AS at,'' AS cursor_kind FROM developer_follows f WHERE f.developer_id=:target AND "+visiblePerson("f.user_id");
            case following -> "SELECT f.developer_id AS id,f.created_at AS at,'' AS cursor_kind FROM developer_follows f WHERE f.user_id=:target AND "+visiblePerson("f.developer_id");
            case comments -> "SELECT c.id,c.created_at AS at,'' AS cursor_kind,c.profile_id,c.author_id,c.body FROM profile_comments c WHERE c.profile_id=:target AND NOT c.hidden AND "+visiblePerson("c.author_id");
            case activity -> """
                    SELECT e.id,e.created_at AS at,'REVIEW' AS cursor_kind,e.game_id,r.title FROM game_reviews e JOIN games g ON g.id=e.game_id
                    """+PUBLISHED+" WHERE e.author_id=:target AND NOT e.hidden AND :reviews UNION ALL "+
                    "SELECT g.id,l.saved_at AS at,'SAVED_GAME' AS cursor_kind,g.id AS game_id,r.title FROM game_library l JOIN games g ON g.id=l.game_id "+PUBLISHED+
                    " WHERE l.user_id=:target AND :library UNION ALL "+
                    "SELECT r.id,coalesce((SELECT max(e.created_at) FROM release_events e WHERE e.release_id=r.id AND e.state='PUBLISHED'),r.updated_at) AS at,'PUBLISHED_GAME' AS cursor_kind,g.id AS game_id,r.title FROM games g "+PUBLISHED+" WHERE g.owner_id=:target";
        };
    }
    MapSqlParameterSource params(UUID target,UUID viewer,boolean library,boolean reviews) {
        return new MapSqlParameterSource("target",target).addValue("viewer",viewer,Types.OTHER)
                .addValue("library",library).addValue("reviews",reviews);
    }
    long count(Section section,MapSqlParameterSource params) {
        return Objects.requireNonNull(db.queryForObject("SELECT count(*) FROM ("+source(section)+") content",params,Long.class));
    }
    <T> List<ProfileCursor.Row<T>> rows(String sql,MapSqlParameterSource params,ProfileCursor cursor,RowMapper<T> mapper) {
        String position=cursor.at()==null?"":" WHERE (at,id,cursor_kind)<(:at,:id,:kind)";
        params.addValue("at",cursor.at()==null?null:Timestamp.from(cursor.at())).addValue("id",cursor.id())
                .addValue("kind",cursor.kind()).addValue("limit",cursor.limit()+1);
        return db.query("SELECT * FROM ("+sql+") content"+position+" ORDER BY at DESC,id DESC,cursor_kind DESC LIMIT :limit",params,
                (r,n)->new ProfileCursor.Row<>(mapper.mapRow(r,n),r.getTimestamp("at").toInstant(),r.getObject("id",UUID.class),r.getString("cursor_kind")));
    }
    Page<?> page(Section section,UUID viewer,MapSqlParameterSource params,ProfileCursor cursor) {
        return switch(section) {
            case games,library -> cursor.page(rows(source(section),params,cursor,this::game));
            case reviews -> cursor.page(rows(source(section),params,cursor,(r,n)->new Review(r.getObject("id",UUID.class),r.getObject("game_id",UUID.class),r.getString("title"),r.getInt("rating"),r.getString("body"),r.getTimestamp("at").toInstant())));
            case activity -> cursor.page(rows(source(section),params,cursor,(r,n)->new Activity(r.getObject("id",UUID.class),r.getString("cursor_kind"),r.getObject("game_id",UUID.class),r.getString("title"),r.getTimestamp("at").toInstant())));
            case friends,followers,following -> people(source(section),params,cursor,viewer);
            case comments -> comments(params,cursor,viewer);
        };
    }
    private Game game(ResultSet r,int n) throws SQLException {
        return new Game(r.getObject("id",UUID.class),r.getString("title"),r.getString("platform"),r.getString("cover")==null?null:"/api/v1/game-media/"+r.getString("cover"),r.getTimestamp("at").toInstant());
    }
    List<Game> featured(UUID target) {
        return db.query("SELECT g.id,r.created_at AS at,r.title,r.platform, r.presentation->>'coverId' AS cover FROM profile_featured_games f JOIN games g ON g.id=f.game_id "+PUBLISHED+" WHERE f.user_id=:target ORDER BY f.position",new MapSqlParameterSource("target",target),
                (r,n)->new Game(r.getObject("id",UUID.class),r.getString("title"),r.getString("platform"),r.getString("cover")==null?null:"/api/v1/game-media/"+r.getString("cover"),r.getTimestamp("at").toInstant()));
    }
    boolean published(Collection<UUID> ids) {
        if(ids.isEmpty()) return true;
        return Objects.equals(db.queryForObject("SELECT count(*) FROM games g "+PUBLISHED+" WHERE g.id IN (:ids)",new MapSqlParameterSource("ids",ids),Long.class),(long)ids.size());
    }
    Page<Person> people(String sql,MapSqlParameterSource params,ProfileCursor cursor,UUID viewer) {
        var rows=rows(sql,params,cursor,(r,n)->new Person(new Identity(r.getObject("id",UUID.class),null,null,null),r.getTimestamp("at").toInstant()));
        var projected=identities.project(rows.stream().map(r->r.value().user().id()).toList(),viewer);
        return cursor.page(rows.stream().map(r->new ProfileCursor.Row<>(new Person(projected.get(r.value().user().id()).identity(),r.value().createdAt()),r.at(),r.id(),r.kind())).toList());
    }
    private Page<Comment> comments(MapSqlParameterSource params,ProfileCursor cursor,UUID viewer) {
        var rows=rows(source(Section.comments),params,cursor,(r,n)->new Comment(r.getObject("id",UUID.class),r.getObject("profile_id",UUID.class),new Identity(r.getObject("author_id",UUID.class),null,null,null),r.getString("body"),r.getTimestamp("at").toInstant()));
        var projected=identities.project(rows.stream().map(r->r.value().author().id()).toList(),viewer);
        return cursor.page(rows.stream().map(r->{var c=r.value();return new ProfileCursor.Row<>(new Comment(c.id(),c.profileId(),projected.get(c.author().id()).identity(),c.body(),c.createdAt()),r.at(),r.id(),r.kind());}).toList());
    }
}
