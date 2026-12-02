# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Home "Parceiros e Clientes." section: grid of partner logos (2/3/4/6 columns), grayscale and slightly faded, reaching full opacity (still grayscale) on hover/focus, each logo links to the partner's site, WhatsApp or Instagram in a new tab. Data from `GET /partners/active` with ISR (1h) and the `partners` cache tag.
- Admin CRUD at `/admin/dashboard/parceiros` (name, link, logo upload PNG/JPEG/WebP up to 2 MB, display order, active flag).
- `POST /api/revalidate` route handler (secret header, tag allowlist) for on-demand revalidation called by the API.
- Created `ScrambleText` atom component for matrix-style text transitions.
- Integrated `ScrambleText` into the Hero section for a professional "decoding" effect.
- Added support for multiple phrases (slides) in the Hero section.
- Implemented a 5-second interval timer for alternating Hero phrases.
- Added staggered animation delays for prefix, highlight, and suffix reveal.
- Created project documentation structure (README, CHANGELOG, docs/).

### Changed

- Updated `heroContent` constant to use a `slides` array instead of flat properties.
- Refactored `HeroSection` to handle state-based slide transitions using scramble effects.

### Fixed

- CSP `img-src` now allows `blob:` so admin file inputs can preview the selected image (partner logo).
- Fixed a bug in `ScrambleText` where the last character could remain scrambled due to floating point rounding errors.
