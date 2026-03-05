package dev.urlshortener.core;

import java.net.URI;

public final class UrlPolicy {
  private UrlPolicy() {}

  public static String validate(String input) {
    URI uri = URI.create(input.trim());
    String scheme = uri.getScheme();
    if (scheme == null) throw new IllegalArgumentException("Missing scheme");

    scheme = scheme.toLowerCase();
    if (!scheme.equals("http") && !scheme.equals("https"))
      throw new IllegalArgumentException("Only http/https allowed");

    if (uri.getHost() == null) throw new IllegalArgumentException("Missing host");
    return uri.toString();
  }
}