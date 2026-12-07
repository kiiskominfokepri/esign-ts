# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.1] - 2026-12-07

### Fixed
- Tag-mode payloads now require `width`/`height`; `SignatureProperties.toArray()` throws `InvalidArgumentError` when `tag_koordinat` is present without `withSize()`
- V1 `VisibleSignOptions` tag mode now has `withSize()` and sends `width`/`height` without `page`/`xAxis`/`yAxis`
- `registerUser()` now uses the documented `POST /api/v2/user/registration` path
- README/DOCS now state that tag mode requires `withSize()` and document V1 tag signing

## [1.1.0] - 2026-12-07

### Added
- `SignatureProperties.withSize(width, height)` for visible tag mode (positive finite pixels; `0`, negatives, `NaN`, and non-numbers throw `InvalidArgumentError`)
- Visible tag payload invariant: `tag_koordinat` output never contains `page`, `originX`, or `originY`; combining tag and coordinate builders now throws `InvalidArgumentError`
- `ApiError.isTimeout` / `getIsTimeout()` marks aborts caused by the request timeout, with the original abort error kept in `cause`
- `visibleWithTag().withSize()` examples and generated JSON payloads in `README.md` and `DOCS.md`
- Published to the public npm registry as `@kiiskominfokepri/esign` (`publishConfig.access: "public"`)
- `repository`, `homepage`, and `bugs` metadata in `package.json`
- GitHub Actions publish workflow (`.github/workflows/publish.yml`) triggered by `v*` tags, with tag/version consistency check

### Changed
- Installation documentation now recommends the npm registry; GitHub dependency documented as a non-registry alternative
- Release process documented for both automated (tag push) and manual publishing
- `BSRE_API_DOCUMENTATION.md` marked as legacy and superseded; it describes non-v2.2.1 auth (`client_id`), endpoints (`/api/v2/sign`), and percent coordinates

### Removed
- `connectTimeoutMs` from `EsignClientOptions`, `FactoryOptions`, and `CreateEsignClientOptions`; it was never read by any HTTP client. Use `timeoutMs` for the request deadline.

## [1.0.0] - 2024-07-26

### Added
- Initial TypeScript/Node.js implementation of BSrE eSign API v1 & v2
- Full V1 support: signInvisible, signVisible, sign, downloadDocument, downloadDocumentBinary, signVerification, checkUserStatus
- Full V2 support: sign, signInvisible, signVisible, signInvisibleMultiple, requestSignTotp, checkUserStatus, registerUser, seal (activation, revoke, TOTP, sealPdf), signVerification
- Factory pattern (EsignFactory) and options-based client creation (createEsignClient)
- DTO builders: VisibleSignOptions, SignatureProperties
- Comprehensive error hierarchy: EsignError, ApiError, FileNotFoundError, InvalidArgumentError
- Response property access: ok, status, errors, data, rawBodyText
- 16 unit tests with mocked HTTP client
- Examples for all endpoints
- Dual ESM + CJS output with TypeScript declarations
- MIT License

### Deprecated
- Legacy response getters: `isSuccess()`, `getErrors()`, `getStatus()`, `getData()`, `getRawBodyText()` — prefer property access (`ok`, `errors`, `status`, `data`, `rawBodyText`)