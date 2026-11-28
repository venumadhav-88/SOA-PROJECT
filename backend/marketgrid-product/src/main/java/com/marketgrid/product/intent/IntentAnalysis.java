package com.marketgrid.product.intent;

import java.util.ArrayList;
import java.util.List;

public class IntentAnalysis {
    private String rawQuery;
    private String extractedCategory;
    private Double extractedBudgetMax;
    private Double extractedBudgetMin;
    private List<String> extractedSpecs = new ArrayList<>();
    private String targetUseCase;
    private String sentiment;

    public IntentAnalysis() {}

    public String getRawQuery() {
        return rawQuery;
    }

    public void setRawQuery(String rawQuery) {
        this.rawQuery = rawQuery;
    }

    public String getExtractedCategory() {
        return extractedCategory;
    }

    public void setExtractedCategory(String extractedCategory) {
        this.extractedCategory = extractedCategory;
    }

    public Double getExtractedBudgetMax() {
        return extractedBudgetMax;
    }

    public void setExtractedBudgetMax(Double extractedBudgetMax) {
        this.extractedBudgetMax = extractedBudgetMax;
    }

    public Double getExtractedBudgetMin() {
        return extractedBudgetMin;
    }

    public void setExtractedBudgetMin(Double extractedBudgetMin) {
        this.extractedBudgetMin = extractedBudgetMin;
    }

    public List<String> getExtractedSpecs() {
        return extractedSpecs;
    }

    public void setExtractedSpecs(List<String> extractedSpecs) {
        this.extractedSpecs = extractedSpecs;
    }

    public String getTargetUseCase() {
        return targetUseCase;
    }

    public void setTargetUseCase(String targetUseCase) {
        this.targetUseCase = targetUseCase;
    }

    public String getSentiment() {
        return sentiment;
    }

    public void setSentiment(String sentiment) {
        this.sentiment = sentiment;
    }
}
