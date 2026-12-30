# Baraka Home

Zamonaviy mebel va uy jihozlari onlayn do‘koni hamda mahsulotlar va buyurtmalarni boshqarish **Admin Paneli** (React + Vite + Tailwind CSS).

## Imkoniyatlar

- **Ko‘p tilli interfeys (UZ / RU / EN):** sarlavhalar, kategoriyalar, mahsulot nomlari, tavsiflar, savatcha va admin panel uch tilda ishlaydi.
- **Katalog, filtr va qidiruv:** kategoriya bo‘yicha saralash (Mehmonxona, Yotoqxona, Oshxona, Yoritish, Dekor), jonli qidiruv, narx va yangilik bo‘yicha tartiblash, omborda mavjudlik filtri.
- **Mahsulot tafsilotlari oynasi:** o‘lchamlar, material, rang/qoplama, kafolat muddati, artikul (SKU) va miqdor tanlagich.
- **Savatcha va buyurtma formasi:** bepul yetkazib berish indikatori, miqdor o‘zgartirish, yetkazib berish manzili va to‘lov usuli tanlash, buyurtma tasdig‘i (`BH-2026-xxxx`).
- **Admin Panel (`#/admin`):**
  - Mahsulot qo‘shish, tahrirlash, o‘chirish (rasm URL, lokal rasm yuklash yoki studiya galereyasidan tanlash)
  - Buyurtmalarni ko‘rish va holatini o‘zgartirish (`Yangi`, `Tasdiqlangan`, `Yetkazilmoqda`, `Yakunlangan`, `Bekor qilingan`)
  - Demo ma’lumotlarni qayta tiklash funksiyasi
  - Barcha o‘zgarishlar brauzerda `localStorage` orqali saqlanadi

## Demo Admin kirish

- **Login:** `admin`
- **Parol:** `baraka2026`

## Ishga tushirish

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```
