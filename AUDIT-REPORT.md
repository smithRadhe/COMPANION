# Integrated Phase 6–8 + Character Profile Static Audit

## Scope

This build starts from the saved `companion-app-phase6-7-8-vercel-audited.zip`, merges the saved Character Profile & Portrait Studio add-on, and updates Gemini configuration and deployment automation.

## Integrated changes

- Extended the Prisma `Character` model with About, custom character code, favourite music, hosted media URLs, location, bio data, fictional desires/goals, favourite state and block state.
- Added an authenticated full character profile page with edit, favourite, block/unblock, music playback, media gallery and ten editable portrait prompts.
- Added authenticated Cloudinary upload endpoint for profile images, music and gallery media. File type and 12 MB size limits are enforced; files are not stored on Vercel's temporary filesystem.
- Passed profile context and fictional desires into the character's Gemini chat instructions.
- Blocked message generation for characters marked blocked.
- Set default conversation model to `gemini-helium` and portrait model to `gemini-3.1-flash-image`; both remain environment-configurable.
- Added Vercel configuration, GitHub Actions CI, Dependabot configuration and deployment documentation.
- Updated character list cards to open the complete profile.

## Static checks completed in this packaging environment

- 32 TypeScript/TSX files transpiled with the globally available TypeScript compiler API; zero syntax diagnostics.
- `package.json` and `vercel.json` parsed as valid JSON.
- Source changes and profile route wiring were inspected; the uploaded ZIP archive integrity is checked during packaging.

## Checks not completed — do not treat as passed

- `npm install` could not complete because this environment could not resolve `registry.npmjs.org` (network `EAI_AGAIN`).
- Therefore a dependency-aware `tsc --noEmit`, ESLint run, Prisma CLI validation/client generation, and `next build` were not completed. A global `tsc --noEmit` attempt reported missing framework/dependency packages because `node_modules` was unavailable; it is not a successful typecheck.
- No live PostgreSQL migration, Google OAuth login, Gemini Helium chat, image generation, Cloudinary upload, or Vercel deployment was possible without network access and the owner's credentials.

## Deployment prerequisites and limitations

- Back up the database, then run `npx prisma generate` and `npx prisma db push` using the intended production `DATABASE_URL` and `DIRECT_URL`.
- Configure `AUTH_SECRET`, `AUTH_URL`, Google OAuth credentials and `GEMINI_API_KEY` in Vercel.
- Configure Cloudinary credentials for device uploads. Without them, paste HTTPS-hosted URLs manually.
- The default portrait model is separate from Helium because Helium is a text/multimodal understanding model, not the selected image-generation model. The user's key must have access to the configured image model.
- Existing platform limitations remain: this is a responsive web application, not a compiled native mobile app. Production WebSocket transport, end-to-end encryption, voice/video calling and native push notifications are not implemented. Phase 8 embeddings remain JSON-stored rather than pgvector.
- Character desires are fictional profile instructions; they do not create consciousness or real independent feelings.

**Status: integrated source package with static syntax checks. Not certified production-ready until the dependency-aware build and live service checks above pass.**
