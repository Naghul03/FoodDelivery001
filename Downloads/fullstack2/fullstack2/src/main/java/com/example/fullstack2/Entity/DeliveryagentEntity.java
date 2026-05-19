package com.example.fullstack2.Entity;

import java.time.LocalTime;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
public class DeliveryagentEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY) 
    private Long deliveryAgent_id;

    private String name;
    private LocalTime time;
    
}