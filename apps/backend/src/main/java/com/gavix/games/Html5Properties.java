package com.gavix.games;

import java.net.URI;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("gavix.html5")
public record Html5Properties(boolean enabled,String origin,String directory) {
    public Html5Properties {
        if(enabled) {
            var url=URI.create(origin);
            if(url.getHost()==null || url.getUserInfo()!=null || url.getQuery()!=null || url.getFragment()!=null
                    || !url.getPath().isEmpty() || !(url.getScheme().equals("https") || (url.getScheme().equals("http") && url.getHost().equals("localhost"))))
                throw new IllegalArgumentException("HTML5 origin must be HTTPS (localhost HTTP allowed only for isolated tests)");
            if(directory==null || directory.isBlank()) throw new IllegalArgumentException("HTML5 directory required");
        }
    }
}
