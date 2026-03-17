package com.crm.backend.controller;

import com.crm.backend.model.Interaction;
import com.crm.backend.model.Lead;
import com.crm.backend.model.User;
import com.crm.backend.repository.LeadRepository;
import com.crm.backend.repository.UserRepository;
import com.crm.backend.security.CrmWebSocketHandler;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.Date;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/leads")
public class LeadController {
    @Autowired
    LeadRepository leadRepository;

    @Autowired
    UserRepository userRepository;
    
    @Autowired
    CrmWebSocketHandler webSocketHandler;

    @Autowired
    com.crm.backend.repository.InteractionRepository interactionRepository;

    @GetMapping
    public List<Lead> getAllLeads() {
        UserDetails userDetails = (UserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        User currentUser = userRepository.findByEmail(userDetails.getUsername()).get();

        if (currentUser.getRole().equals("Admin")) {
            return leadRepository.findAll();
        } else if (currentUser.getRole().equals("Sales Manager")) {
            List<User> team = userRepository.findByManagerId(currentUser.getId());
            List<String> teamIds = team.stream().map(User::getId).collect(Collectors.toList());
            teamIds.add(currentUser.getId());
            return leadRepository.findByAssignedToIdIn(teamIds);
        } else {
            return leadRepository.findByAssignedToId(currentUser.getId());
        }
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'SALES_MANAGER')")
    public ResponseEntity<Lead> createLead(@RequestBody Lead lead) {
        UserDetails userDetails = (UserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        User currentUser = userRepository.findByEmail(userDetails.getUsername()).get();
        
        lead.setAssignedTo(currentUser);
        lead.setCreatedAt(new Date());
        lead.setUpdatedAt(new Date());
        Lead savedLead = leadRepository.save(lead);
        
        webSocketHandler.broadcast("{\"type\": \"LEAD_CREATED\", \"payload\": \"" + savedLead.getId() + "\"}");
        
        return ResponseEntity.ok(savedLead);
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateLeadStatus(@PathVariable String id, @RequestBody java.util.Map<String, String> payload) {
        String status = payload.get("status");
        return leadRepository.findById(id).map(lead -> {
            lead.setStatus(status);
            lead.setUpdatedAt(new Date());
            leadRepository.save(lead);
            
            webSocketHandler.broadcast("{\"type\": \"LEAD_UPDATED\", \"payload\": \"" + lead.getId() + "\"}");
            
            return ResponseEntity.ok(lead);
        }).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/{id}/interactions")
    public ResponseEntity<?> addInteraction(@PathVariable String id, @RequestBody com.crm.backend.model.Interaction interaction) {
        UserDetails userDetails = (UserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        User currentUser = userRepository.findByEmail(userDetails.getUsername()).get();

        return leadRepository.findById(id).map(lead -> {
            interaction.setLead(lead);
            interaction.setPerformedBy(currentUser);
            interaction.setCreatedAt(new Date());
            interaction.setDate(new Date());
            Interaction saved = interactionRepository.save(interaction);
            return ResponseEntity.ok(saved);
        }).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}/interactions")
    public List<com.crm.backend.model.Interaction> getInteractions(@PathVariable String id) {
        return interactionRepository.findByLeadId(id);
    }
}
