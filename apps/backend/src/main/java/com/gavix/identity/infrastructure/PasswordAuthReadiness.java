package com.gavix.identity.infrastructure;

import com.gavix.identity.AuthProperties;
import java.util.Locale;
import org.springframework.boot.mail.autoconfigure.MailProperties;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.stereotype.Component;

/** Reject an HTTPS registration deployment that cannot deliver verification/reset mail safely. */
@Component
@EnableConfigurationProperties(MailProperties.class)
final class PasswordAuthReadiness {
    PasswordAuthReadiness(AuthProperties auth, MailProperties mail) {
        if (!auth.passwordAuthEnabled() || !auth.origin().startsWith("https:")) return;
        if (!auth.mailJobsEnabled()) fail("MAIL_JOBS_ENABLED must be true before enabling password authentication");
        String host = mail.getHost() == null ? "" : mail.getHost().strip().toLowerCase(Locale.ROOT);
        if (host.isEmpty() || host.equals("localhost") || host.equals("127.0.0.1") || host.equals("::1")
                || host.equals("mailpit") || host.endsWith(".invalid") || host.endsWith(".example"))
            fail("Configure a production SMTP_HOST before enabling password authentication");
        String from = auth.mailFrom() == null ? "" : auth.mailFrom().strip();
        if (!from.matches("[^\\s@<>]+@[^\\s@<>]+\\.[^\\s@<>]+")
                || from.toLowerCase(Locale.ROOT).matches(".*\\.(example|invalid|test)$"))
            fail("Configure a verified MAIL_FROM address before enabling password authentication");
        var settings = mail.getProperties();
        boolean tls = Boolean.parseBoolean(settings.get("mail.smtp.ssl.enable"))
                || (Boolean.parseBoolean(settings.get("mail.smtp.starttls.enable"))
                && Boolean.parseBoolean(settings.get("mail.smtp.starttls.required")));
        if (!tls || !Boolean.parseBoolean(settings.get("mail.smtp.ssl.checkserveridentity")))
            fail("SMTP requires TLS and server identity verification on HTTPS deployments");
        if (Boolean.parseBoolean(settings.get("mail.smtp.auth"))
                && (mail.getUsername() == null || mail.getUsername().isBlank()
                || mail.getPassword() == null || mail.getPassword().isBlank()))
            fail("SMTP_AUTH requires SMTP_USERNAME and SMTP_PASSWORD");
    }
    private static void fail(String message) { throw new IllegalArgumentException(message); }
}
