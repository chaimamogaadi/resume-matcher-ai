package com.resumematcher.service;

import com.resumematcher.model.Resume;
import com.resumematcher.model.User;
import com.resumematcher.repository.ResumeRepository;
import com.resumematcher.repository.UserRepository;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@Service
public class ResumeService {

    private final ResumeRepository resumeRepository;
    private final UserRepository userRepository;

    public ResumeService(ResumeRepository resumeRepository, UserRepository userRepository) {
        this.resumeRepository = resumeRepository;
        this.userRepository = userRepository;
    }

    // Gets the currently logged-in user from the Spring Security context
    private User getCurrentUser() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    // Accepts a PDF file, extracts its text using PDFBox, saves it to the database
    public Resume uploadResume(MultipartFile file) throws IOException {
        if (file.isEmpty()) {
            throw new RuntimeException("File is empty");
        }
        if (!file.getContentType().equals("application/pdf")) {
            throw new RuntimeException("Only PDF files are accepted");
        }

        // PDFBox opens the file and PDFTextStripper reads all the text from every page
        String extractedText;
        try (PDDocument document = Loader.loadPDF(file.getBytes())) {
            PDFTextStripper stripper = new PDFTextStripper();
            extractedText = stripper.getText(document);
        }

        Resume resume = new Resume();
        resume.setUser(getCurrentUser());
        resume.setFileName(file.getOriginalFilename());
        resume.setExtractedText(extractedText);

        return resumeRepository.save(resume);
    }

    // Returns all resumes belonging to the current user
    public List<Resume> getMyResumes() {
        return resumeRepository.findByUserId(getCurrentUser().getId());
    }
}