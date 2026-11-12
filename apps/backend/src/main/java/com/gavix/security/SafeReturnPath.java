package com.gavix.security;

public final class SafeReturnPath {
    private SafeReturnPath() {}
    public static String normalize(String path, String locale) {
        String language = "en".equals(locale) ? "en" : "vi";
        if (path != null && path.matches("/(vi|en)/(account|library|studio)(/new)?")) return path;
        return "/" + language + "/account";
    }
}
