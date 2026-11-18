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

    // Build cache key - include `by` parameter
    const cacheKey = `search:${q}:${lang ?? 'all'}:${by ?? 'default'}:${page}:${pageSize}`;

    // Cek cache
    const cached = await this.cache.get<SearchBooksResponse>(cacheKey);
    if (cached) {
      return cached;
    }

    // Fetch dari Google Books
    const { items, totalItems } = await this.googleBooks.searchBooks(q, page, pageSize, lang, by);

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
   * - Maks 5 buku per penulis (query inauthor:"{nama}" + langRestrict=id)
   * - Filter: authors array harus mengandung nama penulis
   * - Buang judul duplikat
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

    // Fetch buku untuk semua penulis secara PARALEL (Promise.all)
    // Maks 5 buku per penulis
    const allBooksNested = await Promise.all(
      authors.map((author) => this.googleBooks.searchByAuthor(author.name, 5))
    );

    // Log jumlah buku per penulis
    authors.forEach((author, idx) => {
      console.log(`Curated: ${author.name} -> ${allBooksNested[idx].length} buku`);
    });

    // Ratakan array dan hapus duplikat berdasarkan ID buku
    const allBooks = allBooksNested.flat();
    const uniqueById = Array.from(new Map(allBooks.map((b) => [b.id, b])).values());

    // Hapus duplikat berdasarkan judul (case-insensitive)
    const uniqueByTitle = Array.from(
      new Map(uniqueById.map((b) => [b.title.toLowerCase(), b])).values()
    );

    // Interleave: susun bergantian antar penulis
    // Buat map penulis -> buku[]
    const booksByAuthor = new Map<string, Book[]>();
    for (const book of uniqueByTitle) {
      // Cari penulis pertama yang cocok (dari authors array buku)
      const matchedAuthor = authors.find((a) =>
        book.authors.some((auth) => auth.toLowerCase().includes(a.name.toLowerCase()))
      )?.name ?? 'unknown';

      if (!booksByAuthor.has(matchedAuthor)) {
        booksByAuthor.set(matchedAuthor, []);
      }
      booksByAuthor.get(matchedAuthor)!.push(book);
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