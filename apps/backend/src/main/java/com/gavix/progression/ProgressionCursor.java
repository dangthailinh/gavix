package com.gavix.progression;

import com.gavix.shared.ApiException;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.*;

record ProgressionCursor(Instant at,UUID id,int limit) {
    static ProgressionCursor parse(String value,int limit) {
        if(limit<1 || limit>50)throw new ApiException(422,"INVALID_PAGE_LIMIT");
        if(value==null)return new ProgressionCursor(null,null,limit);
        try {
            if(value.length()>160)throw new IllegalArgumentException();
            var parts=new String(Base64.getUrlDecoder().decode(value),StandardCharsets.UTF_8).split("\\|",-1);
            if(parts.length!=2)throw new IllegalArgumentException();
            return new ProgressionCursor(Instant.parse(parts[0]),UUID.fromString(parts[1]),limit);
        }catch(RuntimeException ex){throw new ApiException(422,"INVALID_CURSOR");}
    }
    String encode(Instant at,UUID id) {return Base64.getUrlEncoder().withoutPadding().encodeToString((at+"|"+id).getBytes(StandardCharsets.UTF_8));}
}
