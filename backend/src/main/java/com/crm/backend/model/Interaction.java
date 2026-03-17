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
@Document(collection = "interactions")
public class Interaction {
    @Id
    private String id;
    
    @DocumentReference
    private Lead lead;
    
    private String type; // Call, Email, Meeting, Note
    private String content;
    
    @DocumentReference
    private User performedBy;
    
    private Date date;
    private Date createdAt;
}
