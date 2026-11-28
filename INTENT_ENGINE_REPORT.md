# MARKETGRID INTENT ENGINE: AI NATURAL LANGUAGE COMMERCE REPORT

## 1. Feature Purpose
The MarketGrid Intent Engine transforms the traditional keyword-search e-commerce experience into a conversational, intent-driven discovery workspace. Customers describe their requirements in plain English, and the engine automatically extracts budget limits, product categories, hardware specifications, and workload use-cases to deliver ranked, explainable matches.

---

## 2. Visual Representation & Browser Verification

![MarketGrid Intent Engine](/qa_intent_engine.png)

### Key UI Features
- **Natural Language Prompt Interface**:
  - Full-width conversational input bar with prompt suggestion chips ("Best developer laptop under 2000 with 32GB RAM", "Tactile mechanical keyboard with RGB", "Studio noise cancelling headphones").
- **Extracted Criteria Pills**:
  - Displays parsed criteria: Extracted Category (e.g. `Computers & Laptops`), Budget Cap (e.g. `$2,000.00`), Target Use-Case (`Software Engineering & Development`), and Hardware Specifications (`32GB RAM`, `1TB NVMe`).
- **Ranked Match Cards**:
  - Highlights Intent Match Percentage badge (e.g. `99% INTENT MATCH`).
  - Transparent AI Rationale quote explaining alignment with the shopper's intent.
  - Expandable Constraint Satisfaction Checklist displaying explicit pass/fail checks (`[✓] Budget Limit: $1899.00 is within $2000.00 limit ($101.00 buffer)`).
  - Explicit Tradeoff Analysis.
  - One-click "Add to Cart" button integrating directly with the shopping cart state.

---

## 3. Backend & NLP Implementation Details
- **Location**: `com.marketgrid.product.intent.IntentEngineService`
- **Parsing Strategy**:
  - Deterministic regex and semantic keyword extractor recognizing price bounds (`under`, `below`, `between`), categories, technical hardware specifications, and use-case semantics.
  - Clean extensible design allowing seamless drop-in of external LLM providers if an AI API key is configured.
- **Scoring Formula**:
  $$\text{Score} = (\text{Budget Fit} \times 0.35) + (\text{Category Match} \times 0.25) + (\text{Hardware Specs} \times 0.25) + (\text{Use-Case Alignment} \times 0.15)$$
- **Catalog Seeding**: Automatically seeds a catalog of 12 realistic high-performance devices (workstation laptops, gaming laptops, tactile mechanical keyboards, studio headphones, curved OLED monitors) for immediate exploration.
