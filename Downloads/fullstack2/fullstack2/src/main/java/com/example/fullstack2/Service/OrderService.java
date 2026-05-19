package com.example.fullstack2.Service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.*;

import com.example.fullstack2.Entity.OrdersEntity;

import com.example.fullstack2.Repository.Ordersrepository;


@Service
public class OrderService {
    @Autowired
    private Ordersrepository ordersrepository;

    public OrdersEntity create(OrdersEntity ordersentity) {
        return ordersrepository.save(ordersentity);
    }

    public List<OrdersEntity> getall() {
        return ordersrepository.findAll();
    }

    public OrdersEntity getbyid(Long id) {
        return ordersrepository.findById(id).orElseThrow(); 
    }

    public OrdersEntity update(Long id, OrdersEntity updated) {
        OrdersEntity user = getbyid(id);
        user.setName(updated.getName());
        return ordersrepository.save(user);
    }

    public void delete(Long id) {
        ordersrepository.deleteById(id);
    }
}
