package com.gavix.identity.infrastructure;

import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.*;
import jakarta.mail.Session;
import jakarta.mail.internet.MimeMessage;

/** Bounded loopback SMTP receiver: exercises JavaMail transport without external mail or credentials. */
final class SmtpTestInbox implements AutoCloseable {
    private final ServerSocket server;
    private final ExecutorService executor;
    private final BlockingQueue<byte[]> messages = new ArrayBlockingQueue<>(8);
    SmtpTestInbox() throws IOException {
        server = new ServerSocket(0, 8, InetAddress.getByName("127.0.0.1"));
        executor = Executors.newSingleThreadExecutor(r -> {var thread=new Thread(r,"smtp-test-inbox");thread.setDaemon(true);return thread;});
        executor.submit(() -> {
            while (!server.isClosed()) {
                try (var socket=server.accept()) { receive(socket); }
                catch (IOException ignored) { if(server.isClosed()) return; }
            }
        });
    }
    int port() {return server.getLocalPort();}
    private void receive(Socket socket) throws IOException {
        socket.setSoTimeout(5000);
        var input=new BufferedReader(new InputStreamReader(socket.getInputStream(),StandardCharsets.UTF_8));
        var output=new PrintWriter(new OutputStreamWriter(socket.getOutputStream(),StandardCharsets.UTF_8),true);
        output.print("220 localhost fixture SMTP\r\n");output.flush();
        for(String line;(line=input.readLine())!=null;) {
            if(line.equals("DATA")) {
                output.print("354 Send message\r\n");output.flush();
                var body=new StringBuilder();
                while((line=input.readLine())!=null && !line.equals(".")) {
                    body.append(line.startsWith("..")?line.substring(1):line).append("\r\n");
                    if(body.length()>65536) throw new IOException("SMTP test message limit");
                }
                if(!messages.offer(body.toString().getBytes(StandardCharsets.UTF_8))) throw new IOException("SMTP test inbox full");
                output.print("250 Queued\r\n");
            } else if(line.equals("QUIT")) {output.print("221 Bye\r\n");output.flush();return;}
            else output.print("250 OK\r\n");
            output.flush();
        }
    }
    String takeToken(String expectedRecipient) throws Exception {
        byte[] bytes=messages.poll(10,TimeUnit.SECONDS);
        if(bytes==null) throw new AssertionError("Verification/reset email was not delivered by SMTP");
        var mail=new MimeMessage(Session.getInstance(new java.util.Properties()),new ByteArrayInputStream(bytes));
        if(!mail.getAllRecipients()[0].toString().equals(expectedRecipient)) throw new AssertionError("Unexpected SMTP recipient");
        var match=java.util.regex.Pattern.compile("#token=([A-Za-z0-9_-]+)").matcher((String)mail.getContent());
        if(!match.find()) throw new AssertionError("Missing email verification/reset link");
        return match.group(1);
    }
    @Override public void close() throws IOException { server.close();executor.shutdownNow(); }
}
