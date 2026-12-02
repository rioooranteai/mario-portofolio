---
title: Contoh artikel — cara menulis di blog ini
date: 2026-12-02
description: Template singkat. Salin file ini, ganti isinya, lalu ubah draft menjadi false.
tags: Panduan, Markdown
draft: true
---

Ini artikel contoh. Karena `draft: true`, artikel ini **hanya muncul saat `npm run dev`** dan tidak ikut terbit di situs.

## Cara menulis artikel baru

1. Buat file baru di `content/blog/`, misalnya `belajar-rag.md`. Nama file menjadi URL: `/blog/belajar-rag`.
2. Isi bagian front matter di atas (title, date, description, tags).
3. Tulis isi artikel dengan Markdown.
4. Ubah `draft` menjadi `false` (atau hapus barisnya), lalu push ke `main`.

## Gambar

Simpan gambar di `public/images/blog/`, lalu tulis:

```markdown
![Keterangan gambar](/images/blog/nama-gambar.jpg)
```

> Kutipan, tabel, daftar, dan blok kode juga didukung.

| Fitur | Didukung |
| --- | --- |
| Heading, list, link | Ya |
| Tabel & kode | Ya |
