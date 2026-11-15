package com.gavix.profiles;

import com.gavix.shared.ApiException;
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;
import static com.gavix.profiles.ProfileDtos.*;

@Service
@Transactional(readOnly=true,isolation=Isolation.REPEATABLE_READ)
class ProfileReadService {
    private final ProfileRepository repository;
    private final ProfileAccess access;
    private final ProfileQueries queries;
    private final ProfileViewerService viewers;
    private final com.gavix.progression.ProgressionReadService progression;
    ProfileReadService(ProfileRepository repository,ProfileAccess access,ProfileQueries queries,ProfileViewerService viewers,com.gavix.progression.ProgressionReadService progression) {this.repository=repository;this.access=access;this.queries=queries;this.viewers=viewers;this.progression=progression;}
    Profile byHandle(UUID viewer,String handle) {
        if(!handle.matches("[a-z0-9_]{3,32}")) throw new ApiException(404,"PROFILE_NOT_FOUND");
        UUID id=repository.byHandle(handle);
        if(id==null) throw new ApiException(404,"PROFILE_NOT_FOUND");
        return profile(viewer,id);
    }
    Profile profile(UUID viewer,UUID id) {
        var user=access.user(viewer,id);
        var params=queries.params(id,viewer,access.visible(viewer,user,Section.library),access.visible(viewer,user,Section.reviews));
        Map<Section,SectionInfo> sections=new EnumMap<>(Section.class);
        for(var section:Section.values()) {
            boolean visible=access.visible(viewer,user,section);
            sections.put(section,new SectionInfo(visible,visible?queries.count(section,params):null));
        }
        boolean details=access.permits(viewer,user,user.profile());
        return new Profile(user.id(),user.handle(),user.name(),ProfileRepository.User.url(user.avatar()),details?user.bio():null,
                details?ProfileRepository.User.url(user.banner()):null,details?user.createdAt():null,details?queries.featured(id):null,
                sections,new Capabilities(true),progression.profileSummary(viewer,id),viewers.view(viewer,user));
    }
    Page<?> section(UUID viewer,UUID id,Section section,String cursor,int limit) {
        var user=access.section(viewer,id,section);
        return queries.page(section,viewer,queries.params(id,viewer,access.visible(viewer,user,Section.library),access.visible(viewer,user,Section.reviews)),ProfileCursor.parse(cursor,limit));
    }
    Settings settings(UUID actor) {
        var u=access.user(actor,actor); var s=u.sections();
        return new Settings(u.profile(),s.get(Section.library),s.get(Section.reviews),s.get(Section.friends),s.get(Section.followers),s.get(Section.following),
                s.get(Section.activity),s.get(Section.comments),u.comments(),repository.featured(actor),ProfileRepository.User.url(u.avatar()),ProfileRepository.User.url(u.banner()),u.moderated(),u.version(),u.progression(),u.playtime(),u.featuredBadge());
    }
}
