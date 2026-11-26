package com.user.api.enterprise_appsec_lab.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                // Tetap matikan CSRF agar fetch() POST, PATCH, DELETE dari app.js berjalan lancar
                .csrf(csrf -> csrf.disable())
                .authorizeHttpRequests(auth -> auth
                        // Semua halaman & endpoint API wajib login
                        .anyRequest().authenticated()
                )
                // Aktifkan kembali form login bawaan Spring Security
                .formLogin(form -> form
                        // Langsung arahkan ke index.html setelah login sukses (menghindari bug /error?continue)
                        .defaultSuccessUrl("/index.html", true)
                )
                .logout(logout -> logout
                        .logoutSuccessUrl("/login?logout")
                );

        return http.build();
    }
}
