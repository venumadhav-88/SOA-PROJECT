package com.marketgrid.product.intent;

import com.marketgrid.product.entity.Product;
import com.marketgrid.product.repository.ProductRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
public class IntentEngineService {

    private final ProductRepository productRepository;

    public IntentEngineService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @PostConstruct
    public void seedCatalogIfMinimal() {
        if (productRepository.count() < 4) {
            seedSampleProducts();
        }
    }

    private void seedSampleProducts() {
        List<Product> seeds = List.of(
                createProduct("Apex Pro Developer Ultrabook 16", "High-performance workstation laptop featuring 32GB unified RAM, 1TB NVMe SSD, Liquid Retina XDR display, 22-hour battery life. Optimized for software engineering and container workflows.", "Computers & Laptops", 1899.0, 15, 1L),
                createProduct("CyberCore 14 RTX Gaming Laptop", "Compact 14-inch performance laptop with NVIDIA GeForce RTX 4070, 16GB DDR5 RAM, 1TB Gen4 SSD, 165Hz QHD display. Built for gaming and GPU compute.", "Computers & Laptops", 1299.0, 20, 1L),
                createProduct("AeroBook Air Slim 13", "Ultra-thin portable notebook with 16GB RAM, 512GB SSD, fanless silent cooling, all-day battery. Ideal for travel, office and student productivity.", "Computers & Laptops", 899.0, 25, 1L),
                createProduct("Vortex Pro Tactile Mechanical Keyboard", "Custom 75% mechanical keyboard with factory-lubed tactile switches, per-key RGB backlighting, Bluetooth 5.3 and wired Type-C connectivity.", "Keyboards & Peripherals", 149.0, 40, 1L),
                createProduct("Nebula Split Ergonomic Keyboard", "Split Alice-layout ergonomic mechanical keyboard with wrist rests, hot-swappable sockets, programmable QMK/VIA firmware and sound-dampening foam.", "Keyboards & Peripherals", 220.0, 18, 1L),
                createProduct("Precision Master Wireless Mouse", "Ergonomic productivity mouse with MagSpeed electromagnetic scroll, 8000 DPI Darkfield glass tracking, quiet clicks and USB-C fast charging.", "Mice & Pointers", 99.0, 50, 1L),
                createProduct("AcousticShield Studio ANC Headphones", "Over-ear wireless headphones with industry-leading hybrid Active Noise Cancellation (ANC), 40mm beryllium drivers, 40-hour battery and spatial audio.", "Audio & Sound", 299.0, 30, 1L),
                createProduct("PulsePod Pro Wireless Earbuds", "True wireless in-ear earbuds with Adaptive Noise Cancelling, transparency mode, wireless charging case and IPX5 water resistance.", "Audio & Sound", 179.0, 45, 1L),
                createProduct("UltraVision 34-inch Curved OLED Monitor", "34-inch 21:9 WQHD curved OLED monitor with 175Hz refresh rate, 0.03ms response time, DCI-P3 99% color accuracy and 90W USB-C hub.", "Displays & Monitors", 799.0, 12, 1L),
                createProduct("Titanium Thunderbolt 4 Docking Station", "14-in-1 enterprise dock with dual 4K/8K video output, 2.5G Ethernet, SD Express 7.0 and 96W host charging over single cable.", "Accessories & Docks", 189.0, 35, 1L),
                createProduct("Lumix Pro 4K AI Conference Webcam", "Studio-grade 4K streaming webcam with AI auto-framing, HDR sensor, dual noise-cancelling microphones and physical privacy shutter.", "Video & Streaming", 129.0, 28, 1L),
                createProduct("ErgoMatrix Carbon Mesh Task Chair", "Professional ergonomic chair with breathable elastomeric mesh, dynamic lumbar support, 4D adjustable armrests and synchronized tilt mechanism.", "Furniture & Ergonomics", 450.0, 10, 1L)
        );

        for (Product p : seeds) {
            try {
                productRepository.save(p);
            } catch (Exception ignored) {}
        }
    }

    private Product createProduct(String name, String desc, String cat, Double price, Integer qty, Long vendorId) {
        Product p = new Product();
        p.setName(name);
        p.setDescription(desc);
        p.setCategory(cat);
        p.setPrice(price);
        p.setQuantity(qty);
        p.setVendorId(vendorId);
        return p;
    }

    public Map<String, Object> executeIntentSearch(String query) {
        if (query == null || query.isBlank()) {
            query = "Best developer laptop under 1500 with 16GB RAM";
        }

        IntentAnalysis analysis = parseIntent(query);
        List<Product> allProducts = productRepository.findAll();

        List<IntentMatchResult> results = new ArrayList<>();
        for (Product p : allProducts) {
            IntentMatchResult match = evaluateProductMatch(p, analysis);
            if (match.getMatchScore() >= 45) {
                results.add(match);
            }
        }

        // Sort by match score descending
        results.sort((a, b) -> Integer.compare(b.getMatchScore(), a.getMatchScore()));

        // If no products scored >= 45%, return top 3 closest with lenient score
        if (results.isEmpty() && !allProducts.isEmpty()) {
            for (Product p : allProducts) {
                results.add(evaluateProductMatch(p, analysis));
            }
            results.sort((a, b) -> Integer.compare(b.getMatchScore(), a.getMatchScore()));
            results = results.subList(0, Math.min(3, results.size()));
        }

        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("query", query);
        resp.put("analysis", analysis);
        resp.put("totalMatches", results.size());
        resp.put("matches", results);
        return resp;
    }

    public IntentAnalysis parseIntent(String query) {
        IntentAnalysis analysis = new IntentAnalysis();
        analysis.setRawQuery(query);

        String lower = query.toLowerCase();

        // 1. Budget extraction
        Pattern underPattern = Pattern.compile("(?:under|below|less than|within|max)\\s*\\$?([0-9]+(?:\\.[0-9]+)?)");
        Matcher underMatcher = underPattern.matcher(lower);
        if (underMatcher.find()) {
            analysis.setExtractedBudgetMax(Double.parseDouble(underMatcher.group(1)));
        } else {
            Pattern budgetPattern = Pattern.compile("\\$?([0-9]+)\\s*(?:budget|dollars|bucks)");
            Matcher bMatcher = budgetPattern.matcher(lower);
            if (bMatcher.find()) {
                analysis.setExtractedBudgetMax(Double.parseDouble(bMatcher.group(1)));
            }
        }

        Pattern rangePattern = Pattern.compile("between\\s*\\$?([0-9]+)\\s*(?:and|-|to)\\s*\\$?([0-9]+)");
        Matcher rMatcher = rangePattern.matcher(lower);
        if (rMatcher.find()) {
            analysis.setExtractedBudgetMin(Double.parseDouble(rMatcher.group(1)));
            analysis.setExtractedBudgetMax(Double.parseDouble(rMatcher.group(2)));
        }

        // 2. Category matching
        if (lower.contains("laptop") || lower.contains("notebook") || lower.contains("macbook") || lower.contains("computer")) {
            analysis.setExtractedCategory("Computers & Laptops");
        } else if (lower.contains("keyboard") || lower.contains("keeb")) {
            analysis.setExtractedCategory("Keyboards & Peripherals");
        } else if (lower.contains("mouse") || lower.contains("pointer")) {
            analysis.setExtractedCategory("Mice & Pointers");
        } else if (lower.contains("headphone") || lower.contains("earbud") || lower.contains("audio") || lower.contains("sound")) {
            analysis.setExtractedCategory("Audio & Sound");
        } else if (lower.contains("monitor") || lower.contains("display") || lower.contains("screen")) {
            analysis.setExtractedCategory("Displays & Monitors");
        } else if (lower.contains("dock") || lower.contains("hub") || lower.contains("adapter")) {
            analysis.setExtractedCategory("Accessories & Docks");
        } else if (lower.contains("webcam") || lower.contains("camera")) {
            analysis.setExtractedCategory("Video & Streaming");
        } else if (lower.contains("chair") || lower.contains("desk")) {
            analysis.setExtractedCategory("Furniture & Ergonomics");
        }

        // 3. Technical Specs extraction
        List<String> specs = new ArrayList<>();
        if (lower.contains("16gb") || lower.contains("16 gb")) specs.add("16GB RAM");
        if (lower.contains("32gb") || lower.contains("32 gb")) specs.add("32GB RAM");
        if (lower.contains("1tb") || lower.contains("1 tb")) specs.add("1TB Storage");
        if (lower.contains("512gb") || lower.contains("512 gb")) specs.add("512GB SSD");
        if (lower.contains("mechanical")) specs.add("Mechanical Switches");
        if (lower.contains("rgb")) specs.add("RGB Lighting");
        if (lower.contains("wireless") || lower.contains("bluetooth")) specs.add("Wireless Connectivity");
        if (lower.contains("anc") || lower.contains("noise cancel")) specs.add("Active Noise Cancellation");
        if (lower.contains("oled")) specs.add("OLED Display");
        if (lower.contains("4k")) specs.add("4K Ultra HD");
        if (lower.contains("curved")) specs.add("Curved Ultrawide");
        if (lower.contains("battery")) specs.add("Long Battery Life");
        analysis.setExtractedSpecs(specs);

        // 4. Target Use-Case
        if (lower.contains("developer") || lower.contains("coding") || lower.contains("programming") || lower.contains("engineer")) {
            analysis.setTargetUseCase("Software Engineering & Development");
        } else if (lower.contains("gaming") || lower.contains("gamer")) {
            analysis.setTargetUseCase("High-Performance Gaming");
        } else if (lower.contains("travel") || lower.contains("portable") || lower.contains("lightweight")) {
            analysis.setTargetUseCase("Mobile & Travel Productivity");
        } else if (lower.contains("creator") || lower.contains("video") || lower.contains("photo") || lower.contains("design")) {
            analysis.setTargetUseCase("Digital Media & Content Creation");
        } else {
            analysis.setTargetUseCase("General Professional & Everyday Use");
        }

        analysis.setSentiment("High Purchase Intent");
        return analysis;
    }

    private IntentMatchResult evaluateProductMatch(Product product, IntentAnalysis intent) {
        int score = 40; // baseline consideration
        List<Map<String, Object>> checks = new ArrayList<>();

        String text = ((product.getName() != null ? product.getName() : "") + " " +
                       (product.getDescription() != null ? product.getDescription() : "") + " " +
                       (product.getCategory() != null ? product.getCategory() : "")).toLowerCase();

        // 1. Budget Evaluation (35 points)
        if (intent.getExtractedBudgetMax() != null) {
            double budget = intent.getExtractedBudgetMax();
            double price = product.getPrice();
            if (price <= budget) {
                score += 35;
                double savings = budget - price;
                checks.add(Map.of(
                        "criterion", "Budget Limit",
                        "satisfied", true,
                        "detail", String.format("$%.2f is within your $%.2f limit ($%.2f buffer)", price, budget, savings)
                ));
            } else if (price <= budget * 1.25) {
                int penalty = (int) (((price - budget) / budget) * 20);
                score += Math.max(10, 35 - penalty);
                checks.add(Map.of(
                        "criterion", "Budget Tolerance",
                        "satisfied", false,
                        "detail", String.format("Exceeds target by $%.2f (%.0f%% higher), but delivers premium capability", price - budget, ((price - budget) / budget) * 100)
                ));
            } else {
                score -= 15;
                checks.add(Map.of(
                        "criterion", "Budget Limit",
                        "satisfied", false,
                        "detail", String.format("$%.2f substantially exceeds specified $%.2f target", price, budget)
                ));
            }
        } else {
            score += 20;
            checks.add(Map.of("criterion", "Pricing", "satisfied", true, "detail", String.format("Current price $%.2f offers solid value index", product.getPrice())));
        }

        // 2. Category Match (25 points)
        if (intent.getExtractedCategory() != null) {
            if (product.getCategory() != null && product.getCategory().equalsIgnoreCase(intent.getExtractedCategory())) {
                score += 25;
                checks.add(Map.of("criterion", "Category Match", "satisfied", true, "detail", "Exact match for " + intent.getExtractedCategory()));
            } else {
                checks.add(Map.of("criterion", "Category Cross-Match", "satisfied", false, "detail", "Classified under " + product.getCategory()));
            }
        } else {
            score += 15;
        }

        // 3. Technical Specs Matching (25 points)
        if (!intent.getExtractedSpecs().isEmpty()) {
            int matchedSpecs = 0;
            for (String spec : intent.getExtractedSpecs()) {
                String specLower = spec.toLowerCase().replaceAll("[^a-z0-9]", "");
                String simplifiedText = text.replaceAll("[^a-z0-9]", "");
                if (text.contains(spec.toLowerCase()) || simplifiedText.contains(specLower)) {
                    matchedSpecs++;
                    checks.add(Map.of("criterion", "Specification", "satisfied", true, "detail", "Delivers requested spec: " + spec));
                }
            }
            if (matchedSpecs > 0) {
                int specScore = (int) ((matchedSpecs / (double) intent.getExtractedSpecs().size()) * 25);
                score += specScore;
            } else {
                checks.add(Map.of("criterion", "Specification Fit", "satisfied", false, "detail", "Alternative hardware configuration"));
            }
        } else {
            score += 15;
        }

        // 4. Use-case and keyword alignment (15 points)
        if (intent.getTargetUseCase() != null) {
            if (intent.getTargetUseCase().contains("Software") && (text.contains("developer") || text.contains("engineering") || text.contains("workstation") || text.contains("code") || text.contains("programming"))) {
                score += 15;
                checks.add(Map.of("criterion", "Use-Case Optimization", "satisfied", true, "detail", "Engineered specifically for engineering and developer workloads"));
            } else if (intent.getTargetUseCase().contains("Gaming") && (text.contains("gaming") || text.contains("rtx") || text.contains("fps") || text.contains("165hz") || text.contains("144hz"))) {
                score += 15;
                checks.add(Map.of("criterion", "Use-Case Optimization", "satisfied", true, "detail", "High frame-rate display and dedicated GPU suited for gaming"));
            } else if (intent.getTargetUseCase().contains("Travel") && (text.contains("slim") || text.contains("portable") || text.contains("lightweight") || text.contains("battery"))) {
                score += 15;
                checks.add(Map.of("criterion", "Use-Case Optimization", "satisfied", true, "detail", "Ultra-lightweight chassis with extended battery life"));
            }
        }

        int finalScore = Math.max(10, Math.min(99, score));

        String rationale = String.format("Recommended with %d%% alignment to your intent. ", finalScore);
        if (intent.getExtractedCategory() != null && product.getCategory() != null && product.getCategory().equalsIgnoreCase(intent.getExtractedCategory())) {
            rationale += "Matches requested category perfectly. ";
        }
        if (intent.getExtractedBudgetMax() != null && product.getPrice() <= intent.getExtractedBudgetMax()) {
            rationale += String.format("Priced comfortably under your limit at $%.2f. ", product.getPrice());
        }

        String tradeoffs = (product.getPrice() > 1000)
                ? "Premium performance tier with higher initial capital investment."
                : "Balanced value configuration with optimal price-to-performance ratio.";

        return new IntentMatchResult(product, finalScore, checks, rationale, tradeoffs);
    }
}
