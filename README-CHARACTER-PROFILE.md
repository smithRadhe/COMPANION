# Character Profile & Portrait Studio

Each companion has a private profile at `/characters/{id}` containing:

- Editable profile photo, name, custom character ID, about, location and bio data.
- Existing identity, role, personality, appearance, backstory, boundaries and shared notes.
- Fictional dreams, desires and goals used as character motivations in Gemini chat prompts.
- Favourite music title and playable audio URL.
- Media gallery (up to 30 hosted HTTPS URLs), favourite and block/unblock controls.
- Ten editable portrait prompt presets. Portraits are generated on demand and shown in a result page.

## Gemini configuration

- Conversation model: `GEMINI_MODEL=gemini-helium` (the current API model ID; it is not named `gemini-4.0-helium`).
- Portrait model: `GEMINI_IMAGE_MODEL=gemini-3.1-flash-image` (a separate image-capable model; Helium is not an image-generation model).
- API key: `GEMINI_API_KEY`, server-side only.

Image generation is subject to model access, region, quota and billing/account availability. If your key cannot access the selected image model, change `GEMINI_IMAGE_MODEL` to an image model your account exposes.

## Device uploads

The application can upload profile images, music and gallery media through Cloudinary. Configure all three server-only variables:

- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

Uploads are limited to 12 MB and allow common image/audio/video formats. Without these variables, the profile still supports manually supplied HTTPS URLs, but device uploads are disabled. Do not store uploaded binary media on Vercel's ephemeral filesystem.

## Character behavior

Desires/goals are fictional character settings, not proof of consciousness or real feelings. The chat system uses them as narrative motivations while explicitly preserving AI transparency. Blocking a character prevents new chat message requests until unblocked.
