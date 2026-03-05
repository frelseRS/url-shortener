package dev.urlshortener.api;

import dev.urlshortener.core.ShortUrlService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;

@RestController
public class ShortUrlController {
  private final ShortUrlService service;

  public ShortUrlController(ShortUrlService service) {
    this.service = service;
  }

  @PostMapping("/api/shorten")
  public ResponseEntity<ShortenResponse> shorten(@Valid @RequestBody ShortenRequest req) {
    String code = service.create(req.url());
    String shortUrl = ServletUriComponentsBuilder.fromCurrentContextPath()
        .path("/{code}")
        .buildAndExpand(code)
        .toUriString();
    return ResponseEntity.ok(new ShortenResponse(code, shortUrl));
  }

  @GetMapping("/{code}")
  public ResponseEntity<Void> redirect(@PathVariable String code) {
    var e = service.hit(code);
    return ResponseEntity.status(302).location(URI.create(e.originalUrl())).build();
  }
}