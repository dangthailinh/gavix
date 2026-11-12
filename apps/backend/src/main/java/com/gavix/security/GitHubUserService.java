package com.gavix.security;

import java.time.Duration;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.user.DefaultOAuth2User;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class GitHubUserService extends DefaultOAuth2UserService {
    private final RestClient client;
    public GitHubUserService() {
        var factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(5));
        factory.setReadTimeout(Duration.ofSeconds(5));
        client = RestClient.builder().requestFactory(factory).build();
    }
    @Override public OAuth2User loadUser(OAuth2UserRequest request) {
        var user = super.loadUser(request);
        var attributes = new HashMap<>(user.getAttributes());
        attributes.remove("gavix_verified_email");
        if ("github".equals(request.getClientRegistration().getRegistrationId())) {
            // Verified email is optional metadata. Never use it as an account key.
            try {
                var emails = client.get().uri("https://api.github.com/user/emails")
                    .headers(h -> { h.setBearerAuth(request.getAccessToken().getTokenValue()); h.set("Accept", "application/vnd.github+json"); })
                    .retrieve().body(new ParameterizedTypeReference<List<Map<String, Object>>>() {});
                if (emails != null) emails.stream().filter(e -> Boolean.TRUE.equals(e.get("verified")) && Boolean.TRUE.equals(e.get("primary")))
                    .map(e -> e.get("email")).filter(String.class::isInstance).findFirst().ifPresent(email -> attributes.put("gavix_verified_email", email));
            } catch (org.springframework.web.client.RestClientException unavailable) {
                // Login does not require an email; do not log provider responses or tokens.
            }
        }
        return new DefaultOAuth2User(user.getAuthorities(), attributes, request.getClientRegistration().getProviderDetails().getUserInfoEndpoint().getUserNameAttributeName());
    }
}
