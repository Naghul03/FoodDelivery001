package com.example.fullstack2.Controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.fullstack2.Entity.OrdersEntity;
import com.example.fullstack2.Entity.UserEntity;
import com.example.fullstack2.Service.OrderService;

import java.util.*;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;



@RestController
@RequestMapping("/orders")
public class Orders {
    @Autowired
    private OrderService orders;

    @PostMapping
    public Orders postOrders(@RequestBody OrdersEntity ordersentity) {
        return orders.create(ordersentity);
    }

    @GetMapping
    public List<OrdersEntity> getall() {
        return orders.getall();
    }

    @GetMapping("/{id}")
    public OrdersEntity getbyid(@PathVariable Long id){
        return orders.getbyid(id);
    }

    @PutMapping("/{id}")
    public UserEntity update(@PathVariable Long id, @RequestBody UserEntity userentity) {
        return orders.update(id,orders);
    }
     @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id){
        orders.delete(id);
    }
    
}
