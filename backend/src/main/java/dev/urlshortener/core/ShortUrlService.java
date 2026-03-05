package dev.urlshortener.core;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class ShortUrlService {
  public record Entry(String originalUrl, Instant createdAt, long clicks) {}

  private final Map<String, Entry> store = new ConcurrentHashMap<>();

  public String create(String rawUrl) {
    String url = UrlPolicy.validate(rawUrl);

    for (int i = 0; i < 10; i++) {
      String code = CodeGenerator.random(7);
      if (store.putIfAbsent(code, new Entry(url, Instant.now(), 0)) == null) return code;
    }
    throw new IllegalStateException("Unable to allocate code");
  }

  public Entry hit(String code) {
    return store.compute(code, (k, v) -> {
      if (v == null) throw new IllegalArgumentException("Not found");
      return new Entry(v.originalUrl(), v.createdAt(), v.clicks() + 1);
    });
  }
}