package com.gavix.profiles;

import com.gavix.shared.ApiException;
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import static com.gavix.profiles.ProfileDtos.*;

@Service
class ProfileSettingsService {
    private final ProfileRepository repository;
    private final ProfileAccess access;
    private final ProfileQueries queries;
    private final ProfileReadService read;
    ProfileSettingsService(ProfileRepository repository,ProfileAccess access,ProfileQueries queries,ProfileReadService read) {
        this.repository=repository;this.access=access;this.queries=queries;this.read=read;
    }
    @Transactional
    public Settings edit(UUID actor,long version,EditSettings body) {
        access.lockEditable(actor,version);
        if(body.featuredGameIds()!=null && (new HashSet<>(body.featuredGameIds()).size()!=body.featuredGameIds().size() || !queries.published(body.featuredGameIds())))
            throw new ApiException(422,"INVALID_FEATURED_GAMES");
        repository.save(actor,body);
        return read.settings(actor);
    }
}
