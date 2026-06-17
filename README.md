# product-ui

Angular (v22) frontend for the **Product Detail Extractor**. 3 options me se ek choose karo — **Flipkart URL**, **Amazon URL**, ya **Image extraction** — detail bharo, aur response JSON UI pe print ho jayega (formatted card + raw JSON).

> Ye sirf frontend hai. Iska backend alag directory me hai: **`product-extractor/`** (Node.js + Express API). Pehle wo server chalana zaroori hai.

## Run

```bash
npm install
npm start          # ng serve -> http://localhost:4200
```

Backend (dusri directory me) bhi chalna chahiye:

```bash
# product-extractor/ me
npm install
# .env me GROQ_API_KEY daalein
npm run server     # http://localhost:3000
```

UI khulte hi top pe ek **API URL** field hai (default `http://localhost:3000`) — agar backend kisi aur host/port pe hai to yahan change kar do. Default badalna ho to `src/app/extract.service.ts` me `apiBase` edit karein.

## Kaise kaam karta hai

- `src/app/app.ts` + `app.html` — upload UI (multi-image select / drag-drop, previews, loading, result rendering)
- `src/app/extract.service.ts` — `POST {apiBase}/api/extract` pe `FormData` (`images` field) bhejta hai
- `src/app/product.model.ts` — response ka TypeScript type (aapka schema)

Response JSON do tareeke se dikhata hai: ek formatted product card (title, price, specs, features, in-the-box, SEO, barcode) aur ek raw JSON block (copy button ke saath).

## 3 options

- **Flipkart URL** → `POST /api/flipkart { url }`
- **Amazon URL** → `POST /api/amazon { url }`
- **Image extraction** → `POST /api/extract` (multipart `images`)

Flipkart/Amazon ke liye crawler code backend (`product-extractor/src/crawlers/`) me paste karna hota hai — tab tak un tabs pe ek clear error dikhega. UI har response ko raw JSON me dikhata hai, aur agar response me product fields (title/price/specs) hain to upar ek card bhi banata hai.

## Build

```bash
npm run build      # dist/product-ui
```
