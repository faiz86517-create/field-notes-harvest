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

## GitHub Pages: same submitted repository, independent build

Repository stays **https://github.com/faiz86517-create/field-notes-harvest**. The optional Pages site is **https://faiz86517-create.github.io/field-notes-harvest/**. No repository rename, move, recreation, remote change, or sync reconnection is needed. Normal `bun run build` and the existing Lovable website keep their current deployment configuration.

### Changes for review

- `vite.config.ts` / `src/router.tsx`: only `GITHUB_PAGES=1` enables a static TanStack Start shell and `/field-notes-harvest/` asset/router base. No second router or replacement app was introduced.
- `scripts/prepare-pages.ts` / `package.json`: stage only browser output in `dist/pages`, create `.nojekyll`, fixed-page copies and a `404.html` shell. Home, Analyze, Dashboard and About open directly; any `/result/<id>` mounts the existing local-record page through the fallback shell. GitHub returns HTTP 404 for unknown dynamic paths even though the app renders; records only exist in the browser that saved them.
- `src/lib/crop-ai.server.ts` / `crop-analysis.functions.ts`: existing prompts, model, validation, stream draining and error behavior are shared, not replaced. The Lovable app still calls its CSRF-protected server functions.
- `src/routes/api/public/analyze.ts` and `translate.ts`, `pages-api.ts`: app-specific endpoints check the exact Pages origin, custom request header, JSON body size and schemas. They do not read stored private data or accept arbitrary models/prompts. The AI credential is used only on Lovable's server.
- `remote-ai.ts` and the two existing AI callers: only the Pages build sends photo assessments and saved-report translations to the published Lovable site. Offline checks, cache, saved findings and retry behavior remain intact.
- `field-image.ts`, Home/About image references and root links/favicon: the same field image loads from the existing published site on Pages; navigation and favicon respect the repository subfolder.
- `.github/workflows/pages.yml`: manual `workflow_dispatch` only, deployment defaults to **false**; synced pushes never start it. The workflow captures the complete build log and uploads only static files. Public browser backend configuration is included; no private AI secrets are supplied to Actions.
- Regression tests and architecture/task documentation cover these boundaries. No database, generated backend configuration or localStorage keys changed.

### Review first, then deploy manually

1. Review the changes in this exact repository. Nothing is published or deployed by adding this workflow.
2. In GitHub **Actions → Review and deploy GitHub Pages → Run workflow**, leave **deploy** unchecked. Choose the connected branch without switching Lovable's synced branch. Review the `pages-build-log` artifact and static `github-pages` artifact. A green build job and generated `dist/pages/index.html`, `404.html`, `.nojekyll` and browser assets are required; no successful production build is claimed until that job actually completes.
3. Security review: this is a public, no-login crop assistant. Origin/CORS and the custom header prevent unauthorized browser origins, but are **not authentication**: a non-browser client can forge them. No browser-side secret can fix that. There is no standard backend rate-limiter here; this implementation does not pretend to provide one. Review workspace AI spending limits before publishing these endpoints; stronger abuse protection needs a separate verified challenge/auth design. Other projects under the same GitHub account share its origin.
4. After approving, publish the Lovable changes yourself so the two AI endpoints become available at the existing published address. Its current UI, URLs and ordinary AI calls are preserved. Pages cannot use the new endpoints before this publication.
5. In the existing repository **Settings → Pages**, select **GitHub Actions** as the source. Optional: add a required reviewer to the `github-pages` environment for another approval gate.
6. Run the same workflow again and check **deploy** only when ready. Do not create another repository or disconnect/reconnect Lovable sync.
7. Open the Pages address. Test all five pages and refresh them, including a result ID saved in this browser. Upload a real crop photo, verify real AI findings, switch languages to test translation, and revisit the dashboard after refresh. Disconnect only after loading the app and warming the pages: checklist/history and cached translations work; a cold offline reload is still not guaranteed.
8. Confirm the Lovable site still works independently. Existing Lovable history stays on its original origin; GitHub Pages history is separate browser storage. This does not delete, migrate, or synchronize either site's device records.

### Local verification

Use Node 22 and Bun 1.3.14 with the existing public browser configuration (never an AI key):

```bash
bun install --frozen-lockfile
set -o pipefail
bun run build:pages 2>&1 | tee pages-build.log
```

Success requires exit code 0 and the `GitHub Pages artifact prepared` message. Upload **only `dist/pages`**, never `.output/server`, source configuration, `.env`, or server credentials. This command was executed on 8 Dec 2026 with exit code 0, both inside the Lovable environment and with its environment markers removed (as on GitHub's build machine); the built copy was then opened in a browser under `/field-notes-harvest/` and passed page, refresh, real photo analysis, translation, history and offline-checklist checks against this project's preview server. The live cross-site call to the published address is untested until the Lovable site is published. Deployment does not run automatically.
