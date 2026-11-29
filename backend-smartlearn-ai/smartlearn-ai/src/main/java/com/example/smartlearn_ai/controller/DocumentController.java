
package com.example.smartlearn_ai.controller;

import com.example.smartlearn_ai.dto.DocumentResponse;
import com.example.smartlearn_ai.entity.Document;
import com.example.smartlearn_ai.entity.User;
import com.example.smartlearn_ai.service.DocumentService;
import com.example.smartlearn_ai.service.PdfTextExtractionService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/documents")
@CrossOrigin(origins = {
    "http://localhost:5173",
    "https://smart-learn-ai-henna.vercel.app"
})
public class DocumentController {

    private final DocumentService documentService;
    private final PdfTextExtractionService pdfTextExtractionService;

    public DocumentController(
            DocumentService documentService,
            PdfTextExtractionService pdfTextExtractionService) {

        this.documentService = documentService;
        this.pdfTextExtractionService = pdfTextExtractionService;
    }

    // Upload PDF
    @PostMapping("/upload")
    public ResponseEntity<DocumentResponse> uploadDocument(
            @RequestParam("file") MultipartFile file,
            Authentication authentication) throws IOException {

        User user = (User) authentication.getPrincipal();

        Document document = documentService.uploadDocument(file, user);

        DocumentResponse response = new DocumentResponse(
                document.getId(),
                document.getOriginalFileName(),
                document.getFileSize(),
                document.getContentType(),
                document.getUploadedAt()
        );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // Get logged-in user's documents
    @GetMapping
    public ResponseEntity<List<DocumentResponse>> getUserDocuments(
            Authentication authentication) {

        User user = (User) authentication.getPrincipal();

        List<DocumentResponse> responses = documentService
                .getUserDocuments(user)
                .stream()
                .map(document -> new DocumentResponse(
                        document.getId(),
                        document.getOriginalFileName(),
                        document.getFileSize(),
                        document.getContentType(),
                        document.getUploadedAt()
                ))
                .toList();

        return ResponseEntity.ok(responses);
    }

    // Extract text from an uploaded PDF
    @PostMapping("/{id}/extract")
    public ResponseEntity<?> extractPdfText(
            @PathVariable Long id,
            Authentication authentication) throws IOException {

        User user = (User) authentication.getPrincipal();

        Document document = documentService.getDocument(id, user);

        String extractedText =
                pdfTextExtractionService.extractTextFromPath(
                        document.getFilePath()
                );

        return ResponseEntity.ok(Map.of(
                "message", "PDF text extracted successfully",
                "documentId", document.getId(),
                "fileName", document.getOriginalFileName(),
                "text", extractedText
        ));
    }
}
