package com.gavix.account;

public class AccountException extends RuntimeException {
    private final int status;
    public AccountException(int status, String code) { super(code); this.status = status; }
    public int status() { return status; }
}
