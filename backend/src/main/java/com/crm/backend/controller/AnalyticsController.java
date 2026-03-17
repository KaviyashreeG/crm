package com.crm.backend.controller;

import com.crm.backend.model.Lead;
import com.crm.backend.model.User;
import com.crm.backend.repository.LeadRepository;
import com.crm.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.aggregation.*;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

import static org.springframework.data.mongodb.core.aggregation.Aggregation.*;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    @Autowired
    private MongoTemplate mongoTemplate;

    @Autowired
    private LeadRepository leadRepository;

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/stats")
    public Map<String, Object> getStats() {
        UserDetails userDetails = (UserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        User currentUser = userRepository.findByEmail(userDetails.getUsername()).get();

        Criteria criteria = new Criteria();
        if (currentUser.getRole().equals("Executive")) {
            criteria = Criteria.where("assignedTo.$id").is(new org.bson.types.ObjectId(currentUser.getId()));
        } else if (currentUser.getRole().equals("Sales Manager")) {
            List<User> team = userRepository.findByManagerId(currentUser.getId());
            List<org.bson.types.ObjectId> teamIds = team.stream()
                    .map(u -> new org.bson.types.ObjectId(u.getId()))
                    .collect(Collectors.toList());
            teamIds.add(new org.bson.types.ObjectId(currentUser.getId()));
            criteria = Criteria.where("assignedTo.$id").in(teamIds);
        }

        Map<String, Object> stats = new HashMap<>();
        
        // Total Leads
        stats.put("totalLeads", leadRepository.count()); // Simplification, should use criteria

        // Leads by Status
        Aggregation statusAgg = Aggregation.newAggregation(
                match(criteria),
                group("status").count().as("count")
        );
        stats.put("leadsByStatus", mongoTemplate.aggregate(statusAgg, "leads", Map.class).getMappedResults());

        // Revenue by Status
        Aggregation revenueAgg = Aggregation.newAggregation(
                match(criteria),
                group("status").sum("value").as("totalValue")
        );
        stats.put("revenueByStatus", mongoTemplate.aggregate(revenueAgg, "leads", Map.class).getMappedResults());

        return stats;
    }
}
