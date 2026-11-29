
package com.example.smartlearn_ai.service;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@Service
public class OpenAiService {

    private final RestClient restClient;
    private final JsonMapper objectMapper;

    @Value("${gemini.model}")
    private String model;

    public OpenAiService(
            @Value("${gemini.api-key}") String apiKey,
            JsonMapper objectMapper) {

        this.objectMapper = objectMapper;

        this.restClient = RestClient.builder()
                .baseUrl("https://generativelanguage.googleapis.com")
                .defaultHeader("x-goog-api-key", apiKey)
                .defaultHeader(
                        "Content-Type",
                        MediaType.APPLICATION_JSON_VALUE
                )
                .build();
    }

    public String generateLearningPath(String pdfText) {

        String prompt = """
                You are an expert educational AI.

                Analyze the following study material and create
                a complete structured learning path.

                Include:
                1. Main topics
                2. Subtopics
                3. Difficulty level
                4. Recommended learning order
                5. Prerequisites
                6. Simple explanations
                7. Practical examples

                Return valid JSON only.

                Study Material:
                """ + pdfText;

        try {

            Map<String, Object> request = Map.of(
                    "contents",
                    List.of(
                            Map.of(
                                    "parts",
                                    List.of(
                                            Map.of("text", prompt)
                                    )
                            )
                    ),
                    "generationConfig",
                    Map.of(
                            "responseMimeType", "application/json"
                    )
            );

            String response = null;

for (int attempt = 1; attempt <= 3; attempt++) {

    try {
        response = restClient.post()
                .uri("/v1beta/models/{model}:generateContent", model)
                .contentType(MediaType.APPLICATION_JSON)
                .body(request)
                .retrieve()
                .body(String.class);

        break;

    } catch (HttpServerErrorException.ServiceUnavailable e) {

        if (attempt == 3) {
            throw e;
        }

        try {
            Thread.sleep(2000L * attempt);
        } catch (InterruptedException interruptedException) {
            Thread.currentThread().interrupt();
            throw new RuntimeException("Retry interrupted");
        }
    }
}
            JsonNode root = objectMapper.readTree(response);

            JsonNode candidates = root.path("candidates");

            if (!candidates.isArray() || candidates.isEmpty()) {
                throw new RuntimeException(
                        "Gemini returned no candidates."
                );
            }

            for (JsonNode part :
                    candidates.get(0).path("content").path("parts")) {

                String text = part.path("text").asString("");

                if (!text.isBlank()) {
                    return text;
                }
            }

            throw new RuntimeException(
                    "Gemini returned an empty response."
            );

        } catch (Exception e) {

            throw new RuntimeException(
                    "Gemini learning path generation failed: "
                            + e.getMessage(), e
            );
        }
    }
    public String generateLearningPathFromTopic(String topic) {

    String prompt = """
            You are an expert educational AI and personal tutor.

            Create a structured learning path for the following
            single study topic:

            TOPIC: %s

            Instructions:
            1. Focus only on the given topic.
            2. Create one main topic with logically arranged subtopics.
            3. Explain each subtopic in simple language.
            4. Mention difficulty level for each subtopic.
            5. Arrange subtopics in recommended learning order.
            6. Include prerequisites.
            7. Include practical examples.
            8. Do not generate unrelated main topics.
            9. Make the content suitable for a beginner.

            Return valid JSON only.

            Use this structure:
            {
              "title": "Main Topic",
              "overview": "Topic overview",
              "prerequisites": ["Prerequisite 1"],
              "topics": [
                {
                  "title": "Subtopic 1",
                  "difficulty": "Beginner",
                  "explanation": "Simple explanation",
                  "example": "Practical example",
                  "subtopics": []
                }
              ]
            }
            """.formatted(topic);

    return generateContent(prompt);

}

public String generateQuizFromTopic(String topic) {

    String prompt = """
            You are an expert educational quiz generator.

            Generate a quiz based ONLY on this study topic:

            TOPIC: %s

            Requirements:
            1. Generate exactly 10 multiple-choice questions.
            2. Each question must have exactly 4 options.
            3. Only one option must be correct.
            4. Questions should test actual understanding.
            5. Include a mix of easy, medium and hard questions.
            6. Avoid duplicate questions.
            7. Provide a clear explanation for every answer.
            8. Do not include unrelated topics.

            Return valid JSON only in this exact structure:

            {
              "topic": "%s",
              "totalQuestions": 10,
              "questions": [
                {
                  "question": "Question text",
                  "options": [
                    "Option A",
                    "Option B",
                    "Option C",
                    "Option D"
                  ],
                  "correctAnswer": "Option A",
                  "explanation": "Explanation of the correct answer",
                  "difficulty": "Easy"
                }
              ]
            }
            """.formatted(topic, topic);

    return generateContent(prompt);
}

private String generateContent(String prompt) {

    try {

        Map<String, Object> request = Map.of(
                "contents",
                List.of(
                        Map.of(
                                "parts",
                                List.of(
                                        Map.of("text", prompt)
                                )
                        )
                ),
                "generationConfig",
                Map.of(
                        "responseMimeType", "application/json"
                )
        );

        String response = null;

        for (int attempt = 1; attempt <= 3; attempt++) {

            try {
                response = restClient.post()
                        .uri("/v1beta/models/{model}:generateContent", model)
                        .contentType(MediaType.APPLICATION_JSON)
                        .body(request)
                        .retrieve()
                        .body(String.class);

                break;

            } catch (HttpServerErrorException.ServiceUnavailable e) {

                if (attempt == 3) {
                    throw e;
                }

                try {
                    Thread.sleep(2000L * attempt);
                } catch (InterruptedException ex) {
                    Thread.currentThread().interrupt();
                    throw new RuntimeException("Retry interrupted", ex);
                }
            }
        }

        JsonNode root = objectMapper.readTree(response);
        JsonNode candidates = root.path("candidates");

        if (!candidates.isArray() || candidates.isEmpty()) {
            throw new RuntimeException("Gemini returned no candidates.");
        }

        for (JsonNode part :
                candidates.get(0).path("content").path("parts")) {

            String text = part.path("text").asString("");

            if (!text.isBlank()) {
                return text;
            }
        }

        throw new RuntimeException("Gemini returned an empty response.");

    } catch (Exception e) {
        throw new RuntimeException(
                "Gemini learning path generation failed: " + e.getMessage(), e
        );
    }
}

public String generateChatResponse(String message) {

    String prompt = """
            You are SmartLearn AI, a helpful educational tutor.

            Answer the student's question in simple and clear language.

            Instructions:
            1. Explain concepts step by step.
            2. Use examples wherever helpful.
            3. Keep answers relevant to the question.
            4. Use headings and bullet points when needed.
            5. If the question is about programming, include code examples.

            Student Question:
            """ + message;

    try {

        Map<String, Object> request = Map.of(
                "contents",
                List.of(
                        Map.of(
                                "parts",
                                List.of(
                                        Map.of("text", prompt)
                                )
                        )
                )
        );

        String response = null;

        for (int attempt = 1; attempt <= 3; attempt++) {

            try {
                response = restClient.post()
                        .uri("/v1beta/models/{model}:generateContent", model)
                        .contentType(MediaType.APPLICATION_JSON)
                        .body(request)
                        .retrieve()
                        .body(String.class);

                break;

            } catch (HttpServerErrorException.ServiceUnavailable e) {

                if (attempt == 3) {
                    throw e;
                }

                try {
                    Thread.sleep(2000L * attempt);
                } catch (InterruptedException ex) {
                    Thread.currentThread().interrupt();
                    throw new RuntimeException("Retry interrupted", ex);
                }
            }
        }

        JsonNode root = objectMapper.readTree(response);
        JsonNode candidates = root.path("candidates");

        if (!candidates.isArray() || candidates.isEmpty()) {
            throw new RuntimeException("Gemini returned no response.");
        }

        for (JsonNode part :
                candidates.get(0).path("content").path("parts")) {

            String text = part.path("text").asString("");

            if (!text.isBlank()) {
                return text;
            }
        }

        throw new RuntimeException("Gemini returned an empty response.");

    } catch (Exception e) {

        throw new RuntimeException(
                "Gemini chat failed: " + e.getMessage(), e
        );
    }
}

}

