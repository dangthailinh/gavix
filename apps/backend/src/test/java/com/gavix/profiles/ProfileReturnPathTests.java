package com.gavix.profiles;

import com.gavix.identity.infrastructure.SafeReturnPath;
import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.assertThat;

class ProfileReturnPathTests {
    @Test void socialDestinationsRemainStrictlyLocal() {
        for (String path : new String[]{"/vi/profile","/vi/profile/settings","/en/friends","/en/notifications",
                "/vi/u/creator_one","/vi/profiles/11111111-1111-1111-1111-111111111111"}) {
            assertThat(SafeReturnPath.normalize(path,"vi")).isEqualTo(path);
        }
        for (String path : new String[]{"//evil.test","https://evil.test","/vi/u/%2f%2fevil.test",
                "/vi/u/name?next=//evil.test","/vi/profile/settings/../admin","/vi/profiles/not-a-uuid",
                "/vi/profile#//evil.test","/vi/u/name\r\nLocation: https://evil.test"}) {
            assertThat(SafeReturnPath.normalize(path,"vi")).isEqualTo("/vi/account");
        }
    }
}
