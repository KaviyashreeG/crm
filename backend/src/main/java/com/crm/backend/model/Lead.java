package com.crm.backend.model;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.DocumentReference;

import java.util.Date;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "leads")
public class Lead {
    @Id
    private String id;
    private String name;
    private String email;
    private String phone;
    private String company;
    private String status; // New, Contacted, Qualified, Converted, Lost
    private Double value;
    private String source;
    
    @DocumentReference
    private User assignedTo;
    
    private Date lastContacted;
    private Date createdAt;
    private Date updatedAt;
}
