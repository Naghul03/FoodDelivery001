package com.example.fullstack2.Repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.fullstack2.Entity.OrderitemEntity;

public interface Orderitemrepository extends JpaRepository<OrderitemEntity,Long>{

    
} 
