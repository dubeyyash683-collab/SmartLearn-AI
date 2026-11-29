
package com.example.smartlearn_ai.service;

import com.example.smartlearn_ai.entity.Document;
import com.example.smartlearn_ai.entity.User;
import com.example.smartlearn_ai.repository.DocumentRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Paths;
import java.util.List;

@Service
public class DocumentService {

    private final DocumentRepository documentRepository;
    private final DocumentStorageService storageService;

    @Value("${app.file.upload-dir}")
    private String uploadDir;

    public DocumentService(
            DocumentRepository documentRepository,
            DocumentStorageService storageService) {

        this.documentRepository = documentRepository;
        this.storageService = storageService;
    }

    // Upload document
    public Document uploadDocument(MultipartFile file, User user)
            throws IOException {

        String storedFileName = storageService.storeFile(file);

        Document document = new Document();

        document.setOriginalFileName(file.getOriginalFilename());
        document.setStoredFileName(storedFileName);

        document.setFilePath(
                Paths.get(uploadDir)
                        .toAbsolutePath()
                        .normalize()
                        .resolve(storedFileName)
                        .toString()
        );

        document.setFileSize(file.getSize());
        document.setContentType(file.getContentType());
        document.setUser(user);

        return documentRepository.save(document);
    }

    // Get documents of logged-in student
    public List<Document> getUserDocuments(User user) {

        return documentRepository
                .findByUser_IdOrderByUploadedAtDesc(user.getId());
    }

    // Get a document only if it belongs to the logged-in user
    public Document getDocument(Long documentId, User user) {

        return documentRepository
                .findByIdAndUser_Id(documentId, user.getId())
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Document not found or access denied"
                        )
                );
    }
}
