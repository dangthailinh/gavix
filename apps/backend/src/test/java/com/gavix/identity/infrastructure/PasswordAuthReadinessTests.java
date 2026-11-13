package com.gavix.identity.infrastructure;

import com.gavix.identity.AuthProperties;
import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.springframework.boot.mail.autoconfigure.MailProperties;
import static org.assertj.core.api.Assertions.*;

class PasswordAuthReadinessTests {
    AuthProperties auth(String origin, boolean enabled, boolean jobs, String from) {
        return new AuthProperties(origin,from,jobs,enabled,Duration.ofMinutes(30),Duration.ofDays(1),Duration.ofDays(7),"","","","");
    }
    MailProperties mail() {
        var mail = new MailProperties(); mail.setHost("smtp.provider.com"); mail.setPort(587);
        mail.getProperties().put("mail.smtp.starttls.enable","true");
        mail.getProperties().put("mail.smtp.starttls.required","true");
        mail.getProperties().put("mail.smtp.ssl.checkserveridentity","true");
        return mail;
    }
    @Test void disabledFeatureAndLoopbackDevelopmentRemainUsable() {
        new PasswordAuthReadiness(auth("https://gavix.example",false,false,""),new MailProperties());
        new PasswordAuthReadiness(auth("http://localhost:8080",true,false,"noreply@gavix.example"),new MailProperties());
    }
    @Test void productionRequiresMailWorkerAndRealSenderConfiguration() {
        assertThatThrownBy(() -> new PasswordAuthReadiness(auth("https://gavix.example",true,false,"sender@domain.com"),mail())).hasMessageContaining("MAIL_JOBS_ENABLED");
        assertThatThrownBy(() -> new PasswordAuthReadiness(auth("https://gavix.example",true,true,"sender@domain.com"),new MailProperties())).hasMessageContaining("SMTP_HOST");
        assertThatThrownBy(() -> new PasswordAuthReadiness(auth("https://gavix.example",true,true,"noreply@gavix.example"),mail())).hasMessageContaining("MAIL_FROM");
    }
    @Test void opportunisticTlsAndDisabledCertificateIdentityAreRejected() {
        var auth=auth("https://gavix.example",true,true,"sender@domain.com");var mail=mail();
        mail.getProperties().put("mail.smtp.starttls.required","false");
        assertThatThrownBy(() -> new PasswordAuthReadiness(auth,mail)).hasMessageContaining("TLS");
        mail.getProperties().put("mail.smtp.starttls.required","true");
        mail.getProperties().put("mail.smtp.ssl.checkserveridentity","false");
        assertThatThrownBy(() -> new PasswordAuthReadiness(auth,mail)).hasMessageContaining("identity");
    }
    @Test void authenticatedSmtpNeedsBothCredentialsAndNeverPrintsThem() {
        var auth=auth("https://gavix.example",true,true,"sender@domain.com");var mail=mail();
        mail.getProperties().put("mail.smtp.auth","true");mail.setUsername("fixture-user");
        assertThatThrownBy(() -> new PasswordAuthReadiness(auth,mail)).hasMessageContaining("SMTP_PASSWORD").hasMessageNotContaining("fixture-user");
        mail.setPassword("fixture-secret");new PasswordAuthReadiness(auth,mail);
    }
    @Test void implicitTlsAndRequiredStartTlsAreAccepted() {
        var auth=auth("https://gavix.example",true,true,"sender@domain.com");var mail=mail();
        new PasswordAuthReadiness(auth,mail);
        mail.getProperties().put("mail.smtp.starttls.enable","false");mail.getProperties().put("mail.smtp.ssl.enable","true");
        new PasswordAuthReadiness(auth,mail);
    }
}
