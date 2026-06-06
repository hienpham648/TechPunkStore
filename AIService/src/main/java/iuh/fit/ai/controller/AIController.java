package iuh.fit.ai.controller;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestTemplate;

import java.text.Normalizer;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/ai")
@CrossOrigin(origins = "*", maxAge = 3600)
public class AIController {
    private static final String PRODUCT_API = "http://localhost:8082/api/v1/products";

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Value("${techpunk.ai.chat-url:https://api.openai.com/v1/chat/completions}")
    private String chatUrl;

    @Value("${techpunk.ai.api-key:}")
    private String apiKey;

    @Value("${techpunk.ai.model:gpt-4o-mini}")
    private String model;

    @PostMapping("/chat")
    public ResponseEntity<?> chat(@RequestBody ChatRequest request) {
        String message = request.message() == null ? "" : request.message().trim();
        if (message.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Message is empty"));
        }

        List<Map<String, Object>> products = loadProducts();
        String productContext = buildRelevantProductContext(message, products);

        try {
            String aiResponse = callAi(message, safeHistory(request.history()), productContext);
            return ResponseEntity.ok(Map.of("response", aiResponse, "source", "ai"));
        } catch (Exception ex) {
            System.err.println("PunkAI provider failed: " + ex.getMessage());
            return ResponseEntity.ok(Map.of(
                    "response", buildFallbackResponse(message, products),
                    "source", "fallback"
            ));
        }
    }

    private String callAi(String message, List<ChatHistoryItem> history, String productContext) {
        if (apiKey == null || apiKey.isBlank() || apiKey.startsWith("replace_with")) {
            throw new IllegalStateException("TECHPUNK_AI_API_KEY is not configured");
        }

        List<Map<String, String>> messages = new ArrayList<>();
        messages.add(Map.of(
                "role", "system",
                "content", """
                        Bạn là PunkAI, trợ lý tư vấn mua sắm của TechPunkStore.
                        Trả lời bằng tiếng Việt tự nhiên, ngắn gọn, đúng trọng tâm, tối đa 120 từ.
                        Hãy tư vấn như nhân viên bán hàng am hiểu công nghệ, nhưng chỉ dựa trên dữ liệu sản phẩm thật được cung cấp.
                        Nếu người dùng hỏi sản phẩm không có trong dữ liệu, nói rõ là shop chưa có dữ liệu/sản phẩm đó.
                        Khi có cấu hình sản phẩm, hãy nhắc các cấu hình và giá tương ứng nếu liên quan.
                        Ưu tiên đề xuất 1-3 sản phẩm phù hợp nhất, không viết bài dài.
                        Luôn nêu đúng giá VNĐ và tồn kho nếu đang tư vấn sản phẩm cụ thể.
                        Không trả lời chung chung kiểu "hãy đọc thêm trên shop" nếu dữ liệu đã có bên dưới.
                        Nếu phải chọn, hãy nói rõ nên chọn sản phẩm nào và vì sao.
                        Không bịa khuyến mãi, chính sách, bảo hành hoặc thông tin ngoài dữ liệu.

                        Dữ liệu sản phẩm liên quan:
                        %s
                        """.formatted(productContext)
        ));

        for (ChatHistoryItem item : history) {
            String role = "assistant".equals(item.role()) ? "assistant" : "user";
            String content = item.content() == null ? "" : item.content().trim();
            if (!content.isBlank()) {
                messages.add(Map.of("role", role, "content", content));
            }
        }
        messages.add(Map.of("role", "user", "content", message));

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("model", model);
        body.put("messages", messages);
        body.put("temperature", 0.45);
        body.put("max_tokens", 350);
        body.put("max_completion_tokens", 350);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(apiKey);

        ResponseEntity<Map> response = restTemplate.postForEntity(chatUrl, new HttpEntity<>(body, headers), Map.class);
        Map<?, ?> responseBody = response.getBody();
        if (responseBody == null) {
            throw new IllegalStateException("AI response is empty");
        }

        Object choicesValue = responseBody.get("choices");
        if (!(choicesValue instanceof List<?> choices) || choices.isEmpty()) {
            throw new IllegalStateException("AI response has no choices");
        }

        Object firstChoice = choices.get(0);
        if (!(firstChoice instanceof Map<?, ?> choice)) {
            throw new IllegalStateException("AI choice format is invalid");
        }

        Object messageValue = choice.get("message");
        if (messageValue instanceof Map<?, ?> messageMap) {
            Object content = messageMap.get("content");
            if (content instanceof String text && !text.isBlank()) {
                return text;
            }
        }

        throw new IllegalStateException("AI content is empty");
    }

    private List<ChatHistoryItem> safeHistory(List<ChatHistoryItem> history) {
        if (history == null || history.isEmpty()) {
            return List.of();
        }
        int fromIndex = Math.max(0, history.size() - 8);
        return history.subList(fromIndex, history.size());
    }

    private List<Map<String, Object>> loadProducts() {
        try {
            Object response = restTemplate.getForObject(PRODUCT_API, Object.class);
            return objectMapper.convertValue(response, new TypeReference<>() {});
        } catch (Exception ex) {
            System.err.println("Cannot load products for PunkAI: " + ex.getMessage());
            return List.of();
        }
    }

    private String buildRelevantProductContext(String message, List<Map<String, Object>> products) {
        if (products == null || products.isEmpty()) {
            return "Chưa lấy được dữ liệu sản phẩm từ ProductService.";
        }

        String normalizedMessage = normalize(message);
        List<Map<String, Object>> relevant = new ArrayList<>();

        for (Map<String, Object> product : products) {
            String searchable = normalize(text(product.get("name")) + " " + text(product.get("sport")) + " " + categoryName(product));
            for (String token : normalizedMessage.split("\\s+")) {
                if (token.length() >= 4 && searchable.contains(token)) {
                    relevant.add(product);
                    break;
                }
            }
        }

        if (relevant.isEmpty()) {
            relevant.addAll(products.stream().limit(8).toList());
        }

        StringBuilder context = new StringBuilder();
        relevant.stream().limit(8).forEach(product -> {
            context.append("- ")
                    .append(text(product.get("name")))
                    .append(", hãng ").append(text(product.get("sport")))
                    .append(", giá ").append(formatVnd(number(product.get("price"))))
                    .append(", kho ").append(text(product.get("stock")))
                    .append(", đã bán ").append(text(product.get("soldQuantity")))
                    .append(", loại ").append(categoryName(product));

            List<Map<String, Object>> variants = variants(product);
            if (!variants.isEmpty()) {
                context.append(", cấu hình: ");
                List<String> variantTexts = new ArrayList<>();
                for (Map<String, Object> variant : variants) {
                    double finalPrice = number(product.get("price")) + number(variant.get("priceDelta"));
                    variantTexts.add(text(variant.get("name")) + " " + formatVnd(finalPrice));
                }
                context.append(String.join("; ", variantTexts));
            }

            String description = text(product.get("description"));
            if (!description.isBlank()) {
                context.append(", mô tả: ").append(description);
            }
            context.append(".\n");
        });
        return context.toString();
    }

    private String buildFallbackResponse(String message, List<Map<String, Object>> products) {
        if (products == null || products.isEmpty()) {
            return "PunkAI chưa lấy được dữ liệu sản phẩm. Bạn thử lại sau một chút nhé.";
        }

        String normalizedMessage = normalize(message);
        if (normalizedMessage.equals("hi")
                || normalizedMessage.equals("hello")
                || normalizedMessage.equals("chao")
                || normalizedMessage.equals("chao ban")
                || normalizedMessage.equals("xin chao")) {
            return "Chào bạn, mình là PunkAI. Mình có thể tư vấn sản phẩm trong TechPunkStore theo nhu cầu, giá, hãng, tồn kho và cấu hình. Bạn đang muốn tìm laptop, điện thoại, tai nghe hay phụ kiện nào?";
        }

        List<Map<String, Object>> matched = new ArrayList<>();
        for (Map<String, Object> product : products) {
            String searchable = normalize(text(product.get("name")) + " " + text(product.get("sport")) + " " + categoryName(product));
            for (String token : normalizedMessage.split("\\s+")) {
                if (token.length() >= 4 && searchable.contains(token)) {
                    matched.add(product);
                    break;
                }
            }
        }

        if (matched.isEmpty()) {
            return "Mình chưa tìm thấy sản phẩm khớp với câu hỏi của bạn trong dữ liệu cửa hàng. Bạn có thể hỏi theo tên sản phẩm hoặc hãng như MacBook, iPhone, Samsung, Sony, ASUS, Razer để mình lọc chính xác hơn.";
        }

        StringBuilder reply = new StringBuilder("Mình tìm thấy các sản phẩm phù hợp trong cửa hàng:\n\n");
        matched.stream().limit(5).forEach(product -> {
            reply.append("- **").append(text(product.get("name"))).append("**")
                    .append(" | ").append(formatVnd(number(product.get("price"))))
                    .append(" | Kho: ").append(text(product.get("stock"))).append("\n");

            List<Map<String, Object>> variants = variants(product);
            if (!variants.isEmpty()) {
                reply.append("  Cấu hình: ");
                List<String> variantTexts = new ArrayList<>();
                for (Map<String, Object> variant : variants) {
                    double finalPrice = number(product.get("price")) + number(variant.get("priceDelta"));
                    variantTexts.add(text(variant.get("name")) + " " + formatVnd(finalPrice));
                }
                reply.append(String.join(", ", variantTexts)).append("\n");
            }
        });
        return reply.toString();
    }

    private List<Map<String, Object>> variants(Map<String, Object> product) {
        Object variantsValue = product.get("variants");
        if (!(variantsValue instanceof List<?> rawVariants)) {
            return List.of();
        }
        List<Map<String, Object>> result = new ArrayList<>();
        for (Object rawVariant : rawVariants) {
            if (rawVariant instanceof Map<?, ?> map) {
                result.add(objectMapper.convertValue(map, new TypeReference<>() {}));
            }
        }
        return result;
    }

    private String categoryName(Map<String, Object> product) {
        Object categoryValue = product.get("category");
        if (categoryValue instanceof Map<?, ?> category) {
            return text(category.get("name"));
        }
        return "";
    }

    private String normalize(String value) {
        return Normalizer.normalize(value == null ? "" : value, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .toLowerCase(Locale.ROOT)
                .trim();
    }

    private String text(Object value) {
        return value == null ? "" : String.valueOf(value);
    }

    private double number(Object value) {
        if (value instanceof Number number) {
            return number.doubleValue();
        }
        try {
            return Double.parseDouble(text(value));
        } catch (Exception ignored) {
            return 0;
        }
    }

    private String formatVnd(double amount) {
        return String.format(Locale.US, "%,.0f VNĐ", amount);
    }

    public record ChatRequest(String message, List<ChatHistoryItem> history) {}

    public record ChatHistoryItem(String role, String content) {}
}
