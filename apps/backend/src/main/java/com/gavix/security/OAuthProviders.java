package com.gavix.security;

import java.util.ArrayList;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.env.Environment;
import org.springframework.security.config.oauth2.client.CommonOAuth2Provider;
import org.springframework.security.oauth2.client.registration.ClientRegistration;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.stereotype.Component;

@Component
public class OAuthProviders implements ClientRegistrationRepository, Iterable<ClientRegistration> {
    private final List<ClientRegistration> registrations = new ArrayList<>();
    public OAuthProviders(Environment env, @Value("${gavix.public-origin}") String origin) {
        var uri = java.net.URI.create(origin);
        if (uri.getHost() == null || uri.getUserInfo() != null || uri.getQuery() != null || uri.getFragment() != null
            || (uri.getPath() != null && !uri.getPath().isEmpty())
            || !(uri.getScheme().equals("https") || (uri.getScheme().equals("http") && List.of("localhost", "127.0.0.1").contains(uri.getHost()))))
            throw new IllegalArgumentException("gavix.public-origin must be a trusted origin without a trailing slash");
        for (var provider : List.of("google", "github")) {
            String id = env.getProperty("gavix.oauth." + provider + ".client-id", "").strip();
            String secret = env.getProperty("gavix.oauth." + provider + ".client-secret", "").strip();
            if (id.isEmpty() || secret.isEmpty()) continue;
            var builder = (provider.equals("google") ? CommonOAuth2Provider.GOOGLE : CommonOAuth2Provider.GITHUB).getBuilder(provider);
            if (provider.equals("github")) builder.scope("read:user", "user:email");
            registrations.add(builder.clientId(id).clientSecret(secret).redirectUri(origin + "/login/oauth2/code/" + provider).build());
        }
    }
    @Override public ClientRegistration findByRegistrationId(String id) {
        return registrations.stream().filter(r -> r.getRegistrationId().equals(id)).findFirst().orElse(null);
    }
    @Override public java.util.Iterator<ClientRegistration> iterator() { return registrations.iterator(); }
    public boolean anyEnabled() { return !registrations.isEmpty(); }
    public boolean enabled(String provider) { return findByRegistrationId(provider) != null; }
}
