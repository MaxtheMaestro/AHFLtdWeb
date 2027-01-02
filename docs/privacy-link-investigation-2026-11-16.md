# Missing Privacy Policy links — investigation and production fix

Inspected November 16, 2026 (America/Jamaica). Branch: `fix/privacy-transparency-and-form-safety`.

## Root cause

The production domain is serving a **held-release artifact**, so `policyPublished` is false in that deployed build. The footer/contact components contain the correct `PrivacyLink` calls; the shared component deliberately returns no anchor when publication is held. This is not a broken route or CSS-hidden anchor causing the reported missing links.

Public browser evidence:

- The homepage has no anchors with `href="/privacy-policy"`, including its footer and contact notice.
- `/privacy-policy` renders **Page unavailable**, with title **Page unavailable | Agape Hope** and `noindex, nofollow` metadata.
- `/sitemap.xml` contains only the homepage.
- The homepage references `/assets/index-D7Tu6pBo.js`, the held-build asset observed before this change.

The build reads `PRIVACY_RELEASE` and compiles `__PRIVACY_POLICY_RELEASED__` into the application. Only the exact value `1` during a permitted production build enables publication. Missing/`0` keeps it held; unsupported nonempty values fail the build. If factual/date checks fail with `1`, the new build fails rather than silently releasing. The calendar reaching November 16 does not change an existing artifact.

**Verification limit:** public evidence establishes that the currently served artifact is held. It does not reveal the private Vercel setting today. The variable may be unset/`0`, may have been changed after the current build, or a later release deployment may have failed/not been promoted. No authenticated Vercel environment or build logs were inspected.

There was also a separate mobile-navigation gap: the mobile menu had no Privacy Policy entry even for released builds. That entry is now added behind the same release gate.

## Repository changes

- `PrivacyLink` keeps the publication/explicit development-preview rules. It now accepts click handling for menu closure and `aria-current="page"` for the selected mobile page.
- The footer has a prominent **Privacy Policy** link when published: white, semibold, underlined, with a 44px minimum hit target.
- The contact notice retains **Read our full Privacy Policy** when published: red, bold, underlined, with a 44px minimum hit target.
- The mobile menu has a **Privacy Policy** entry using the existing spacing, hover/focus treatment and active-page appearance. It uses the absolute `/privacy-policy` path, including from the policy page itself, rather than a homepage section hash.
- Browser QA caught the unlayered global `a { color: inherit; text-decoration: none; }` rules overriding ordinary Tailwind link-color/underline utilities. Scoped important utilities on these privacy links now preserve their intended emphasis without changing global link styles. This styling issue affected emphasis, not the production absence of anchors.

Approved policy content, effective date **November 16, 2026**, updated date **October 25, 2026**, release opt-in, date/factual checks, sitemap/indexing logic, Tally loading and truthful fallbacks are unchanged. No dependencies were added.

## Exact production steps

These are administrator actions; no deployment or Vercel setting change was performed by this task.

1. Review these changes and ensure the production source includes them. This local checkout contains the new mobile entry; a redeploy of an older commit cannot include that code. Use the normal reviewed source workflow, or the linked CLI checkout route below.
2. Open the existing Vercel project serving **https://ahf-ltd-web.vercel.app/**. In **Settings → Environment Variables**, add/edit **PRIVACY_RELEASE** with value **1**, scoped to **Production**. Use that exact name, without the `VITE_` prefix. Keep `VITE_SITE_URL=https://ahf-ltd-web.vercel.app/` and the existing Tally form configuration. Keep the Production value at `1` for future deployments. Preview variables do not substitute for Production variables.
3. Build/deploy the current reviewed source **afresh** to Production. In **Deployments**, redeploy the reviewed revision to Production using the new environment values. Do not merely promote the old held artifact. Environment-variable changes affect new deployments, not the old deployment. [Vercel environment-variable documentation](https://vercel.com/docs/environment-variables).
4. Wait for a successful deployment and verify that the normal production alias points to it. A failed new build leaves the older held website visible; inspect the new build logs if that happens.
5. In a fresh browser tab, verify the policy route and refresh, footer link, contact notice link, and mobile menu entry. The policy must show all 12 sections/dates, have no unavailable/preview state or `noindex`, and appear in the sitemap. Test Tab/Enter and the mobile active-page indicator. If the deployment-specific URL works but the main domain does not, check which deployment has the production domain assigned.

Local verification commands (already run here in both modes):

```sh
cd /Users/jmaxr/AHFwebsite
npm run lint
PRIVACY_RELEASE=0 npm test
PRIVACY_RELEASE=1 npm test
npm run preview -- --host 127.0.0.1
```

The last build above is release-enabled; inspect `http://127.0.0.1:4173/` locally. A local build/preview does not publish the website. `npm run dev` deliberately uses development preview behavior, not production publication.

CLI alternative for deploying this reviewed checkout, only when the administrator chooses to release it:

```sh
cd /Users/jmaxr/AHFwebsite
npx vercel login
npx vercel link
npx vercel deploy --prod --build-env PRIVACY_RELEASE=1
```

Skip login/link if already configured. Link to the existing production project/team, not a new project. The deployment command explicitly supplies the build flag; the persistent Production setting in step 2 prevents later ordinary builds from holding the policy again. [Vercel deploy options](https://vercel.com/docs/cli/deploy).

The new mobile/menu styles require the updated source. Enabling release on the previous source would reveal its already-existing footer/contact links but would not add the new mobile entry.

This repository controls the notice above the iframe. Any policy reference inside the hosted Tally form remains a separate dashboard edit; see the existing release guide for its manual corrections.

## Validation

- **Passed:** ESLint, TypeScript project validation and production builds.
- **Passed:** 17 regression tests with `PRIVACY_RELEASE=0`; 17 with `PRIVACY_RELEASE=1`. A final release-mode lint/build/test run also passed after the scoped color/underline correction.
- Automated coverage includes held/published shared links, actual footer/form link output, explicit labels/current-page semantics, approved content/dates, early-date/factual safeguards, sitemap/indexing state, Tally gating and truthful errors/fallbacks.
- **Passed in browser, local release build:** footer and contact anchors exist, are underlined, have computed white/red colors respectively, and are 44px high. Tab from the footer Contact link focuses Privacy Policy with a visible focus state; Enter navigates to the policy. Contact-link Enter navigation also works.
- **Passed in browser, 375px mobile:** menu entry visible, keyboard Enter navigation to `/privacy-policy`, menu closed after navigation, current-page indicator on reopening, 48px mobile link height, no horizontal overflow, and policy refresh with 12 sections and unchanged dates. A screenshot is saved in `docs/privacy-mobile-link-preview.jpg`.
- **Not performed:** authenticated Vercel-variable/build-log inspection, production deployment or verification of these changes on the production domain, full screen-reader/high-zoom audit, or external Tally configuration changes. No form submissions were made.

The source policy and release configuration were not edited. No commit, push, merge or deployment was performed.

## Files changed

- `src/components/layout/privacy-link.tsx`
- `src/components/layout/header.tsx`
- `src/components/layout/footer.tsx`
- `src/components/domain/contact-form.tsx`
- `tests/privacy-safety.test.mjs`
- `README.md`
- `docs/privacy-release-2026-11-16.md`
- `docs/privacy-link-investigation-2026-11-16.md`
- `docs/privacy-mobile-link-preview.jpg`
