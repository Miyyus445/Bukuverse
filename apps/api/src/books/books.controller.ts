import {
  Controller,
  Get,
  Query,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { PrismaService } from '../prisma/prisma.service.js';
import { GoogleBooksService } from './google-books.service.js';
import { CacheService } from './cache.service.js';
import { SearchBooksDto } from './dto/search-books.dto.js';
import { Book, SearchBooksResponse } from '@bukuverse/shared';

@ApiTags('Books')
@Controller('books')
export class BooksController {
  constructor(
    private readonly googleBooks: GoogleBooksService,
    private readonly cache: CacheService,
    private readonly prisma: PrismaService,
  ) {}

  /**
   * GET /books/search?q=&lang=&page=&pageSize=&by=
   * Cari buku dengan pagination, filter bahasa, dan mode pencarian.
   * Cache TTL: 24 jam
   */
  @Get('search')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Cari buku', description: 'Pencarian buku dengan pagination, filter bahasa opsional, dan mode by=author' })
  @ApiResponse({ status: 200, description: 'Daftar buku', type: Object })
  @ApiResponse({ status: 400, description: 'Query tidak valid' })
  @ApiResponse({ status: 429, description: 'Rate limit Google Books API' })
  @ApiResponse({ status: 502, description: 'Error dari Google Books API' })
  async search(@Query() dto: SearchBooksDto): Promise<SearchBooksResponse> {
    const { q, lang, page = 1, pageSize = 12, by } = dto;

    // Nama penulis kurasi yang diketik langsung tetap diperlakukan sebagai author search
    let effectiveBy = by;
    if (!by && q?.trim()) {
      const curated = await this.prisma.curatedAuthor.findMany({ select: { name: true } });
      if (curated.some((author) => author.name.toLowerCase() === q.trim().toLowerCase())) {
        effectiveBy = 'author';
      }
    }

    // Build cache key - include effective `by` parameter
    const cacheKey = `search-v4:${q}:${lang ?? 'all'}:${effectiveBy ?? 'default'}:${page}:${pageSize}`;

    // Cek cache
    const cached = await this.cache.get<SearchBooksResponse>(cacheKey);
    if (cached) {
      return cached;
    }

    // Fetch dari Google Books
    const { items, totalItems } = await this.googleBooks.searchBooks(q, page, pageSize, lang, effectiveBy);

    const response: SearchBooksResponse = {
      items,
      totalItems,
      page,
      pageSize,
    };

    // Simpan ke cache (TTL 24 jam = 86400 detik)
    await this.cache.set(cacheKey, response, 86400);

    return response;
  }

  /**
   * GET /books/curated
   * Daftar "Karya Indonesia Ternama" - ambil buku dari CuratedAuthor.
   * - Maks 20 buku per penulis (query inauthor:"{nama}")
   * - Filter best-effort: biarkan lolos jika authors kosong, atau minimal 1 keyword nama penulis (panjang > 2) ada di authors
   * - Fallback PER PENULIS: jika filter menghapus semua buku penulis tersebut, gunakan data mentah penulis tersebut
   * - Deduplikasi title per penulis sebelum interleave
   * - Susun bergantian antar penulis (interleave)
   * - Potong total maksimal 12 buku
   * Cache TTL: 24 jam
   */
  @Get('curated')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Karya Indonesia Ternama', description: 'Daftar buku kurasi penulis Indonesia' })
  @ApiResponse({ status: 200, description: 'Daftar buku kurasi', type: [Object] })
  @ApiResponse({ status: 502, description: 'Error dari Google Books API' })
  async getCurated(): Promise<Book[]> {
    const cacheKey = 'curated:indonesia';

    // Cek cache
    const cached = await this.cache.get<Book[]>(cacheKey);
    if (cached) {
      return cached;
    }

    // Ambil daftar penulis kurasi dari DB (urutan by order)
    const authors = await this.prisma.curatedAuthor.findMany({
      orderBy: { order: 'asc' },
    });

    // Fetch buku untuk semua penulis secara PARALEL (Promise.allSettled)
    // Maks 20 buku per penulis. Promise.allSettled biar 1 penulis gagal tidak ngaruh ke yang lain.
    const results = await Promise.allSettled(
      authors.map((author) => this.googleBooks.searchByAuthor(author.name, 20))
    );

    // Log error untuk rejected promises
    results.forEach((result, idx) => {
      if (result.status === 'rejected') {
        console.error(`Curated: Gagal fetch penulis ${authors[idx]?.name ?? 'unknown'}:`, result.reason);
      }
    });

    // Filter fulfilled results dan flat
    const allBooksNested = results
      .filter((r): r is PromiseFulfilledResult<Book[]> => r.status === 'fulfilled')
      .map((r) => r.value);

    // Log jumlah buku per penulis SEBELUM difilter
    allBooksNested.forEach((books, idx) => {
      console.log(`Curated: ${authors[idx]?.name ?? 'unknown'} -> ${books.length} buku (raw)`);
    });

    // Best-effort author filter PER PENULIS
    // Track per-author filtered books
    const filteredByAuthorPerAuthor = new Map();

    for (const curAuthor of authors) {
      const booksForAuthor = allBooksNested[authors.indexOf(curAuthor)] ?? [];
      
      const filtered = booksForAuthor.filter((book) => {
        // Google Books kadang tidak mengembalikan authors
        // Jangan dibuang agar section kurasi tetap terisi.
        if (!book.authors || book.authors.length === 0) {
          return true;
        }

        const authorsText = book.authors.join(' ').toLowerCase();

        // Cek apakah minimal 1 keyword dari nama penulis kurasi (panjang > 2) ditemukan di authorsText
        const keywords = curAuthor.name
          .toLowerCase()
          .split(/\s+/)
          .filter((w) => w.length > 2);

        return keywords.some((keyword) => authorsText.includes(keyword));
      });

      filteredByAuthorPerAuthor.set(curAuthor.name, filtered);
    }

    // Log debug per author SEBELUM fallback
    for (const curAuthor of authors) {
      const rawBooks = allBooksNested[authors.indexOf(curAuthor)] ?? [];
      const filteredBooks = filteredByAuthorPerAuthor.get(curAuthor.name) ?? [];
      console.log(
        `${curAuthor.name} raw: ${rawBooks.length} filtered: ${filteredBooks.length}`
      );
    }

    // PER-AUTHOR FALLBACK: Bangun candidate books per author
    // - Jika filtered > 0: gunakan filtered
    // - Jika filtered == 0: fallback ke raw books penulis tersebut
    // Lalu dedup by ID di level per-author
    const candidateBooksByAuthor = new Map();

    for (const curAuthor of authors) {
      const filteredBooks = filteredByAuthorPerAuthor.get(curAuthor.name) ?? [];
      const rawBooks = allBooksNested[authors.indexOf(curAuthor)] ?? [];

      // Fallback per author: jika filtered kosong, gunakan raw books
      const candidateBooks = filteredBooks.length > 0 ? filteredBooks : rawBooks;

      // Dedup by ID di level per-author
      const uniqueById = Array.from(
        new Map(candidateBooks.map((b: Book) => [b.id, b])).values()
      );

      candidateBooksByAuthor.set(curAuthor.name, uniqueById);

      console.log(
        `${curAuthor.name} raw: ${rawBooks.length} filtered: ${filteredBooks.length} used: ${uniqueById.length}`
      );
    }

    // Gabungkan semua candidate books untuk dedup global by ID (opsional, untuk safety)
    const allCandidateBooks = Array.from(candidateBooksByAuthor.values()).flat();
    const allUniqueById = Array.from(
      new Map(allCandidateBooks.map((b: Book) => [b.id, b])).values()
    );

    console.log(`Curated: ${allUniqueById.length} buku total setelah per-author fallback & dedup ID`);

    // Group by author & dedup title PER PENULIS
    // candidateBooksByAuthor sudah merupakan source of truth: Author Kurasi -> Daftar Buku
    // (termasuk buku hasil fallback yang metadata authors-nya belum tentu cocok).
    // Jangan tentukan grup dari book.authors; gunakan author kurasi yang sedang diproses.
    const booksByAuthor = new Map<string, Book[]>(candidateBooksByAuthor);

    // Dedup judul (case-insensitive + trimmed) PER PENULIS
    for (const [authorName, books] of booksByAuthor.entries()) {
      const uniqueBooks = Array.from(
        new Map(books.map((b) => [b.title.toLowerCase().trim(), b])).values()
      );
      booksByAuthor.set(authorName, uniqueBooks);
    }

    // Log jumlah buku per penulis SESUDAH dedup
    for (const [authorName, books] of booksByAuthor.entries()) {
      console.log(`Curated: ${authorName} -> ${books.length} buku (dedup)`);
    }

    // Interleave: ambil 1 dari setiap penulis secara bergantian
    const interleaved: Book[] = [];
    const authorNames = Array.from(booksByAuthor.keys());
    let maxLen = 0;
    for (const name of authorNames) {
      maxLen = Math.max(maxLen, booksByAuthor.get(name)!.length);
    }

    for (let i = 0; i < maxLen; i++) {
      for (const name of authorNames) {
        const arr = booksByAuthor.get(name)!;
        if (arr[i]) {
          interleaved.push(arr[i]);
        }
      }
    }

    // Potong total maksimal 12 buku
    const result = interleaved.slice(0, 12);

    // Simpan ke cache (TTL 24 jam)
    await this.cache.set(cacheKey, result, 86400);

    return result;
  }

  /**
   * GET /books/:id
   * Detail buku by ID.
   * Cache TTL: 7 hari
   */
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Detail buku', description: 'Ambil detail buku berdasarkan ID Google Books' })
  @ApiParam({ name: 'id', description: 'ID buku dari Google Books', example: 'abc123' })
  @ApiResponse({ status: 200, description: 'Detail buku', type: Object })
  @ApiResponse({ status: 404, description: 'Buku tidak ditemukan' })
  @ApiResponse({ status: 429, description: 'Rate limit Google Books API' })
  @ApiResponse({ status: 502, description: 'Error dari Google Books API' })
  async getById(@Param('id') id: string): Promise<Book> {
    const cacheKey = `detail:${id}`;

    // Cek cache
    const cached = await this.cache.get<Book>(cacheKey);
    if (cached) {
      return cached;
    }

    // Fetch dari Google Books
    const book = await this.googleBooks.getBookById(id);

    // Simpan ke cache (TTL 7 hari = 604800 detik)
    await this.cache.set(cacheKey, book, 604800);

    return book;
  }
}