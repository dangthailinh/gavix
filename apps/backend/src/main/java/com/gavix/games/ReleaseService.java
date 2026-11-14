package com.gavix.games;

import com.gavix.identity.application.CreatorAccess;
import com.gavix.identity.domain.AccountPrincipal;
import com.gavix.shared.ApiException;
import java.time.Instant;
import java.util.UUID;
import org.springframework.stereotype.Service;

@Service
class ReleaseService {
    private final ReleaseRepository repo;
    private final GameStorage storage;
    private final DriveProperties config;
    private final UploadCipher cipher;
    private final CreatorAccess access;
    private final Html5Properties html;
    private final StudioMedia media;
    ReleaseService(ReleaseRepository repo, GameStorage storage, DriveProperties config, UploadCipher cipher, CreatorAccess access, Html5Properties html, StudioMedia media) {
        this.repo=repo; this.storage=storage; this.config=config; this.cipher=cipher; this.access=access; this.html=html; this.media=media;
    }
    GameDtos.Config config() { return new GameDtos.Config(config.enabled(), config.scanEnabled(), DriveProperties.MAX_FILE, DriveProperties.USER_QUOTA, 2, html.enabled()); }
    void enabled() { if (!config.enabled()) throw new ApiException(503,"DRIVE_DISABLED"); }
    GameDtos.Ticket create(AccountPrincipal actor, GameDtos.Create body) {
        enabled(); access.requireCreator(actor);
        GameCategories.resolve(body.category(),body.categories());
        SafeHtmlArchive.validateEntry(body.entryPoint());
        media.validateReferences(actor.id(),body.gameId(),body.presentation());
        if(body.platform().equals("HTML5") && !html.enabled()) throw new ApiException(503,"HTML5_DISABLED");
        var existing = repo.findRequest(actor.id(), body.clientRequestId());
        if (existing.isPresent()) {
            sameRequest(existing.get().view(),body);
            return ticket(actor, existing.get().view().id());
        }
        String key = storage.allocateId();
        var row = repo.reserve(actor.id(), body, key);
        if (!row.key().equals(key)) { sameRequest(row.view(),body); return ticket(actor, row.view().id()); }
        try {
            String uri = storage.begin(row.key(), row.view().id(), row.view().bytes());
            repo.uploadReady(row.view().id(), cipher.encrypt(row.view().id(), uri));
        } catch (RuntimeException ex) { repo.discard(row.view().id(), "UPLOAD_INITIALIZATION_FAILED"); throw ex; }
        return ticket(actor, row.view().id());
    }
    private static void sameRequest(GameDtos.Release old,GameDtos.Create body) {
        if (!old.sha256().equals(body.sha256()) || old.bytes()!=body.bytes() || !old.title().equals(body.title().strip())
                || !old.versionLabel().equals(body.versionLabel()) || !old.description().equals(body.description().strip())
                || !old.categories().equals(GameCategories.resolve(body.category(),body.categories())) || !old.platform().equals(body.platform())
                || old.aiAssisted()!=body.aiAssisted() || !old.fileName().equals(body.fileName())
                || !java.util.Objects.equals(old.entryPoint(),body.entryPoint())
                || !old.presentation().equals(GamePresentation.orEmpty(body.presentation()))
                || (body.gameId()!=null && !old.gameId().equals(body.gameId())))
            throw new ApiException(409,"IDEMPOTENCY_CONFLICT");
    }
    GameDtos.Ticket ticket(AccountPrincipal actor, UUID id) {
        enabled(); access.requireCreator(actor);
        var row = repo.owned(id, actor.id());
        if (!row.view().state().equals("UPLOADING") || !Instant.now().isBefore(row.view().expiresAt()) || row.session()==null)
            throw new ApiException(409,"UPLOAD_NOT_RESUMABLE");
        return new GameDtos.Ticket(row.view(), cipher.decrypt(id,row.session()));
    }
    static void verify(ReleaseRepository.Row row, GameStorage.FileInfo file, boolean publicAllowed) {
        if (file.bytes()!=row.view().bytes() || !file.sha256().equals(row.view().sha256()) || (!publicAllowed && file.publicRead()))
            throw new ApiException(422,"FILE_HASH_OR_ACCESS_MISMATCH");
    }
    GameDtos.Release complete(AccountPrincipal actor, UUID id) {
        enabled(); access.requireCreator(actor);
        var row = repo.owned(id,actor.id());
        if (row.view().state().equals("UPLOADING")) {
            if (!Instant.now().isBefore(row.view().expiresAt())) throw new ApiException(409,"UPLOAD_EXPIRED");
            verify(row,storage.inspect(row.key()),false);
            repo.queue(id);
        } else if (row.view().state().equals("CREATING") || row.view().state().equals("DELETE_PENDING") || row.view().state().equals("DELETED"))
            throw new ApiException(409,"UPLOAD_NOT_RESUMABLE");
        return repo.get(id).view();
    }
    GameDtos.Page own(AccountPrincipal actor,int page) { return repo.page(actor.id(),false,null,null,null,page); }
    void remove(AccountPrincipal actor,UUID id, boolean moderator) {
        enabled(); if (!moderator) repo.owned(id,actor.id()); else repo.get(id);
        repo.discard(id,"WITHDRAWN");
    }
    GameDtos.Page catalog(String q,String category,String type,int page) { return repo.page(null,false,q,category,type,page); }
    GameDtos.Page reviewQueue(int page) { return repo.page(null,true,null,null,null,page); }
    GameDtos.Release review(AccountPrincipal actor,UUID id,boolean approved) {
        return review(actor,id,approved,null);
    }
    GameDtos.Release review(AccountPrincipal actor,UUID id,boolean approved,String note) {
        enabled(); if (approved && !config.scanEnabled()) throw new ApiException(503,"SCANNER_UNAVAILABLE");
        return repo.review(id,actor.id(),approved,note==null?null:note.strip()).view();
    }
    String download(UUID game) {
        enabled(); var row=repo.current(game);
        try { verify(row,storage.inspect(row.key()),true); }
        catch (ApiException ex) { if (ex.status()<500) repo.discard(row.view().id(),"FILE_CHANGED_AFTER_REVIEW"); throw ex; }
        // Re-read after the upstream check so a concurrent withdrawal stops issuing new links.
        if (!repo.current(game).view().id().equals(row.view().id())) throw new ApiException(409,"DOWNLOAD_UNAVAILABLE");
        return storage.downloadPage(row.key());
    }
}
