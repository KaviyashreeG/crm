package com.crm.backend.security;

import com.crm.backend.model.User;
import com.crm.backend.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Date;

@Component
@lombok.extern.slf4j.Slf4j
public class AdminInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminInitializer(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {
        String adminEmail = "admin@example.com";
        
        if (userRepository.findByEmail(adminEmail).isEmpty()) {
            log.info("No default admin user found. Creating one...");
            
            User admin = new User();
            admin.setName("Super Admin");
            admin.setEmail(adminEmail);
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setRole("Admin");
            admin.setCreatedAt(new Date());
            admin.setUpdatedAt(new Date());
            
            userRepository.save(admin);
            log.info("Default admin user created successfully! Email: " + adminEmail + ", Password: admin123");
        } else {
            log.info("Default admin user already exists.");
        }
    }
}
