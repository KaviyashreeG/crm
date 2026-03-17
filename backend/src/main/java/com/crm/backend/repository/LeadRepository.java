package com.crm.backend.repository;

import com.crm.backend.model.Lead;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface LeadRepository extends MongoRepository<Lead, String> {
    List<Lead> findByAssignedToId(String userId);
    List<Lead> findByAssignedToIdIn(List<String> userIds);
}
