package com.gavix.identity.api;

import java.io.IOException;
import java.net.URI;
import java.util.Locale;
import java.util.UUID;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.dao.DataAccessException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import tools.jackson.databind.ObjectMapper;

@RestControllerAdvice
public class ApiProblems {
    private final ObjectMapper mapper;
    public ApiProblems(ObjectMapper mapper) { this.mapper = mapper; }

    private ProblemDetail problem(int status, String code, HttpServletRequest request) {
        var problem = ProblemDetail.forStatus(status);
        problem.setType(URI.create("urn:gavix:problem:" + code.toLowerCase(Locale.ROOT).replace('_', '-')));
        problem.setTitle(code.replace('_', ' '));
        problem.setDetail("Request could not be completed.");
        problem.setInstance(URI.create(request.getRequestURI()));
        problem.setProperty("code", code);
        problem.setProperty("requestId", UUID.randomUUID().toString());
        return problem;
    }

    public void write(HttpServletRequest request, HttpServletResponse response, int status, String code) throws IOException {
        response.setStatus(status);
        response.setContentType("application/problem+json");
        response.setHeader("Cache-Control", "no-store");
        mapper.writeValue(response.getOutputStream(), problem(status, code, request));
    }

    @ExceptionHandler(com.gavix.shared.ApiException.class)
    ResponseEntity<ProblemDetail> auth(com.gavix.shared.ApiException ex, HttpServletRequest request) {
        var response=ResponseEntity.status(ex.status()).header("Cache-Control", "no-store");
        if(ex.status()==429) response.header("Retry-After","60");
        return response.body(problem(ex.status(), ex.code(), request));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<ProblemDetail> validation(MethodArgumentNotValidException ex, HttpServletRequest request) {
        var problem = problem(422, "VALIDATION_FAILED", request);
        problem.setProperty("errors", ex.getBindingResult().getFieldErrors().stream()
                .map(error -> java.util.Map.of("field", error.getField(), "code", "INVALID", "params", java.util.Map.of()))
                .toList());
        return ResponseEntity.unprocessableContent().body(problem);
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    ResponseEntity<ProblemDetail> malformed(HttpServletRequest request) {
        return ResponseEntity.badRequest().body(problem(400, "INVALID_REQUEST", request));
    }

    @ExceptionHandler({org.springframework.web.method.annotation.MethodArgumentTypeMismatchException.class,
            org.springframework.web.bind.MissingServletRequestParameterException.class})
    ResponseEntity<ProblemDetail> invalidParameter(HttpServletRequest request) {
        return ResponseEntity.badRequest().body(problem(400,"INVALID_REQUEST",request));
    }

    @ExceptionHandler(org.springframework.web.HttpMediaTypeNotSupportedException.class)
    ResponseEntity<ProblemDetail> unsupportedMedia(HttpServletRequest request) {
        return ResponseEntity.status(415).body(problem(415,"MEDIA_TYPE_UNSUPPORTED",request));
    }
    @ExceptionHandler(DataAccessException.class)
    ResponseEntity<ProblemDetail> unavailable(HttpServletRequest request) {
        return ResponseEntity.status(503).header("Retry-After","5")
                .body(problem(503,"DEPENDENCY_UNAVAILABLE",request));
    }
}
