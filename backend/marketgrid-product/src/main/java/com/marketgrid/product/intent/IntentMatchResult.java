package com.marketgrid.product.intent;

import com.marketgrid.product.entity.Product;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

public class IntentMatchResult {
    private Product product;
    private int matchScore; // 0 - 100%
    private List<Map<String, Object>> satisfactionChecks = new ArrayList<>();
    private String rationale;
    private String tradeoffs;

    public IntentMatchResult() {}

    public IntentMatchResult(Product product, int matchScore, List<Map<String, Object>> satisfactionChecks, String rationale, String tradeoffs) {
        this.product = product;
        this.matchScore = matchScore;
        this.satisfactionChecks = satisfactionChecks;
        this.rationale = rationale;
        this.tradeoffs = tradeoffs;
    }

    public Product getProduct() {
        return product;
    }

    public void setProduct(Product product) {
        this.product = product;
    }

    public int getMatchScore() {
        return matchScore;
    }

    public void setMatchScore(int matchScore) {
        this.matchScore = matchScore;
    }

    public List<Map<String, Object>> getSatisfactionChecks() {
        return satisfactionChecks;
    }

    public void setSatisfactionChecks(List<Map<String, Object>> satisfactionChecks) {
        this.satisfactionChecks = satisfactionChecks;
    }

    public String getRationale() {
        return rationale;
    }

    public void setRationale(String rationale) {
        this.rationale = rationale;
    }

    public String getTradeoffs() {
        return tradeoffs;
    }

    public void setTradeoffs(String tradeoffs) {
        this.tradeoffs = tradeoffs;
    }
}
