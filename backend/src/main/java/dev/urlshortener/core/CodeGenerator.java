package dev.urlshortener.core;

import java.security.SecureRandom;

public final class CodeGenerator {
  private static final char[] A = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz".toCharArray();
  private static final SecureRandom RNG = new SecureRandom();
  private CodeGenerator() {}

  public static String random(int len) {
    char[] out = new char[len];
    for (int i = 0; i < len; i++) out[i] = A[RNG.nextInt(A.length)];
    return new String(out);
  }
}