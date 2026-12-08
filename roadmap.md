# Real AI crop analysis upgrade
- [x] Connect secure vision analysis and validate model output.
- [x] Preserve offline checklist and records; add loading and retry states.
- [x] Display diagnosis, image observations, uncertainty, and next steps.
- [x] Test a real crop photo, errors, offline flow, and saved history.
- [x] Explain configuration and how to test.

# Final production-readiness check
- [ ] Verify an actual production-mode build (blocked: this environment allows automatic builds only; no production-build verification tool is available).
- [x] Verify imported dependencies and regression tests.
- [x] Recheck real image analysis, offline checklist, saved history, and mobile layout.

# Multilingual farmer experience
- [x] Add persistent Hindi-default language selection and local translations.
- [x] Translate all pages, checklist guidance, states, and saved-history labels.
- [x] Pass language into secure AI analysis and preserve original saved results.
- [x] Verify all languages, refresh persistence, real AI, offline history, and mobile layout.

# Existing-repository GitHub Pages compatibility
- [x] Inspect all routes, static build support, assets, and server calls.
- [x] Add isolated Pages build mode, repository base path, and deep-link shell.
- [x] Share AI analysis and translation through validated app-specific endpoints.
- [x] Add manual-only Actions workflow and review/setup documentation.
- [x] Verify regression tests, endpoint behavior, and preserved device workflows.
- [x] Execute the Pages build (exit 0, also without the Lovable build environment) and test the built copy in a browser with real AI.
- [ ] Publish the Lovable site and run the Pages workflow with deploy checked (waits on the user's review and approval).
