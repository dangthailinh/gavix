package com.gavix.aigames;

import java.net.URI;
import java.util.Set;
import com.gavix.shared.ApiException;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
class AiGameImportWorker {
    private final AiGameConfiguration config; private final AiGameRepository repo; private final AiGameFetcher fetcher;
    private final AiGameRobots robots; private final TryAiGameSource tryai; private final Ai8GameSource ai8;private final AiGameEmbedCheck checks;
    AiGameImportWorker(AiGameConfiguration config,AiGameRepository repo,AiGameFetcher fetcher,AiGameRobots robots,TryAiGameSource tryai,Ai8GameSource ai8,AiGameEmbedCheck checks) {
        this.config=config;this.repo=repo;this.fetcher=fetcher;this.robots=robots;this.tryai=tryai;this.ai8=ai8;this.checks=checks;
    }
    @Scheduled(scheduler="aiGameScheduler",fixedDelayString="${gavix.ai-games.poll-ms:1000}") void tick() {if(config.runsJobs())runOne();}
    void runOne() {repo.claim().ifPresent(work->{
        try {
            if(work.kind().equals("CHECK"))repo.checked(work,checks.check(work.url()));
            else {
                String current=work.url();AiGameFetcher.Response response=null;
                for(int hop=0;hop<5;hop++) {
                    URI uri=AiGameUrls.checked(current);String host=work.source().equals("TRYAIGAME")?"tryaigame.com":"ai8games.com";
                    if(!uri.getHost().equals(host))throw new AiGameFetcher.Failure("AI_SOURCE_REDIRECT_DENIED",0);
                    robots.requireAllowed(current);response=fetcher.get(current,2*1024*1024,true);
                    if(Set.of(301,302,303,307,308).contains(response.status())) {current=uri.resolve(response.header("location")).toString();response=null;continue;}
                    break;
                }
                if(response==null || response.status()!=200)throw new AiGameFetcher.Failure("AI_SOURCE_HTTP_ERROR",30);
                repo.parsed(work,(work.source().equals("TRYAIGAME")?tryai:ai8).parse(current,response.body()));
            }
        } catch(AiGameFetcher.Failure e) {repo.failed(work,e.code,e.retrySeconds);}
        catch(ApiException e) {repo.failed(work,e.code(),0);}
        catch(RuntimeException e) {repo.failed(work,"AI_IMPORT_FAILED",30);}
    });}
}
