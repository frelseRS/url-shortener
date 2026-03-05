package dev.urlshortener.api;

import jakarta.validation.constraints.NotBlank;

public record ShortenRequest(@NotBlank String url) {}