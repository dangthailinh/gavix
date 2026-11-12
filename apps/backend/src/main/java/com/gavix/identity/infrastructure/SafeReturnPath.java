package com.gavix.identity.infrastructure;

public final class SafeReturnPath {
    private SafeReturnPath() {}
    public static String locale(String locale) { return "en".equals(locale) ? "en" : "vi"; }
    public static String normalize(String path, String locale) {
        if (path != null && path.matches("/(vi|en)/(account|library|studio)")) return path;
        return "/" + locale(locale) + "/account";
    }
}
