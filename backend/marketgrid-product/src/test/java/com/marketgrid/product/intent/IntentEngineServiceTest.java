package com.marketgrid.product.intent;

import com.marketgrid.product.entity.Product;
import com.marketgrid.product.repository.ProductRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
public class IntentEngineServiceTest {

    @Mock
    private ProductRepository productRepository;

    @InjectMocks
    private IntentEngineService intentEngineService;

    private Product laptopProduct;
    private Product keyboardProduct;

    @BeforeEach
    void setUp() {
        laptopProduct = new Product();
        laptopProduct.setId(1L);
        laptopProduct.setName("Apex Pro Developer Ultrabook 16");
        laptopProduct.setDescription("Workstation laptop with 32GB RAM, 1TB SSD, 22-hour battery life. Optimized for software engineering.");
        laptopProduct.setCategory("Computers & Laptops");
        laptopProduct.setPrice(1450.0);
        laptopProduct.setQuantity(20);

        keyboardProduct = new Product();
        keyboardProduct.setId(2L);
        keyboardProduct.setName("Vortex Pro Tactile Mechanical Keyboard");
        keyboardProduct.setDescription("Custom 75% mechanical keyboard with tactile switches and RGB lighting.");
        keyboardProduct.setCategory("Keyboards & Peripherals");
        keyboardProduct.setPrice(149.0);
        keyboardProduct.setQuantity(40);
    }

    @Test
    @DisplayName("Should extract budget cap and category from natural language query")
    void parseIntent_ExtractsBudgetAndCategory() {
        IntentAnalysis analysis = intentEngineService.parseIntent("Best developer laptop under 1500 with 16GB RAM");

        assertThat(analysis).isNotNull();
        assertThat(analysis.getExtractedBudgetMax()).isEqualTo(1500.0);
        assertThat(analysis.getExtractedCategory()).isEqualTo("Computers & Laptops");
        assertThat(analysis.getTargetUseCase()).containsIgnoringCase("Software Engineering");
        assertThat(analysis.getExtractedSpecs()).contains("16GB RAM");
    }

    @Test
    @DisplayName("Should score and rank catalog items matching user intent")
    @SuppressWarnings("unchecked")
    void executeIntentSearch_ScoresAndRanksMatches() {
        when(productRepository.findAll()).thenReturn(List.of(laptopProduct, keyboardProduct));

        Map<String, Object> result = intentEngineService.executeIntentSearch("developer laptop under $1500");

        assertThat(result).isNotNull();
        assertThat(result.get("totalMatches")).isNotNull();

        List<IntentMatchResult> matches = (List<IntentMatchResult>) result.get("matches");
        assertThat(matches).isNotEmpty();
        assertThat(matches.get(0).getProduct().getName()).isEqualTo("Apex Pro Developer Ultrabook 16");
        assertThat(matches.get(0).getMatchScore()).isGreaterThanOrEqualTo(50);
        assertThat(matches.get(0).getRationale()).isNotBlank();
    }
}
