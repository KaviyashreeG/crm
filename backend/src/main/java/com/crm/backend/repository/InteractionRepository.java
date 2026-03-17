package com.crm.backend.repository;

import com.crm.backend.model.Interaction;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface InteractionRepository extends MongoRepository<Interaction, String> {
    List<Interaction> findByLeadId(String leadId);
}
