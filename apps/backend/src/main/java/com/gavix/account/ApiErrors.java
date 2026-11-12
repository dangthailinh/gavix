package com.gavix.account;

import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.http.converter.HttpMessageNotReadableException;

@RestControllerAdvice
public class ApiErrors {
    @ExceptionHandler(AccountException.class)
    ResponseEntity<ProblemDetail> account(AccountException error) { return problem(error.status(), error.getMessage()); }
    @ExceptionHandler({MethodArgumentNotValidException.class, HttpMessageNotReadableException.class})
    ResponseEntity<ProblemDetail> validation(Exception error) { return problem(400, "INVALID_INPUT"); }
    private ResponseEntity<ProblemDetail> problem(int status, String code) {
        var body = ProblemDetail.forStatus(status);
        body.setTitle(code);
        body.setProperty("code", code);
        return ResponseEntity.status(status).body(body);
    }
}
