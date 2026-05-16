package com.hiring4u.security;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {

        http
                .csrf(csrf -> csrf.disable())
                .authorizeHttpRequests(auth -> auth

                        // ✅ Allow static files
                        .requestMatchers(
                                "/",
                                "/register.html",
                                "/login.html",
                                "/css/**",
                                "/js/**",
                                "/static/**"
                        ).permitAll()

                        // 🔓 Public endpoints FIRST
                        .requestMatchers("/can/**").permitAll()
                        .requestMatchers("/rec/**").permitAll()

                        // 🔐 Role based
                        .requestMatchers("/candidate/**").hasRole("CANDIDATE")
                        .requestMatchers("/recruiter/**").hasRole("RECRUITER")
                        .requestMatchers("/admin/**").hasRole("ADMIN")

                        .anyRequest().authenticated()
                )
                
                .formLogin(form -> form
                        .loginPage("/login.html")
                        .loginProcessingUrl("/login")
                        .defaultSuccessUrl("/candidate/home", true)
                        .permitAll()
                )
                .logout(logout -> logout.permitAll());

        return http.build();
    }
}