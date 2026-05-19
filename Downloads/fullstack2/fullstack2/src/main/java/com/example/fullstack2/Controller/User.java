package com.example.fullstack2.Controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.*;
import com.example.fullstack2.Entity.UserEntity;
import com.example.fullstack2.Service.Userservice;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.PutMapping;




@RestController
@RequestMapping("/user")
public class User {
    
    @Autowired
    private Userservice userservice;

    @PostMapping
    public Userservice postUser(@RequestBody UserEntity userentity) {
        return userservice.create(userentity);
    }
    @GetMapping
    public List<UserEntity> getall() {
        return userservice.getall();
    }

    @GetMapping("/{id}")
    public UserEntity getbyid(@PathVariable Long id){
        return userservice.getbyid(id);
    }

    @PutMapping("/{id}")
    public UserEntity update(@PathVariable Long id, @RequestBody UserEntity userentity) {
        return userservice.update(id,userentity);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id){
        userservice.delete(id);
    }
    
    
}

