package com.marketgrid.product.controller;

import com.marketgrid.product.dto.ApiResponse;
import com.marketgrid.product.intent.IntentEngineService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/products")
public class IntentController {

    private final IntentEngineService intentEngineService;

    public IntentController(IntentEngineService intentEngineService) {
        this.intentEngineService = intentEngineService;
    }

    @PostMapping("/intent-search")
    public ResponseEntity<ApiResponse<Map<String, Object>>> searchByIntentPost(@RequestBody Map<String, String> body) {
        String query = body.getOrDefault("query", "");
        Map<String, Object> result = intentEngineService.executeIntentSearch(query);
        return ResponseEntity.ok(ApiResponse.success("Intent analysis and catalog ranking executed", result));
    }

    @GetMapping("/intent-search")
    public ResponseEntity<ApiResponse<Map<String, Object>>> searchByIntentGet(@RequestParam(required = false) String query) {
        Map<String, Object> result = intentEngineService.executeIntentSearch(query);
        return ResponseEntity.ok(ApiResponse.success("Intent analysis and catalog ranking executed", result));
    }
}
