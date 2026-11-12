package com.gavix.identity.api;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public final class AuthDtos {
    private AuthDtos() {}
    public record Registration(@NotBlank @Email @Size(max=254) String email,
            @NotBlank @Size(min=12,max=128) String password,
            @NotBlank @Pattern(regexp="[a-z0-9_]{3,32}") String handle,
            @NotBlank @Pattern(regexp="vi|en") String locale) {}
    public record Login(@NotBlank @Email @Size(max=254) String email,
            @NotBlank @Size(max=128) String password) {}
    public record Token(@NotBlank @Pattern(regexp="[A-Za-z0-9_-]{43}") String token) {}
    public record ResetRequest(@NotBlank @Email @Size(max=254) String email,
            @NotBlank @Pattern(regexp="vi|en") String locale) {}
    public record Reset(@NotBlank @Pattern(regexp="[A-Za-z0-9_-]{43}") String token,
            @NotBlank @Size(min=12,max=128) String newPassword) {}
    public record OAuthStart(boolean link, @NotBlank @Pattern(regexp="vi|en") String locale) {}
    public record Message(String messageCode) {}
}
