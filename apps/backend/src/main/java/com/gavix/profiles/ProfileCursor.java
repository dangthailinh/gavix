package com.gavix.profiles;

import com.gavix.shared.ApiException;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.*;

/** Cursor values only position a query; authorization is always reapplied by the server. */
record ProfileCursor(Instant at, UUID id, String kind, int limit) {
    static ProfileCursor parse(String cursor, int limit) {
        if (limit<1 || limit>50) throw new ApiException(422,"INVALID_PAGE_LIMIT");
        if (cursor==null) return new ProfileCursor(null,null,"",limit);
        try {
            if (cursor.length()>180 || cursor.isBlank()) throw new IllegalArgumentException();
            var parts=new String(Base64.getUrlDecoder().decode(cursor),StandardCharsets.UTF_8).split("\\|",-1);
            if(parts.length!=3 || !parts[2].matches("[A-Z_]{0,20}")) throw new IllegalArgumentException();
            return new ProfileCursor(Instant.parse(parts[0]),UUID.fromString(parts[1]),parts[2],limit);
        } catch (RuntimeException ex) { throw new ApiException(422,"INVALID_CURSOR"); }
    }
    static String encode(Instant at,UUID id,String kind) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString((at+"|"+id+"|"+kind).getBytes(StandardCharsets.UTF_8));
    }
    record Row<T>(T value, Instant at, UUID id, String kind) {}
    <T> ProfileDtos.Page<T> page(List<Row<T>> rows) {
        var items=rows.stream().limit(limit).map(Row::value).toList();
        var last=rows.size()>limit?rows.get(limit-1):null;
        return new ProfileDtos.Page<>(items,last==null?null:encode(last.at(),last.id(),last.kind()));
    }
}
