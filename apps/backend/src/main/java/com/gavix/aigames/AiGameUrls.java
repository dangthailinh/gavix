package com.gavix.aigames;

import java.net.*;
import java.util.*;
import com.gavix.shared.ApiException;

final class AiGameUrls {
    private AiGameUrls() {}
    static URI checked(String value) {
        try {
            URI u=URI.create(value);
            if(value.length()>2048 || !"https".equalsIgnoreCase(u.getScheme()) || u.getHost()==null
                    || u.getRawUserInfo()!=null || (u.getPort()!=-1 && u.getPort()!=443)
                    || value.chars().anyMatch(c->c<=32 || c==127) || value.contains("\\")) throw new IllegalArgumentException();
            String host=u.getHost().toLowerCase(Locale.ROOT);
            if(host.matches("[0-9.]+") || host.contains(":") || host.endsWith(".") || host.equals("localhost") || host.endsWith(".localhost") || host.endsWith(".local")
                    || host.endsWith(".internal")) throw new IllegalArgumentException();
            return u;
        } catch (RuntimeException e) { throw new ApiException(422,"AI_GAME_UNSAFE_URL"); }
    }
    static String canonical(String value) {
        URI u=checked(value).normalize();
        String query=u.getRawQuery();
        if(query!=null) query=String.join("&",Arrays.stream(query.split("&")).filter(p->!p.matches("(?i)(utm_[^=]*|fbclid|gclid)=.*")).toList());
        return "https://"+u.getHost().toLowerCase(Locale.ROOT)+(u.getRawPath().isEmpty()?"/":u.getRawPath())
                +(query==null || query.isEmpty()?"":"?"+query)+(u.getRawFragment()==null?"":"#"+u.getRawFragment());
    }
    static String origin(String value) { return "https://"+checked(value).getHost().toLowerCase(Locale.ROOT); }
    static boolean publicAddress(InetAddress address) {
        if(address.isAnyLocalAddress() || address.isLoopbackAddress() || address.isLinkLocalAddress()
                || address.isSiteLocalAddress() || address.isMulticastAddress()) return false;
        byte[] b=address.getAddress();
        int a=b[0]&255, second=b[1]&255;
        if(b.length==4) return a!=0 && a!=10 && a!=127 && a<224
                && !(a==100 && second>=64 && second<=127) && !(a==169 && second==254)
                && !(a==172 && second>=16 && second<=31) && !(a==192 && (second==168 || second==0 || second==2))
                && !(a==198 && (second==18 || second==19 || second==51)) && !(a==203 && second==0);
        return (a&0xe0)==0x20 && !(a==0x20 && second==1 && ((b[2]&255)==0x0d && (b[3]&255)==0xb8))
                && !(a==0x20 && second==1 && b[2]==0) && !(a==0x20 && second==2); // no Teredo/6to4
    }
    static boolean browserTarget(String value) {
        try {
            URI u=checked(value); String h=u.getHost().toLowerCase(Locale.ROOT),path=u.getPath().toLowerCase(Locale.ROOT);
            return !h.equals("store.steampowered.com") && !h.endsWith(".steampowered.com") && !h.equals("steamcommunity.com")
                    && !Set.of("x.com","twitter.com","youtu.be","www.youtube.com","youtube.com","store.epicgames.com",
                    "apps.apple.com","play.google.com","www.roblox.com","roblox.com").contains(h)
                    && !path.matches(".*\\.(zip|exe|msi|dmg|apk|appimage|mp4|webm|7z|rar)$");
        } catch(ApiException e) { return false; }
    }
    static String thumbnail(String value) {
        if(value==null || value.isBlank()) return null;
        try {
            URI u=checked(value);
            if(u.getRawQuery()!=null || u.getRawFragment()!=null || !u.getPath().matches("/[A-Za-z0-9_./-]+\\.(webp|jpg|jpeg|png)")) return null;
            return ((u.getHost().equals("tryaigame.com") && u.getPath().startsWith("/assets/covers/"))
                    || (u.getHost().equals("ai8games.com") && u.getPath().startsWith("/shots/"))) ? value : null;
        } catch(ApiException e) { return null; }
    }
}
