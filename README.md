# @kiiskominfokepri/esign

[![CI](https://github.com/kiiskominfokepri/esign-ts/actions/workflows/ci.yml/badge.svg)](https://github.com/kiiskominfokepri/esign-ts/actions/workflows/ci.yml)

TypeScript/Node.js client library for **BSrE (Balai Sertifikasi Elektronik / BSSN) Esign Client Service API** v1 and v2.

Based on *Petunjuk Teknis Penggunaan API Esign Client Service v2.2.1*.

## Requirements

- Node.js 18+
- ESM or CJS consumers supported

## Installation

Library ini dipublikasikan di npm registry publik.

```bash
npm install @kiiskominfokepri/esign
```

Atau di `package.json`:

```json
{
  "dependencies": {
    "@kiiskominfokepri/esign": "^1.0.0"
  }
}
```

### Mengunci ke versi/tag tertentu

```bash
npm install @kiiskominfokepri/esign@1.0.0
```

```json
{
  "dependencies": {
    "@kiiskominfokepri/esign": "1.0.0"
  }
}
```

### Alternatif (tanpa registry)

Cocok untuk development library atau registry privat.

#### GitHub dependency (langsung dari repo)

```bash
npm install github:kiiskominfokepri/esign-ts
```

Metode ini membutuhkan `git` binary dan akses jaringan ke GitHub saat install, serta menjalankan `prepare` script untuk build `dist/` di sisi konsumen.

```json
{
  "dependencies": {
    "@kiiskominfokepri/esign": "github:kiiskominfokepri/esign-ts#v1.0.0"
  }
}
```

#### Local path (satu mesin)

```json
{
  "dependencies": {
    "@kiiskominfokepri/esign": "file:../esign-ts"
  }
}
```

Jalankan `npm install` seperti biasa — npm akan symlink folder tersebut.

#### npm link (symlink global)

```bash
# Di folder library
cd /path/to/esign-ts
npm link

# Di folder project kamu
cd /path/to/project-kamu
npm link @kiiskominfokepri/esign
```

Perubahan di folder library langsung terlihat di project tanpa instal ulang.

### Ringkasan

| Metode | Cocok untuk | Update |
|--------|-------------|--------|
| npm registry (publik) | Semua project, Docker/CI (tanpa `git`) | `npm update` / bump version |
| GitHub dependency | Fork/versi belum dirilis | `npm update` |
| Local path | Development satu mesin | Instant (symlink) |
| npm link | Development aktif, sering ubah library | Instant (symlink) |

### Docker / CI

Karena dependency diambil dari npm registry (bukan `git+ssh`/`github:`), build image tidak butuh `git` binary maupun akses jaringan ke GitHub — cukup akses ke npm registry. Layer `npm ci` juga bisa mengandalkan cache npm standard dan `npm ci --prefer-offline` menjadi efektif:

```dockerfile
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --prefer-offline --no-audit --fund=false
```

## Authentication

Both V1 and V2 use **HTTP Basic Auth** (`username` / `password`).

Signer identity uses **NIK** and/or **email**, plus **passphrase** or **TOTP** (V2).

## Quick start

### Options-object (preferred)

```ts
import { createEsignClient, EsignClientV1, EsignClientV2 } from '@kiiskominfokepri/esign';

const v1 = createEsignClient({
  version: 'v1',
  baseUrl,
  username,
  password,
  nik: '3200xxxxxxxxxxxx',
});

const v2 = createEsignClient({
  version: 'v2',
  baseUrl,
  username,
  password,
  nik: '3200xxxxxxxxxxxx',
  email: 'user@example.go.id',
});

// or construct directly
const client = new EsignClientV2({
  baseUrl,
  username,
  password,
  nik: '3200xxxxxxxxxxxx',
  email: 'user@example.go.id',
});

// property access
client.nik = '3200yyyyyyyyyyyy';
client.email = 'other@example.go.id';
```

### Factory (still supported)

```ts
import { EsignFactory } from '@kiiskominfokepri/esign';

const v1 = EsignFactory.v1(baseUrl, username, password, { nik: '3200...' });
const v2 = EsignFactory.v2(baseUrl, username, password, {
  nik: '3200...',
  email: 'user@example.go.id',
});
```

### V1 — invisible sign

```ts
import { createEsignClient } from '@kiiskominfokepri/esign';

const esign = createEsignClient({
  version: 'v1',
  baseUrl,
  username,
  password,
  nik: '3200xxxxxxxxxxxx',
});

const response = await esign.signInvisible(passphrase, '/path/to/document.pdf');

if (response.ok) {
  response.saveToFile('/path/to/signed.pdf');
  const idDokumen = response.getDocumentId();
} else {
  console.error(response.errors);
}
```

### V1 — visible sign

```ts
import { createEsignClient, VisibleSignOptions } from '@kiiskominfokepri/esign';

const esign = createEsignClient({
  version: 'v1',
  baseUrl,
  username,
  password,
  nik,
});

const options = VisibleSignOptions.withImage('/path/ttd.png', 1, 100, 100, 150, 50)
  .withReason('Persetujuan')
  .withLocation('Tanjungpinang');

const response = await esign.signVisible(passphrase, '/path/doc.pdf', options);
```

### V1 — visible sign with tag coordinates

```ts
const options = VisibleSignOptions.withTag('TTE-P1-431')
  .withSize(200, 100)
  .withReason('Persetujuan')
  .withLocation('Tanjungpinang');

await esign.signVisible(passphrase, '/path/doc.pdf', options);
```

Mode tag tidak mengirim `page`/`xAxis`/`yAxis`; `withSize()` wajib karena `width`/`height`
(piksel) diperlukan untuk semua visualisasi visible.

### V2 — invisible / bulk / visible

```ts
import { createEsignClient, SignatureProperties } from '@kiiskominfokepri/esign';

const esign = createEsignClient({
  version: 'v2',
  baseUrl,
  username,
  password,
  nik,
  email,
});

const response = await esign.signInvisible(passphrase, '/path/doc.pdf');
response.saveToFile('/path/signed.pdf');

const bulk = await esign.signInvisibleMultiple(passphrase, {
  '/path/a.pdf': '/path/out-a.pdf',
  '/path/b.pdf': '/path/out-b.pdf',
});
bulk.saveAll();

const props = SignatureProperties.visible('/path/ttd.png', 1, 100, 100, 150, 50);
await esign.signVisible(passphrase, '/path/doc.pdf', props);

await esign.sign(
  ['/path/a.pdf', '/path/b.pdf'],
  [SignatureProperties.invisible()],
  passphrase,
  totp, // optional instead of passphrase
);
```

### V2 — visible sign with tag coordinates (multi-signer)

Untuk PDF multi-penandatangan, aplikasi menyisipkan marker teks (mis. `TTE-P1-431`) ke PDF.
Library cukup mengirim `tag_koordinat` dan ukuran kotak dalam **piksel**; mode tag **tidak pernah**
mengirim `page`, `originX`, atau `originY`.

```ts
import { SignatureProperties } from '@kiiskominfokepri/esign';

const props = SignatureProperties.visibleWithTag('TTE-P1-431')
  .withSize(200, 100)
  .withReason('Menyetujui Perjanjian Kinerja')
  .withLocation('Tanjungpinang');

await esign.signVisible(passphrase, '/path/doc.pdf', props);
```

Payload yang dihasilkan untuk `signatureProperties[0]`:

```json
{
  "tampilan": "VISIBLE",
  "tag_koordinat": "TTE-P1-431",
  "width": 200,
  "height": 100,
  "location": "Tanjungpinang",
  "reason": "Menyetujui Perjanjian Kinerja"
}
```

`imageBase64` opsional: `visibleWithTag(tag, '/path/ttd.png')` mengonversi file ke base64,
sedangkan `visibleWithTag(tag, base64, false)` mengirim base64 apa adanya. `withSize()` **wajib**
untuk mode tag (juknis mewajibkan `width`/`height` untuk semua visualisasi visible); nilainya
harus positif finite—`0`, angka negatif, `NaN`, dan non-number ditolak dengan
`InvalidArgumentError`. Memanggil `withTagKoordinat()` pada properties mode koordinat juga
melempar `InvalidArgumentError`—gunakan `visibleWithTag()`.

### V2 — TOTP, user status, seal

```ts
await esign.requestSignTotp(null, null, 1);

const status = await esign.checkUserStatus();
if (status.canSign()) {
  // status.userStatus === 'ISSUE'
}

await esign.registerUser('Nama Lengkap', 'user@example.go.id');

await esign.requestSealActivation(idSubscriber);
await esign.requestSealTotp(idSubscriber, 1, activationTotp);
await esign.sealPdf(idSubscriber, sealTotp, ['/path/doc.pdf'], [
  SignatureProperties.invisible(),
]);
await esign.revokeSealActivation(idSubscriber, totp);
```

### V2 — verify

```ts
const verify = await esign.signVerification('/path/signed.pdf', pdfPassword);
console.log(verify.getSummary());
console.log(verify.getDocumentName());
```

## API coverage

| Area | Endpoint | Client method |
|------|----------|---------------|
| V1 sign | `POST /api/sign/pdf` | `signInvisible`, `signVisible`, `sign` |
| V1 download | `GET /api/sign/download/{id}` | `downloadDocument`, `downloadDocumentBinary` |
| V1 verify | `POST /api/sign/verify` | `signVerification` |
| V1 user status | `GET /api/user/status/{nik}` | `checkUserStatus` |
| V2 sign | `POST /api/v2/sign/pdf` | `sign`, `signInvisible`, `signVisible`, `signInvisibleMultiple` |
| V2 TOTP | `POST /api/v2/sign/get/totp` | `requestSignTotp` |
| V2 verify | `POST /api/v2/verify/pdf` | `signVerification` |
| V2 user status | `POST /api/v2/user/check/status` | `checkUserStatus` |
| V2 register | `POST /api/v2/user/registration` | `registerUser` |
| V2 seal | `/api/v2/seal/*` | `requestSealActivation`, `revokeSealActivation`, `requestSealTotp`, `sealPdf` |

## Error handling

- HTTP API errors are returned as response objects (`response.ok === false`).
- Transport failures throw `ApiError`.
- `ApiError.isTimeout === true` menandai request yang melewati `timeoutMs`; `cause` berisi error abort asli. Verifikasi dulu sebelum retry karena TOTP bisa sudah terpakai.
- Missing files throw `FileNotFoundError`.
- Invalid arguments throw `InvalidArgumentError`.

```ts
if (!response.ok) {
  response.status;
  response.errors;
  response.rawBodyText;
}
```

Legacy getters (`isSuccess()`, `getErrors()`, `getStatus()`, …) remain available but prefer property access.

## Logging / Audit Trail untuk Proses TTE

Berdasarkan persyaratan penggunaan **TTE dari BSR-E**, aplikasi yang menggunakan proses tanda tangan elektronik **wajib mencatat log** setiap proses TTE, termasuk payload respon dari proses sign dokumen.

Library ini sudah menyediakan akses ke **raw payload** untuk kebutuhan tersebut.

### Method yang Tersedia

Semua response object (`SignResponse`, `VerifyResponse`, `JsonResponse`) mewarisi method berikut dari `BaseResponse`:

| Method | Return Type | Deskripsi |
|--------|-------------|-----------|
| `getRawBody()` | `string` | Isi body HTTP response mentah |
| `getResponse()` | `ResponseInterface` | Objek PSR-7 response lengkap |
| `getData()` | `mixed` | Data response yang sudah didecode (array/null) |

### Contoh Penggunaan

```ts
import { Esign, EsignFactory } from '@kiiskominfokepri/esign';

// ... setup client

const response = await esign.signInvisible(passphrase, filePath);

// Cara 1 — via method library
const rawPayload = response.getRawBody();

// Cara 2 — langsung dari PSR-7 ResponseInterface
const rawResponse = response.getResponse();
const rawBody = await rawResponse.text();

// Cara 3 — data yang sudah didecode (untuk response JSON seperti V2)
const data = response.getData();
```

### Catatan Penting

- Method **logging** (penyimpanan raw payload) tidak disediakan oleh library. Developer bebas memilih cara logging sesuai kebutuhan aplikasi.
- Pastikan `getRawBody()` atau `getResponse()` dipanggil **sebelum** objek response dihapus/destroy, karena body PSR-7 bersifat stream (drain-once).
- Untuk versi V2, response JSON biasanya berisi field `file` (base64 encoded) dan `signatureInformations`.

## Custom HTTP client (tests)

```ts
import { EsignClientV2, type HttpClient } from '@kiiskominfokepri/esign';

const mock: HttpClient = {
  async request(method, url, options) {
    return {
      status: 200,
      headers: { 'content-type': 'application/json' },
      body: Buffer.from(JSON.stringify({ status: 'ISSUE' })),
      bodyText() {
        return this.body.toString('utf8');
      },
    };
  },
};

const esign = new EsignClientV2({
  baseUrl,
  username,
  password,
  httpClient: mock,
  nik,
});
```

## Testing

```bash
npm install
npm test
npm run build
```

## License

Proprietary — KIIS Kominfo Kepri.
