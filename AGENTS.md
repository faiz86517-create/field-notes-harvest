   ..<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project architecture
- Keep crop records and the last checklist in browser localStorage; secure AI inference uses Lovable Cloud without changing offline device history.
- Call browser storage only in effects or event handlers so server rendering remains safe.
- Keep the AI request adapter separate from checklist guidance; only real model responses may populate a diagnosis or confidence.
- Place each content page in its own TanStack route and keep shared navigation in the root shell.
- Validate image requests and structured model output in a public, CSRF-protected server function; no login is required and no stored private data is read.
- Consume gateway text streams to completion without automatic inference replay; preserve inputs on failure and retry only on user action.
- Do not request numerical confidence from the vision model because it does not supply calibrated crop-disease probabilities.
- Keep language dictionaries local and locale state in a root-shell provider; hydrate the device preference in an effect to avoid SSR mismatches and allow offline switching.
- Store canonical crop/symptom IDs independently of translated labels; this preserves existing history and checklist matching across languages.
- Pass a validated locale into vision requests; translate saved findings separately and cache translations alongside the untouched original to prevent re-diagnosis when changing languages.
- Keep GitHub Pages configuration behind GITHUB_PAGES=1 with the same TanStack router and a static shell; this leaves Lovable's default server deployment unchanged.
- Share AI inference in a server-only helper between same-origin server functions and schema-validated, origin-restricted public app endpoints; this keeps private credentials off GitHub Pages without duplicating model behavior.
- Make the Pages workflow manual with deployment opt-in and upload only client output; synced commits must not deploy or expose server bundles.
