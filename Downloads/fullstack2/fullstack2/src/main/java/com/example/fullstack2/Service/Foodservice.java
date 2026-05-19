package com.example.fullstack2.Service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.*;

import com.example.fullstack2.Entity.FoodEntity;
import com.example.fullstack2.Entity.OrdersEntity;
import com.example.fullstack2.Repository.Foodrepository;
import com.example.fullstack2.Repository.Ordersrepository;

@Service
public class Foodservice {
    @Autowired
    private Foodrepository foodrepository;

    public FoodEntity create(FoodEntity foodentity) {
        return foodrepository.save(foodentity);
    }

    public List<FoodEntity> getall() {
        return foodrepository.findAll();
    }

    public FoodEntity getbyid(Long id) {
        return foodrepository.findById(id).orElseThrow(); 
    }

    public FoodEntity update(Long id, FoodEntity updated) {
        FoodEntity user = getbyid(id);
        user.setName(updated.getName());
        return foodrepository.save(user);
    }

    public void delete(Long id) {
        foodrepository.deleteById(id);
    }
}
