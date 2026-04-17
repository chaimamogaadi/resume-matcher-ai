package com.resumematcher.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class OllamaService {

    @Value("${ollama.base-url}")
    private String ollamaBaseUrl;

    @Value("${ollama.model}")
    private String ollamaModel;

    private final ObjectMapper objectMapper = new ObjectMapper();

    // Truncates text to the first N words — keeps prompts short for tinyllama
    private String truncate(String text, int maxWords) {
        if (text == null) return "";
        String[] words = text.trim().split("\\s+");
        if (words.length <= maxWords) return text;
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < maxWords; i++) {
            sb.append(words[i]).append(" ");
        }
        return sb.toString().trim();
    }

    // Sends the resume + job description to Ollama and returns the raw AI text
    public String callOllama(String resumeText, String jobDescription) throws Exception {

        // Aggressive truncation — only 150 words each for small models
        String shortResume = truncate(resumeText, 150);
        String shortJob = truncate(jobDescription, 150);

        // Ultra short prompt — small models choke on long instructions
        String prompt = "You are a recruiter. The resume and job description are in French but you must reply in English.\n" +
                "Resume: " + shortResume + "\n" +
                "Job: " + shortJob + "\n" +
                "Reply in this format:\n" +
                "SCORE: [number]\n" +
                "MISSING SKILLS: [skills]\n" +
                "ADVICE: [one sentence]";

        System.out.println("=== PROMPT SENT TO OLLAMA ===");
        System.out.println(prompt);
        System.out.println("=== PROMPT LENGTH: " + prompt.length() + " chars ===");

        String requestBody = objectMapper.writeValueAsString(
                new java.util.HashMap<>() {{
                    put("model", ollamaModel);
                    put("prompt", prompt);
                    put("stream", false);
                    put("options", new java.util.HashMap<>() {{
                        put("num_predict", 120);  // limit response to 120 tokens max — much faster
                        put("temperature", 0.3);  // lower = more focused, less random
                        put("num_ctx", 512);      // small context window = faster inference
                    }});
                }}
        );

        HttpClient client = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(ollamaBaseUrl + "/api/generate"))
                .header("Content-Type", "application/json")
                .timeout(Duration.ofSeconds(120))
                .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                .build();

        System.out.println("=== WAITING FOR OLLAMA ===");
        HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
        System.out.println("=== RAW OLLAMA RESPONSE ===");
        System.out.println(response.body());

        JsonNode jsonNode = objectMapper.readTree(response.body());
        String aiText = jsonNode.get("response").asText();
        System.out.println("=== AI TEXT ===");
        System.out.println(aiText);

        return aiText;
    }

    // Tries to extract the numeric score from the AI's text reply
    // Extracts score and normalises to 0-100 scale
// Handles formats: "SCORE: 75", "SCORE: 9/10", "SCORE: 7.5/10"
    public int parseScore(String aiResponse) {
        if (aiResponse == null) return -1;

        // Try to match "SCORE: 9/10" or "SCORE: 7.5/10" format
        Pattern outOfTen = Pattern.compile(
                "SCORE[:\\s]+([0-9]{1,2}(?:\\.[0-9])?)[\\s]*/[\\s]*10",
                Pattern.CASE_INSENSITIVE
        );
        Matcher m10 = outOfTen.matcher(aiResponse);
        if (m10.find()) {
            double score = Double.parseDouble(m10.group(1));
            // Convert from /10 to /100 scale
            int converted = (int) Math.round(score * 10);
            System.out.println("=== SCORE parsed as x/10: " + score + " → converted to: " + converted + "/100 ===");
            return Math.min(100, Math.max(0, converted));
        }

        // Try to match "SCORE: 75" or "SCORE: 75/100" format
        Pattern outOfHundred = Pattern.compile(
                "SCORE[:\\s]+([0-9]{1,3})",
                Pattern.CASE_INSENSITIVE
        );
        Matcher m100 = outOfHundred.matcher(aiResponse);
        if (m100.find()) {
            int score = Integer.parseInt(m100.group(1));
            System.out.println("=== SCORE parsed as x/100: " + score + " ===");
            return Math.min(100, Math.max(0, score));
        }

        System.out.println("=== SCORE could not be parsed from: " + aiResponse.substring(0, Math.min(100, aiResponse.length())) + " ===");
        return -1;
    }

    // Tries to extract the missing skills section from the AI's text reply
    public String parseMissingSkills(String aiResponse) {
        Pattern pattern = Pattern.compile(
                "MISSING SKILLS[:\\s]+(.+?)(?=\\nADVICE|$)", Pattern.CASE_INSENSITIVE | Pattern.DOTALL);
        Matcher matcher = pattern.matcher(aiResponse);
        return matcher.find() ? matcher.group(1).trim() : "";
    }

    // Tries to extract the advice section from the AI's text reply
    public String parseAdvice(String aiResponse) {
        Pattern pattern = Pattern.compile(
                "ADVICE[:\\s]+(.+?)$", Pattern.CASE_INSENSITIVE | Pattern.DOTALL);
        Matcher matcher = pattern.matcher(aiResponse);
        return matcher.find() ? matcher.group(1).trim() : "";
    }
}