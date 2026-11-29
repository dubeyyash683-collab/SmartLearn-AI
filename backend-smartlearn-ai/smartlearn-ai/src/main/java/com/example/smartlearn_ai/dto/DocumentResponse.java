package com.example.smartlearn_ai.dto;

import java.time.LocalDateTime;

public class DocumentResponse {

    private Long id;
    private String originalFileName;
    private Long fileSize;
    private String contentType;
    private LocalDateTime uploadedAt;

    public DocumentResponse(Long id, String originalFileName,
                            Long fileSize, String contentType,
                            LocalDateTime uploadedAt) {
        this.id = id;
        this.originalFileName = originalFileName;
        this.fileSize = fileSize;
        this.contentType = contentType;
        this.uploadedAt = uploadedAt;
    }

    public Long getId() {
        return id;
    }

    public String getOriginalFileName() {
        return originalFileName;
    }

    public Long getFileSize() {
        return fileSize;
    }

    public String getContentType() {
        return contentType;
    }

    public LocalDateTime getUploadedAt() {
        return uploadedAt;
    }
}