# Lazo website theme rollout

Requested 10 December 2026. Reference: https://getartcraft.com/apps/photocraft

## Direction

Use the PhotoCraft page's restrained editorial structure across the Lazo website family: warm grey canvas, near-black reading text, thin rules, compact navigation, numbered section strips, large centered product headlines and framed product imagery.

The requested roughly 10% variation is a design direction, rather than a measurable similarity score. Keep Lazo's authentic marks, emerald action colour, self-hosted Commissioner typography and existing product artwork. Avoid importing ArtCraft logos, screenshots, prose, analytics or application code.

The shared implementation is owned by src/family-theme.css and exported by npm run build:family. Product pages must load that export after their local layout stylesheet. The same stylesheet includes system dark-mode tokens and reduced-motion support. Native app interfaces and the isolated Pencil browser demo keep their release styling.

## Scope

| Source | Pages | Draft |
| --- | --- | --- |
| saurabhmisal/lazo-tools | Home, terms, product support routes and website dialogs | Shared theme, numbered strips and stylesheet order |
| saurabhmisal/pencil-site | Product landing, screenshot tabs, feature and download sections | Matching shared theme, numbered strips and stylesheet order |
| saurabhmisal/lazo-access | Signup, login, verification, downloads and legal templates | Matching shared theme, cache revision |
| saurabhmisal/power-chords | Landing, workflow library and generated capability pages | Export integration pending reviewed preview and publication approval |
| Retired Everyday and historical Pencil sites | Redirects and historical code | Existing redirects remain |

## Validation and release status

Draft only. The local execution environment disconnected during source capture. No valid desktop or mobile screenshots were captured. Browser comparison, responsive verification and visual acceptance remain blocked. No production deployment or merge is included.

Reference evidence: live page content plus the exported PhotoCraft HTML and CSS in craft-table/getartcraft-website. The export establishes palette, typography scale, square controls, thin borders and centered hero structure. It is a source reference, not a verified screenshot of the current live page.

Review 320, 390, 768, 1280 and 1920px in both system colour schemes. Check navigation, focus visibility, screenshot tabs, dialogs, forms, validation errors, legal reading width, contrast and reduced motion. Confirm actual build CSS order, especially after Vite extraction. Run each repository's existing tests and production build before publication.

The Power Chords repository requires a concrete preview and approval of the exact publication proposal before any branch push or public review artifact. Its repository has not been changed by this draft. Once the family preview is reviewed, export brand-theme.css into landing/brand-theme.css, rebuild all generated pages and run the full existing suite. Do not edit generated site files by hand.

After validation, deploy each active website through its existing Firebase setup. Do not re-enable retired GitHub Pages or Render deployments, or change hosting access or billing as part of this theme update.
