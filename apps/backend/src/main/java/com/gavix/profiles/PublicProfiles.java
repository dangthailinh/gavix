package com.gavix.profiles;

import java.util.*;
import org.springframework.stereotype.Service;
import static com.gavix.profiles.ProfileDtos.*;

/** Public identity projection; never returns account/private DTOs. Batch calls avoid N+1 reads. */
@Service
public class PublicProfiles {
    public record Projection(Identity identity,String bio) {}
    private final ProfileRepository profiles;
    private final ProfileAccess access;
    PublicProfiles(ProfileRepository profiles,ProfileAccess access) {this.profiles=profiles;this.access=access;}
    public Map<UUID,Projection> project(Collection<UUID> ids,UUID viewer) {
        var users=profiles.users(ids,viewer);
        Map<UUID,Projection> result=new HashMap<>();
        for(UUID id:ids) {
            var user=users.get(id);
            if(user==null || !user.status().equals("ACTIVE") || user.moderated()) {
                result.put(id,new Projection(new Identity(id,"unavailable","GAVIX user",null),""));
            } else {
                result.put(id,new Projection(user.identity(),access.permits(viewer,user,user.profile())?user.bio():""));
            }
        }
        return result;
    }
    public Projection project(UUID id,UUID viewer) { return project(List.of(id),viewer).get(id); }
}
