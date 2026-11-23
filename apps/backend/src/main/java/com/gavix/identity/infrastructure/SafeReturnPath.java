package com.gavix.identity.infrastructure;

public final class SafeReturnPath {
    private SafeReturnPath() {}
    public static String locale(String locale) { return "en".equals(locale) ? "en" : "vi"; }
    public static boolean isAiGame(String path, String locale) {
        String catalog = "/" + locale(locale) + "/ai-games";
        return catalog.equals(path) || (path != null && path.matches(catalog + "/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}"));
    }
    public static String normalize(String path, String locale) {
        if (isAiGame(path, locale)) return path;
        if (path != null && path.matches("/(vi|en)/(account|library|desktop-connect|studio|profile|profile/settings|friends|notifications|u/[a-z0-9_]{3,32}|profiles/[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})")) return path;
        return "/" + locale(locale) + "/account";
    }
}
