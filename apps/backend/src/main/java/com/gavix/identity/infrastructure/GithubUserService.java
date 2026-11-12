package com.gavix.identity.infrastructure;

import java.util.List;
import java.util.Map;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserService;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.user.DefaultOAuth2User;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.web.client.RestClient;

public class GithubUserService implements OAuth2UserService<OAuth2UserRequest,OAuth2User> {
    private final DefaultOAuth2UserService delegate=new DefaultOAuth2UserService();
    private final RestClient client;
    private final String emailsUri;
    public GithubUserService() {
        var factory=new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(5000); factory.setReadTimeout(5000);
        client=RestClient.builder().requestFactory(factory).build();
        emailsUri="https://api.github.com/user/emails?per_page=100";
    }
    public GithubUserService(RestClient client,String emailsUri) {
        this.client=client;
        this.emailsUri=emailsUri;
    }
    @Override public OAuth2User loadUser(OAuth2UserRequest request) {
        var user=delegate.loadUser(request);
        try {
            var emails=client.get().uri(emailsUri)
                    .headers(headers -> { headers.setBearerAuth(request.getAccessToken().getTokenValue()); headers.set("Accept","application/vnd.github+json"); })
                    .retrieve().body(new ParameterizedTypeReference<List<Map<String,Object>>>() {});
            String email=emails==null ? null : emails.stream()
                    .filter(e -> Boolean.TRUE.equals(e.get("primary")) && Boolean.TRUE.equals(e.get("verified")))
                    .map(e -> (String)e.get("email")).findFirst().orElse(null);
            // The stable provider ID identifies the account; usernames and public emails may change.
            // Missing email is a policy decision in IdentityService: known legacy identities may log in,
            // while new accounts/links still require a verified email. Never invent an address here.
            var attributes=new java.util.HashMap<String,Object>();
            attributes.put("id",user.getName());
            if (email!=null) attributes.put("gavix_verified_email",email);
            return new DefaultOAuth2User(user.getAuthorities(),attributes,"id");
        } catch (RuntimeException ex) {
            throw new OAuth2AuthenticationException(new OAuth2Error("verified_email_unavailable"));
        }
    }
}
