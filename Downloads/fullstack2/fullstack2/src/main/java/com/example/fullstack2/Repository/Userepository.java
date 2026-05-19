package com.example.fullstack2.Repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.fullstack2.Entity.UserEntity;

public interface Userepository extends JpaRepository<UserEntity,Long> {

    
} 
