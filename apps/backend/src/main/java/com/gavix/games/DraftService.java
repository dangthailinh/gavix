package com.gavix.games;

import com.gavix.identity.application.CreatorAccess;
import com.gavix.identity.domain.AccountPrincipal;
import com.gavix.shared.ApiException;
import java.util.UUID;
import org.springframework.stereotype.Service;
import tools.jackson.databind.ObjectMapper;

@Service
class DraftService {
    private final DraftRepository drafts;
    private final CreatorAccess access;
    private final ObjectMapper json;
    private final StudioMedia media;
    DraftService(DraftRepository drafts, CreatorAccess access, ObjectMapper json, StudioMedia media) {
        this.drafts = drafts; this.access = access; this.json = json; this.media = media;
    }
    DraftDtos.Page page(AccountPrincipal actor, int page) {
        access.requireCreator(actor);
        return drafts.page(actor.id(), page);
    }
    DraftDtos.Draft get(AccountPrincipal actor, UUID id) {
        access.requireCreator(actor);
        return drafts.owned(actor.id(), id);
    }
    DraftDtos.Draft create(AccountPrincipal actor, DraftDtos.Create request) {
        access.requireCreator(actor);
        var metadata = normalize(request.metadata());
        media.validateReferences(actor.id(), null, metadata.presentation());
        return drafts.create(actor.id(), request.clientRequestId(), metadata, json.writeValueAsString(metadata));
    }
    DraftDtos.Draft update(AccountPrincipal actor, UUID id, String match, DraftDtos.Metadata metadata) {
        access.requireCreator(actor);
        if (match == null) throw new ApiException(428, "DRAFT_VERSION_REQUIRED");
        if (!match.matches("\"[0-9]{1,18}\"")) throw new ApiException(400, "INVALID_DRAFT_VERSION");
        var clean = normalize(metadata);
        media.validateReferences(actor.id(), id, clean.presentation());
        return drafts.update(actor.id(), id, Long.parseLong(match.substring(1, match.length()-1)), clean);
    }
    private DraftDtos.Metadata normalize(DraftDtos.Metadata body) {
        String title = body.title().strip(), description = body.description().strip();
        if (title.length() < 2 || description.length() < 10) throw new ApiException(422, "VALIDATION_FAILED");
        return new DraftDtos.Metadata(title, description, body.category(), body.platform(), body.aiAssisted(),
                GameCategories.resolve(body.category(), body.categories()), GamePresentation.orEmpty(body.presentation()));
    }
}
