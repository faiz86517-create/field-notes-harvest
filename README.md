# Welcome to your Lovable project

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS

## KisanMitra AI photo analysis

Lovable Cloud and Lovable AI are enabled. The public, CSRF-protected crop analysis server function uses the vision-capable `openai/gpt-6-astra` model through `@lovable.dev/ai-gateway`. Lovable manages its credential; never add it to frontend code or a `VITE_` variable. Ensure the workspace has AI credits and publish to deploy the server function.

The model receives the compressed photo, crop, and selected symptoms. Structured output is validated before saving. No calibrated crop-disease probabilities are supplied by this model, so numerical confidence is deliberately absent. Unclear photos, uncertain findings, and unrelated images are explicit outcomes, not failed or fabricated diagnoses.

### Manual testing

1. Open **Analyze Crop**, choose the actual crop, and upload a clear real crop photo. Select symptoms and press **Analyze Crop**.
2. Wait for the loading state to finish. Review the possible issue, image observations, identified symptoms, limitations, preventive guidance, and next steps.
3. Open **Dashboard** and revisit the saved result; reload to verify persistence.
4. Try a blurry photo: the result should explain the limitation rather than force a disease name.
5. Disconnect after the app has loaded: the symptom checklist and local records still work, but no AI call runs. Reopening the whole app offline is not guaranteed; there is no service worker.
6. For connection failures, the photo and symptoms remain. Retry is explicit, never an automatic replay. **Save checklist without AI** does not create an AI diagnosis.

Regression checks: `bunx vitest run src/test/crop-rules.test.ts src/test/app-routing.test.tsx --maxWorkers=2`.

## Farmer languages

- Hindi is the first-visit default. Use the navigation language selector for **हिंदी**, **English**, or **मैथिली**. The preference is saved under `kisanmitra.language`; switching never changes canonical crop IDs, selected symptoms, photos, notes, or existing diagnoses.
- Interface translations and Devanagari fonts ship locally. Languages can be switched offline after the app loads; the existing no-service-worker limitation still applies to reopening the entire app offline.
- Vision requests include a validated language. The existing secure AI connection returns farmer-friendly guidance in that language; no additional credential or setup is needed.
- Saved diagnoses retain their original text and language (older results are treated as English). Opening a result in a different language translates the existing findings online, not the photo. Successful translations are cached alongside the original for later offline access. If no cached translation is available offline, the app clearly labels the original report rather than inventing a translation. Translation failures offer an explicit retry.
- Farmer-written field notes remain exactly as entered. They are not silently rewritten or sent for translation.

### Language testing

1. Start with fresh browser storage and verify Hindi. Switch to English and Maithili and reload each time to check persistence.
2. In each language, choose the actual crop, upload a real crop photo, select symptoms and start analysis. Verify the returned observations, limitations and guidance are in the selected language, then open the result from the dashboard after a refresh.
3. Switch the saved result to another language while online; verify a translation appears without replacing the original diagnosis. Return to both cached languages offline.
4. Disconnect after the app loads, switch languages, complete the Hindi symptom checklist and read the saved result through the dashboard.
5. Check the Hindi home, checklist and result pages on narrow mobile screens.

Regression checks: `bunx vitest run src/test/crop-rules.test.ts src/test/app-routing.test.tsx src/test/language-rules.test.ts --maxWorkers=2`.
