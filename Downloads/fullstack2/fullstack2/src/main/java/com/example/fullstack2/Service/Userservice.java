package com.example.fullstack2.Service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.*;
import com.example.fullstack2.Entity.UserEntity;
import com.example.fullstack2.Repository.Userepository;

@Service
public class Userservice {
    
    @Autowired
    private Userepository userepository;

    public UserEntity create(UserEntity userentity) {
        return userepository.save(userentity);
    }

    public List<UserEntity> getall() {
        return userepository.findAll();
    }

    public UserEntity getbyid(Long id) {
        return userepository.findById(id).orElseThrow(); 
    }

    public UserEntity update(Long id, UserEntity updated) {
        UserEntity user = getbyid(id);
        user.setName(updated.getName());
        return userepository.save(user);
    }

    public void delete(Long id) {
        userepository.deleteById(id);
    }


}

