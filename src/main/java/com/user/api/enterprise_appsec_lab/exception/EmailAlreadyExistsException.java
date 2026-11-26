package com.user.api.enterprise_appsec_lab.exception;

public class EmailAlreadyExistsException  extends RuntimeException{
    public EmailAlreadyExistsException(String email){
        super("Email already registered: " + email);
    }
}
