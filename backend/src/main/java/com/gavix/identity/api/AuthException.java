package com.gavix.identity.api;

public class AuthException extends RuntimeException {
    private final int status;
    private final String code;
    public AuthException(int status, String code) {
        super(code);
        this.status = status;
        this.code = code;
    }
    public int status() { return status; }
    public String code() { return code; }
}
