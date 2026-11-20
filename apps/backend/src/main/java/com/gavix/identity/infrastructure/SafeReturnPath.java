package com.gavix.identity.infrastructure;

public final class SafeReturnPath {
    private SafeReturnPath() {}
    public static String locale(String locale) { return "en".equals(locale) ? "en" : "vi"; }
    public static String normalize(String path, String locale) {
        if (path != null && path.matches("/(vi|en)/(account|library|desktop-connect|studio|profile|profile/settings|friends|notifications|u/[a-z0-9_]{3,32}|profiles/[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})")) return path;
        return "/" + locale(locale) + "/account";
    }
}
