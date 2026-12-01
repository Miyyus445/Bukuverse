import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { Book } from '@bukuverse/shared';

/**
 * Service untuk memanggil Google Books API dan menormalkan response
 * sesuai kontrak Book di PRD Section 9.
 */
@Injectable()
export class GoogleBooksService {
  private readonly baseUrl = 'https://www.googleapis.com/books/v1/volumes';
  private readonly apiKey = process.env.GOOGLE_BOOKS_API_KEY;

  /**
   * Normalisasi volume Google Books ke tipe Book (kontrak API)
   */
  private normalizeVolume(volume: any): Book {
    const info = volume.volumeInfo ?? {};
    const accessInfo = volume.accessInfo ?? {};

    // Ambil thumbnail - prioritaskan thumbnail besar, fallback ke kecil
    let thumbnail: string | undefined;
    if (info.imageLinks) {
      thumbnail =
        info.imageLinks.thumbnail?.replace('http:', 'https:') ??
        info.imageLinks.smallThumbnail?.replace('http:', 'https:');
    }

    return {
      id: volume.id,
      title: info.title ?? 'Judul Tidak Diketahui',
      authors: info.authors ?? ['Penulis Tidak Diketahui'],
      publisher: info.publisher,
      publishedYear: info.publishedDate
        ? parseInt(info.publishedDate.split('-')[0], 10)
        : undefined,
      description: info.description,
      thumbnail,
      language: info.language,
      previewLink: info.previewLink ?? accessInfo.webReaderLink,
    };
  }

  /**
   * Normalisasi query q:
   * - trim, rapikan spasi (collapse multiple spaces), max 100 chars
   */
  private normalizeQuery(q: string): string {
    return q.trim().replace(/\s+/g, ' ').slice(0, 100);
  }

  /**
   * Cek apakah string adalah ISBN (10 atau 13 digit angka)
   */
  private isISBN(q: string): boolean {
    return /^\d{10}$/.test(q) || /^\d{13}$/.test(q);
  }

  /**
   * Escape tanda kutip ganda untuk inauthor query
   */
  private escapeQuotes(q: string): string {
    return q.replace(/"/g, '\\"');
  }

  /**
   * Bangun query string untuk Google Books API
   */
  private buildQuery(q: string, by?: string): string {
    const normalized = this.normalizeQuery(q);

    // ISBN detection
    if (this.isISBN(normalized)) {
      return `isbn:${normalized}`;
    }

    // by=author mode
    if (by === 'author') {
      return `inauthor:"${this.escapeQuotes(normalized)}"`;
    }

    // Default: pencarian biasa
    return normalized;
  }

  /**
   * Bangun URL dengan query params
   */
  private buildUrl(path: string, params: Record<string, string | number | undefined>): string {
    const url = new URL(`${this.baseUrl}${path}`);
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        url.searchParams.set(key, String(value));
      }
    });
    if (this.apiKey) {
      url.searchParams.set('key', this.apiKey);
    }
    return url.toString();
  }

  /**
   * Fetch dengan timeout dan error handling
   */
  private async fetchWithTimeout(url: string, timeoutMs = 10000): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'Bukuverse/1.0',
        },
      });
      return response;
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new HttpException('Google Books API timeout', HttpStatus.GATEWAY_TIMEOUT);
      }
      throw new HttpException('Gagal menghubungi Google Books API', HttpStatus.BAD_GATEWAY);
    } finally {
      clearTimeout(timeoutId);
    }
  }

  /**
   * Baca error body dari response Google Books
   */
  private async readErrorBody(response: Response): Promise<string> {
    try {
      const text = await response.text();
      return text;
    } catch {
      return 'Tidak bisa baca error body';
    }
  }

  /**
   * Cari buku dengan query, pagination, filter bahasa, dan mode by
   */
  /** Filter penulis: minimal 1 keyword nama (panjang > 2) harus ada di authors */
  private matchesAuthor(book: Book, authorName: string): boolean {
    const authorsText = (book.authors ?? []).join(' ').toLowerCase();
    return authorName
      .toLowerCase()
      .split(/\s+/)
      .filter((word) => word.length > 2)
      .every((keyword) => authorsText.includes(keyword));
  }

  async searchBooks(
    q: string,
    page = 1,
    pageSize = 12,
    lang?: string,
    by?: string,
  ): Promise<{ items: Book[]; totalItems: number }> {
    const startIndex = (page - 1) * pageSize;
    const normalized = this.normalizeQuery(q);
    const query = this.buildQuery(q, by);

    const fetchPage = async (queryText: string) => {
      const params: Record<string, string | number | undefined> = {
        q: queryText,
        startIndex,
        maxResults: pageSize,
        printType: 'books',
        orderBy: 'relevance',
        // lite membuang volumeInfo.language, jadi pakai full saat filter bahasa aktif
        projection: lang ? undefined : 'lite',
      };
      if (lang) {
        params.langRestrict = lang;
      }

      const url = this.buildUrl('', params);
      const response = await this.fetchWithTimeout(url);

      if (!response.ok) {
        if (response.status === 429) {
          throw new HttpException('Rate limit Google Books API', HttpStatus.TOO_MANY_REQUESTS);
        }
        throw new HttpException('Error dari Google Books API', HttpStatus.BAD_GATEWAY);
      }

      const data = await response.json();
      let items: Book[] = (data.items ?? []).map((vol: any) => this.normalizeVolume(vol));
      if (lang) {
        items = items.filter((book: Book) => book.language === lang);
      }
      return { items, totalItems: data.totalItems ?? 0 };
    };

    const result = await fetchPage(query);

    if (by === 'author') {
      let items = result.items.filter((book) => this.matchesAuthor(book, q));
      if (items.length === 0 && query !== normalized) {
        // Fallback seperti curated: inauthor gagal -> query umum + kata terakhir
        const words = normalized.split(/\s+/);
        const lastWord = words[words.length - 1];
        const fallback = await fetchPage(`"${normalized}" inauthor:${lastWord}`);
        items = fallback.items.filter((book) => this.matchesAuthor(book, q));
      }
      return { items, totalItems: items.length };
    }

    if (lang) {
      return { items: result.items, totalItems: result.items.length };
    }

    return result;
  }

  /**
   * Ambil detail buku by ID
   */
  async getBookById(id: string): Promise<Book> {
    const url = this.buildUrl(`/${id}`, {});
    const response = await this.fetchWithTimeout(url);

    if (!response.ok) {
      if (response.status === 404) {
        throw new HttpException('Buku tidak ditemukan', HttpStatus.NOT_FOUND);
      }
      if (response.status === 429) {
        throw new HttpException('Rate limit Google Books API', HttpStatus.TOO_MANY_REQUESTS);
      }
      throw new HttpException('Error dari Google Books API', HttpStatus.BAD_GATEWAY);
    }

    const volume = await response.json();
    return this.normalizeVolume(volume);
  }

  /**
   * Cari buku by author untuk curated dengan fallback robust (inauthor -> q biasa)
   * - Hapus projection=lite untuk response lengkap
   * - Percobaan 1: inauthor:"{authorName}"
   * - Percobaan 2 (fallback): q={authorName}
   * - Log lengkap: response.ok, status, totalItems, error body
   */
  async searchByAuthor(authorName: string, maxResults = 20): Promise<Book[]> {
    console.log('CEK API KEY:', !!this.apiKey);
    console.log('SEARCH AUTHOR:', authorName);

    // Helper function untuk melakukan request dan return items
    const doSearch = async (query: string): Promise<{ items: Book[]; totalItems: number; ok: boolean; error?: string }> => {
      const url = this.buildUrl('', {
        q: query,
        maxResults,
        printType: 'books',
        orderBy: 'relevance',
        // HAPUS projection=lite untuk response lengkap
      });

      console.log('REQUEST URL:', url.replace(this.apiKey ?? '', '[HIDDEN]'));

      const response = await this.fetchWithTimeout(url);

      if (!response.ok) {
        const errorBody = await this.readErrorBody(response);
        console.error(`GOOGLE API ERROR (q="${query}"):`, response.status, errorBody);
        return { items: [], totalItems: 0, ok: false, error: `HTTP ${response.status}: ${errorBody}` };
      }

      const data = await response.json();
      const totalItems = data.totalItems ?? 0;
      const items = (data.items ?? []).map((vol: any) => this.normalizeVolume(vol));

      console.log(`GOOGLE API RESPONSE (q="${query}"): ok=${response.ok}, status=${response.status}, totalItems=${totalItems}, items=${items.length}`);

      return { items, totalItems, ok: true };
    };

    // PERCOBAAN 1: inauthor:"{authorName}"
    const escapedAuthor = this.escapeQuotes(authorName);
    const inauthorQuery = `inauthor:"${escapedAuthor}"`;
    console.log(`SEARCH ATTEMPT 1: inauthor query`);
    const result1 = await doSearch(inauthorQuery);

    if (result1.ok && result1.items.length > 0) {
      console.log(`SEARCH ATTEMPT 1 SUCCESS: ${result1.items.length} items`);
      return result1.items;
    }

    console.log(`SEARCH ATTEMPT 1 FAILED/EMPTY: ok=${result1.ok}, items=${result1.items.length}. Falling back to attempt 2...`);

    // PERCOBAAN 2: q={authorName} (fallback biasa)
    console.log(`SEARCH ATTEMPT 2: fallback q="${authorName}"`);
    const result2 = await doSearch(authorName);

    if (result2.ok && result2.items.length > 0) {
      console.log(`SEARCH ATTEMPT 2 SUCCESS: ${result2.items.length} items`);
      return result2.items;
    }

    console.log(`SEARCH ATTEMPT 2 FAILED/EMPTY: ok=${result2.ok}, items=${result2.items.length}. Returning empty array.`);
    return [];
  }
}