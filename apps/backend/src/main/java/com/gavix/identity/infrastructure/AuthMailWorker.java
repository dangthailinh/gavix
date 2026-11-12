package com.gavix.identity.infrastructure;

import java.security.SecureRandom;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.Base64;
import java.util.UUID;
import com.gavix.identity.AuthProperties;
import com.gavix.identity.application.IdentityService;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionTemplate;

@Component
public class AuthMailWorker {
    private final JdbcTemplate jdbc;
    private final JavaMailSender sender;
    private final TransactionTemplate transactions;
    private final AuthProperties properties;
    private final SecureRandom random = new SecureRandom();
    public AuthMailWorker(JdbcTemplate jdbc, JavaMailSender sender, TransactionTemplate transactions, AuthProperties properties) {
        this.jdbc=jdbc; this.sender=sender; this.transactions=transactions; this.properties=properties;
    }
    @Scheduled(fixedDelay=5000)
    public void poll() {
        if (properties.mailJobsEnabled() && properties.passwordAuthEnabled()) processOne();
    }
    public void processOne() {
        transactions.executeWithoutResult(tx -> {
            // Skip locked allows multiple workers; send is bounded by configured SMTP timeouts.
            var jobs = jdbc.queryForList("SELECT * FROM auth_mail_jobs WHERE available_at<=now() AND attempts<8 ORDER BY available_at LIMIT 1 FOR UPDATE SKIP LOCKED");
            if (jobs.isEmpty()) return;
            var job = jobs.getFirst();
            UUID jobId = (UUID) job.get("id");
            UUID userId = (UUID) job.get("user_id");
            String purpose = (String) job.get("purpose");
            // Do not lock users after the job: reset takes the user lock before deleting jobs.
            var users = jdbc.queryForList("SELECT email,status,email_verified_at FROM users WHERE id=?", userId);
            if (users.isEmpty() || !"ACTIVE".equals(users.getFirst().get("status"))
                    || ("VERIFY_EMAIL".equals(purpose) && users.getFirst().get("email_verified_at") != null)) {
                jdbc.update("DELETE FROM auth_mail_jobs WHERE id=?", jobId);
                return;
            }
            byte[] bytes = new byte[32]; random.nextBytes(bytes);
            String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
            var expiry = Instant.now().plus("VERIFY_EMAIL".equals(purpose) ? properties.verificationTtl() : properties.tokenTtl());
            UUID tokenId = UUID.randomUUID();
            jdbc.update("INSERT INTO auth_tokens(id,user_id,purpose,token_hash,expires_at) VALUES (?,?,?,?,?)",
                    tokenId, userId, purpose, IdentityService.tokenHash(token), Timestamp.from(expiry));
            String action = "VERIFY_EMAIL".equals(purpose) ? "verify" : "reset";
            String link = properties.origin() + "/" + job.get("locale") + "/auth/" + action + "#token=" + token;
            var mail = new SimpleMailMessage();
            mail.setFrom(properties.mailFrom()); mail.setTo((String) users.getFirst().get("email"));
            boolean vi = "vi".equals(job.get("locale"));
            mail.setSubject("GAVIX — " + ("verify".equals(action) ? (vi ? "Xác minh email" : "Verify email") : (vi ? "Đặt lại mật khẩu" : "Reset password")));
            mail.setText((vi ? "Mở liên kết để tiếp tục: " : "Open this link to continue: ") + link
                    + "\n" + (vi ? "Nếu bạn không yêu cầu, hãy bỏ qua email này." : "If you did not request this, ignore this email."));
            try {
                sender.send(mail);
                jdbc.update("DELETE FROM auth_mail_jobs WHERE id=?", jobId);
            } catch (MailException ex) {
                // Never log the exception: transport errors may contain recipient or message contents.
                jdbc.update("DELETE FROM auth_tokens WHERE id=?", tokenId);
                jdbc.update("UPDATE auth_mail_jobs SET attempts=attempts+1, available_at=now()+interval '5 minutes' WHERE id=?", jobId);
            }
        });
    }
    @Scheduled(cron="0 15 * * * *")
    public void cleanup() {
        if (!properties.mailJobsEnabled()) return;
        jdbc.update("DELETE FROM auth_tokens WHERE expires_at < now()-interval '24 hours'");
        jdbc.update("DELETE FROM auth_mail_jobs WHERE created_at < now()-interval '7 days'");
    }
}
