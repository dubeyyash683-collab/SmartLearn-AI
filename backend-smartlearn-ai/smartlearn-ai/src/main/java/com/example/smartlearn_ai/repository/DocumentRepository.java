package com.example.smartlearn_ai.repository;

import com.example.smartlearn_ai.entity.Document;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DocumentRepository extends JpaRepository<Document, Long> {

    // Get all documents uploaded by a user
    List<Document> findByUser_IdOrderByUploadedAtDesc(Long userId);

    // Find a particular document belonging to a user
    Optional<Document> findByIdAndUser_Id(Long documentId, Long userId);

    // Count total documents uploaded by a user
    long countByUser_Id(Long userId);
}