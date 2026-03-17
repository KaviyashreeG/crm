package com.crm.backend.controller;

import com.crm.backend.model.Interaction;
import com.crm.backend.model.Lead;
import com.crm.backend.model.User;
import com.crm.backend.repository.InteractionRepository;
import com.crm.backend.repository.LeadRepository;
import com.crm.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.Date;
import java.util.List;

@RestController
@RequestMapping("/api/interactions")
public class InteractionController {

    @Autowired
    private InteractionRepository interactionRepository;

    @Autowired
    private LeadRepository leadRepository;

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/lead/{leadId}")
    public ResponseEntity<?> addInteraction(@PathVariable String leadId, @RequestBody Interaction interaction) {
        UserDetails userDetails = (UserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        User currentUser = userRepository.findByEmail(userDetails.getUsername()).get();

        return leadRepository.findById(leadId).map(lead -> {
            interaction.setLead(lead);
            interaction.setPerformedBy(currentUser);
            interaction.setCreatedAt(new Date());
            interaction.setDate(new Date());
            Interaction saved = interactionRepository.save(interaction);
            return ResponseEntity.ok(saved);
        }).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/lead/{leadId}")
    public List<Interaction> getInteractions(@PathVariable String leadId) {
        return interactionRepository.findByLeadId(leadId);
    }
}
