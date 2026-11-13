# Plan: Halaman 404, error global, dan offline (SCRUM-25)

## 🎯 Tujuan
Membuat halaman penanganan error di level Next.js (App Router) menggunakan komponen `StatusMessage` yang sudah dibuat.

## 🛠️ Langkah Eksekusi
1. **404 Global (`apps/web/app/not-found.tsx`)**: Render `<StatusMessage type="global-404" />`.
2. **Error Global (`apps/web/app/error.tsx`)**: 
   - Harus menggunakan `"use client"`.
   - Terima props `{ error, reset }`.
   - Cek `navigator.onLine` saat komponen dimuat. Jika `false`, render `<StatusMessage type="offline" onRetry={() => window.location.reload()} />`.
   - Jika `true`, render `<StatusMessage type="global-error" onRetry={reset} />`.
3. **Loading State (`apps/web/app/loading.tsx`)**: Render `<Skeleton count={8} />` atau tampilan loading sederhana.
4. **Search Loading (`apps/web/app/search/loading.tsx`)**: Render `<Skeleton count={12} />`.
5. **Book Detail Loading (`apps/web/app/books/[id]/loading.tsx`)**: Render `<Skeleton variant="page" />`.
6. Build frontend.