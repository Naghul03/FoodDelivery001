package com.example.fullstack2.Repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.fullstack2.Entity.RestaurantEntity;

public interface Restaurantrepository extends JpaRepository<RestaurantEntity,Long> {

    
}