package com.gavix.identity.infrastructure;

import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import com.gavix.identity.AuthProperties;
import org.springframework.security.config.oauth2.client.CommonOAuth2Provider;
import org.springframework.security.oauth2.client.registration.ClientRegistration;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.stereotype.Component;

@Component
public class OAuthProviders implements ClientRegistrationRepository, Iterable<ClientRegistration> {
    private final Map<String,ClientRegistration> clients = new LinkedHashMap<>();
    public OAuthProviders(AuthProperties config) {
        add("google",CommonOAuth2Provider.GOOGLE,config.googleClientId(),config.googleClientSecret(),config.origin());
        add("github",CommonOAuth2Provider.GITHUB,config.githubClientId(),config.githubClientSecret(),config.origin());
    }
    private void add(String name, CommonOAuth2Provider provider, String id, String secret, String origin) {
        if (id.isBlank() && secret.isBlank()) return;
        if (id.isBlank() || secret.isBlank()) throw new IllegalArgumentException("Both OAuth client ID and secret required for " + name);
        var builder = provider.getBuilder(name).clientId(id).clientSecret(secret)
                .redirectUri(origin+"/login/oauth2/code/"+name);
        if ("github".equals(name)) builder.scope("read:user","user:email");
        clients.put(name,builder.build());
    }
    @Override public ClientRegistration findByRegistrationId(String id) { return clients.get(id); }
    @Override public Iterator<ClientRegistration> iterator() { return clients.values().iterator(); }
    public List<String> enabled() { return List.copyOf(clients.keySet()); }
}
