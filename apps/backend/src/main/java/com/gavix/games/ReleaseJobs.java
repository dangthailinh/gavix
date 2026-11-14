package com.gavix.games;

import com.gavix.shared.ApiException;
import java.time.Instant;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
class ReleaseJobs {
    private static final Logger LOG=LoggerFactory.getLogger(ReleaseJobs.class);
    private final ReleaseRepository repo;
    private final GameStorage storage;
    private final ArchiveScanner scanner;
    private final DriveProperties config;
    private final Html5Publisher html;
    ReleaseJobs(ReleaseRepository repo,GameStorage storage,ArchiveScanner scanner,DriveProperties config,Html5Publisher html) {
        this.repo=repo; this.storage=storage; this.scanner=scanner; this.config=config; this.html=html;
    }
    @Scheduled(fixedDelayString="${gavix.drive.poll-ms:15000}")
    void tick() { if (config.enabled() && config.jobsEnabled()) runOne(); }
    void runOne() { repo.claim().ifPresent(this::process); }
    private void process(ReleaseRepository.Row row) {
        try {
            switch (row.view().state()) {
                case "SCANNING" -> {
                    repo.stage(row,"VERIFYING");
                    ReleaseService.verify(row,storage.inspect(row.key()),false);
                    repo.stage(row,"SCANNING");
                    // Scanner owns/closes this stream, including errors and timeouts.
                    try (var stream=storage.open(row.key())) { scanner.scan(stream,row.view().bytes(),row.view().sha256()); }
                    ReleaseService.verify(row,storage.inspect(row.key()),false);
                    if(row.view().platform().equals("HTML5")) {
                        repo.stage(row,"PREPARING_HTML5");
                        long expanded;
                        try(var stream=storage.open(row.key())) { expanded=html.prepare(row.view().id(),stream,row.view().bytes(),row.view().sha256(),row.view().entryPoint()); }
                        repo.htmlReady(row,expanded);
                    }
                    repo.finish(row,"AWAITING_REVIEW",null,0);
                }
                case "PUBLISHING" -> {
                    repo.stage(row,"PUBLISHING");
                    if (!config.scanEnabled()) throw new ApiException(503,"SCANNER_UNAVAILABLE");
                    if (!repo.ownerActive(row)) throw new ApiException(422,"OWNER_UNAVAILABLE");
                    ReleaseService.verify(row,storage.inspect(row.key()),true);
                    storage.publish(row.key());
                    var publishedFile=storage.inspect(row.key());
                    ReleaseService.verify(row,publishedFile,true);
                    if (!publishedFile.publicRead()) throw new ApiException(503,"DRIVE_PUBLICATION_PENDING");
                    repo.published(row);
                }
                case "DELETE_PENDING" -> {
                    repo.stage(row,"CLEANING");
                    if(row.view().platform().equals("HTML5")) html.delete(row.view().id());
                    storage.delete(row.key());
                    // A canceled resumable session can still finish later. Keep its ID and quota reserved
                    // beyond Google's one-week session TTL, repeatedly deleting any late-arriving object.
                    repo.finish(row,Instant.now().isAfter(row.retainUntil()) ? "DELETED" : "DELETE_PENDING",row.view().reason(),3600);
                }
                default -> throw new IllegalStateException("Unexpected worker state");
            }
        } catch (Exception ex) {
            String code=ex instanceof ApiException api ? api.code() : "STORAGE_WORKER_UNAVAILABLE";
            boolean permanent=ex instanceof ApiException api && api.status()<500;
            if (permanent && !row.view().state().equals("DELETE_PENDING")) repo.finish(row,"DELETE_PENDING",code,0);
            else repo.finish(row,row.view().state(),row.view().state().equals("DELETE_PENDING") ? row.view().reason() : code,Math.min(3600,30 * Math.min(row.attempts(),120)));
            LOG.warn("game_release_job_failed release={} state={} code={}",row.view().id(),row.view().state(),code);
        }
    }
}
