/**
 * API Client untuk memanggil Backend Bukuverse
 * Base URL: http://localhost:3001 (backend NestJS)
 */

import type { Book, SearchBooksResponse } from "@bukuverse/shared";

// Re-export tipe dari shared package agar import di halaman lain tetap jalan
export type { Book, SearchBooksResponse };

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

/**
 * Custom error class untuk API errors dengan status code
 */
export class ApiError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
  }
}

/**
 * Fetch dengan error handling dan timeout
 */
async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs = 30000
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    // Throw ApiError untuk non-2xx responses
    if (!response.ok) {
      let message: string;
      switch (response.status) {
        case 400:
          message = "Parameter pencarian tidak valid";
          break;
        case 404:
          message = "Buku tidak ditemukan";
          break;
        case 429:
          message = "Layanan sedang sibuk, coba beberapa saat lagi";
          break;
        case 502:
          message = "Gagal terhubung ke layanan buku";
          break;
        default:
          message = `Request gagal: ${response.status}`;
      }
      throw new ApiError(message, response.status);
    }

    return response;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    if (error instanceof Error && error.name === "AbortError") {
      throw new ApiError("Request timeout", 408);
    }
    throw new ApiError("Terjadi kesalahan jaringan", 0);
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Search books dengan pagination, filter bahasa, dan mode by
 */
export async function searchBooks(
  q: string,
  page = 1,
  pageSize = 12,
  lang?: string,
  by?: string
): Promise<SearchBooksResponse> {
  const params = new URLSearchParams({
    q,
    page: String(page),
    pageSize: String(pageSize),
  });
  if (lang) {
    params.set("lang", lang);
  }
  if (by) {
    params.set("by", by);
  }

  const url = `${API_BASE_URL}/books/search?${params.toString()}`;
  const response = await fetchWithTimeout(url);

  return response.json();
}

/**
 * Get book detail by ID
 */
export async function getBookById(id: string): Promise<Book> {
  const url = `${API_BASE_URL}/books/${id}`;
  const response = await fetchWithTimeout(url);

  return response.json();
}

/**
 * Get curated books (Karya Indonesia Ternama)
 */
export async function getCuratedBooks(): Promise<Book[]> {
  const url = `${API_BASE_URL}/books/curated`;
  const response = await fetchWithTimeout(url);

  return response.json();
}