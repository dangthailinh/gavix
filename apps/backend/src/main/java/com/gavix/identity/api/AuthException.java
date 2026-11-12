package com.gavix.identity.api;

public class AuthException extends com.gavix.shared.ApiException {
    public AuthException(int status, String code) {
        super(status, code);
    }
}
