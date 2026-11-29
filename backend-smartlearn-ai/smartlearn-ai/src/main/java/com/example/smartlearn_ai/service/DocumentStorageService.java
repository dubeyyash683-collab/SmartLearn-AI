package com.example.smartlearn_ai.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

@Service
public class DocumentStorageService {

    @Value("${app.file.upload-dir}")
    private String uploadDir;

    public String storeFile(MultipartFile file) throws IOException {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Please select a PDF file");
        }

        String originalName = file.getOriginalFilename();

        if (originalName == null ||
                !originalName.toLowerCase().endsWith(".pdf")) {
            throw new IllegalArgumentException("Only PDF files are allowed");
        }

        if (file.getSize() > 10 * 1024 * 1024) {
            throw new IllegalArgumentException("File size cannot exceed 10 MB");
        }

        // Verify actual PDF file signature
        try (InputStream input = file.getInputStream()) {
            byte[] header = input.readNBytes(5);

            if (!new String(header).equals("%PDF-")) {
                throw new IllegalArgumentException("Invalid PDF file");
            }
        }

        // Create storage directory automatically
        Path storagePath = Paths.get(uploadDir)
                .toAbsolutePath()
                .normalize();

        Files.createDirectories(storagePath);

        // Generate unique filename
        String storedFileName = UUID.randomUUID() + ".pdf";

        Path destination = storagePath.resolve(storedFileName)
                .normalize();

        if (!destination.startsWith(storagePath)) {
            throw new IOException("Invalid file path");
        }

        file.transferTo(destination);

        return storedFileName;
    }
}