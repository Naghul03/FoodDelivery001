package com.example.fullstack2.Controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.fullstack2.Entity.FoodEntity;
import com.example.fullstack2.Entity.UserEntity;
import com.example.fullstack2.Service.Foodservice;

import java.util.*;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;



@RestController
@RequestMapping("/food")
public class Food {
    
    @Autowired
    private Foodservice food;

    @PostMapping
    public Food postFood(@RequestBody FoodEntity foodentity) {
        
        return food.create(foodentity);
    }

   @GetMapping
    public List<UserEntity> getall() {
        return food.getall();
    }
    
    @GetMapping("/{id}")
    public FoodEntity getbyid(@PathVariable Long id){
        return food.getbyid(id);
    }

    @PutMapping("/{id}")
    public UserEntity update(@PathVariable Long id, @RequestBody FoodEntity foodentity) {
        return food.update(id,foodentity);
    }
    
    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id){
        food.delete(id);
    }
    



    
}

