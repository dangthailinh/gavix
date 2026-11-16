package com.gavix.aigames;

import com.gavix.shared.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.context.annotation.Bean;
import org.springframework.scheduling.concurrent.ThreadPoolTaskScheduler;

@Component
public class AiGameConfiguration {
    private final boolean enabled;
    private final boolean jobsEnabled;
    public AiGameConfiguration(@Value("${gavix.ai-games.enabled:true}") boolean enabled,
            @Value("${gavix.ai-games.jobs-enabled:false}") boolean jobsEnabled) {
        this.enabled=enabled; this.jobsEnabled=jobsEnabled;
    }
    public void requireEnabled() { if (!enabled) throw new ApiException(404,"AI_GAMES_DISABLED"); }
    public boolean runsJobs() { return enabled && jobsEnabled; }
    // Keep unqualified mail/scan/auth schedules off the blocking external crawler.
    @Bean(name="taskScheduler") ThreadPoolTaskScheduler platformScheduler(@Value("${spring.task.scheduling.pool.size:1}") int poolSize) {
        var scheduler=new ThreadPoolTaskScheduler();scheduler.setPoolSize(poolSize);scheduler.setThreadNamePrefix("platform-scheduled-");
        return scheduler;
    }
    @Bean(name="aiGameScheduler") ThreadPoolTaskScheduler scheduler() {
        var scheduler=new ThreadPoolTaskScheduler();scheduler.setPoolSize(1);scheduler.setThreadNamePrefix("ai-game-import-");
        scheduler.setWaitForTasksToCompleteOnShutdown(false);return scheduler;
    }
}
