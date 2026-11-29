
package com.example.smartlearn_ai.controller;

import com.example.smartlearn_ai.entity.Document;
import com.example.smartlearn_ai.entity.User;
import com.example.smartlearn_ai.service.DocumentService;
import com.example.smartlearn_ai.service.PdfTextExtractionService;
import com.example.smartlearn_ai.service.OpenAiService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.Map;

@RestController
@RequestMapping("/api/learning-paths")
@CrossOrigin(origins = {
    "http://localhost:5173",
    "https://smart-learn-ai-henna.vercel.app"
})
public class LearningPathController {

    private final DocumentService documentService;
    private final PdfTextExtractionService pdfTextExtractionService;
    private final OpenAiService openAiService;

    public LearningPathController(
            DocumentService documentService,
            PdfTextExtractionService pdfTextExtractionService,
            OpenAiService openAiService) {

        this.documentService = documentService;
        this.pdfTextExtractionService = pdfTextExtractionService;
        this.openAiService = openAiService;
    }

    @PostMapping("/generate/{documentId}")
    public ResponseEntity<?> generateLearningPath(
            @PathVariable Long documentId,
            Authentication authentication) {

        try {
            // 1. Get logged-in user
            User user = (User) authentication.getPrincipal();

            // 2. Verify document ownership
            Document document =
                    documentService.getDocument(documentId, user);

            // 3. Extract PDF text
            String pdfText =
                    pdfTextExtractionService.extractTextFromPath(
                            document.getFilePath()
                    );

            // 4. Generate learning path using AI
            String learningPath =
                    openAiService.generateLearningPath(pdfText);

            // 5. Return AI response
            return ResponseEntity.ok(Map.of(
                    "message", "Learning path generated successfully",
                    "documentId", document.getId(),
                    "fileName", document.getOriginalFileName(),
                    "learningPath", learningPath
            ));

        } catch (IOException e) {

            return ResponseEntity.internalServerError().body(
                    Map.of("error", "Unable to read PDF: " + e.getMessage())
            );

        } catch (Exception e) {

            return ResponseEntity.internalServerError().body(
                    Map.of("error", e.getMessage())
            );
        }
    }

@PostMapping("/generate-from-text")
public ResponseEntity<?> generateFromText(
        @RequestBody Map<String, String> request,
        Authentication authentication) {

    try {

        // 1. Check authentication
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "User is not authenticated"));
        }

        // 2. Get topic from request
        String topic = request.get("topic");

        // 3. Validate topic
        if (topic == null || topic.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Please enter a topic"));
        }

        // 4. Generate learning path using Gemini
        String learningPath =
                openAiService.generateLearningPathFromTopic(topic.trim());

        // 5. Return response
        return ResponseEntity.ok(Map.of(
                "message", "Learning path generated successfully",
                "topic", topic.trim(),
                "learningPath", learningPath
        ));

    } catch (Exception e) {

        return ResponseEntity.internalServerError().body(
                Map.of("error", e.getMessage())
        );
    }
}
@PostMapping("/generate-quiz")
public ResponseEntity<?> generateQuiz(
        @RequestBody Map<String, String> request,
        Authentication authentication) {

    try {
        // 1. Check authentication
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "User is not authenticated"));
        }

        // 2. Get topic
        String topic = request.get("topic");

        // 3. Validate topic
        if (topic == null || topic.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Please provide a topic"));
        }

        // 4. Generate quiz using Gemini
        String quiz = openAiService.generateQuizFromTopic(topic.trim());

        // 5. Return quiz
        return ResponseEntity.ok(Map.of(
                "message", "Quiz generated successfully",
                "topic", topic.trim(),
                "quiz", quiz
        ));

    } catch (Exception e) {

        return ResponseEntity.internalServerError()
                .body(Map.of("error", e.getMessage()));
    }
}

@PostMapping("/chat")
public ResponseEntity<?> chatWithAI(
        @RequestBody Map<String, String> request,
        Authentication authentication) {

    try {

        // Check authentication
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "User is not authenticated"));
        }

        // Get student's message
        String message = request.get("message");

        // Validate message
        if (message == null || message.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Please enter a message"));
        }

        // Generate response using Gemini
        String answer = openAiService.generateChatResponse(message.trim());

        // Return AI response
        return ResponseEntity.ok(Map.of(
                "message", "AI response generated successfully",
                "answer", answer
        ));

    } catch (Exception e) {

        return ResponseEntity.internalServerError()
                .body(Map.of("error", e.getMessage()));
    }
}


}
