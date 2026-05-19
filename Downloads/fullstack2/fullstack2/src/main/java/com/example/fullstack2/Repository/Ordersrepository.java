package com.example.fullstack2.Repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.fullstack2.Entity.OrdersEntity;

public interface Ordersrepository extends JpaRepository<OrdersEntity,Long>{

    
}