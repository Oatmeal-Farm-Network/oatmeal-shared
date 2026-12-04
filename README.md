# oatmeal-shared

Procedures shared by the Oatmeal websites: Oatmeal Farm Network, Oatmeal Farmers Market,
TheOatmealGroup, Oatmeal Events, Oatmeal ERP and OatSense. Each one used to be copied by hand
into every site and kept in step by hand. Now there is one copy here, and the sites install it.

It holds frontend code only, the same code the sites already send to every visitor's browser.
Never put keys, tokens or anything else secret here: **this repository is public.**

## Using it in a site

```sh
npm install https://codeload.github.com/Oatmeal-Farm-Network/oatmeal-shared/tar.gz/refs/tags/v1.0.0
```

Use the tarball address, not `github:...`: the sites' Docker builds have no git or SSH, and the
lockfile pins the download by checksum.

```js
// vite.config.js: serve it as source, so Vite fills in import.meta.env.VITE_* and compiles the JSX
optimizeDeps: { exclude: ['oatmeal-shared'] },
```

A site keeps its own file at the old address as a one-line re-export, so none of the pages that
import it change:

```js
// src/sizedImage.js
export * from 'oatmeal-shared/sizedImage';
```

## What is here

| Module | What it does | Site setting |
|---|---|---|
| `AccountContext` | `AccountProvider` / `useAccount()`: the signed-in member's businesses and the chosen one | |
| `LanguageContext` | `LanguageProvider` / `useLanguage()`, `LANGUAGES` | The site's file imports its own `./i18n.js` first |
| `authFetch` | Adds the signed-in user's token to every request to our own APIs; `authHeadersFor(url)` | `signOutWhenApiChanges('ofm_api')` (Oatmeal Farmers Market) |
| `authHeaders` | `authHeaders()`: the bearer header, empty when signed out | |
| `emailFromLink` | The email address carried by an account link | |
| `imageAlt` | Alt text for pictures | |
| `moneyFormat` | `dollarAmount(n)`: "49", "119.20" | |
| `packageDisplay` | How plans are shown: price order, descriptions, listing allowances, money | |
| `pricingData` | Plan catalog for /pricing and sign-up | `makeLoadCatalog('ofn' \| 'ofm')` |
| `resetPasswordPath` | Where "Reset your password" goes | |
| `safeNext` | A safe `?next=` address after sign-in | |
| `session` | `readSession()` (who is signed in) and `signOut()`, for the smaller sites' own headers and menus | |
| `SiteSwitcher` | The Oatmeal sites band and the /install page | `setThisSite('ofm')` |
| `sizedImage` | Business logos at the size they are shown | |
| `useIsLoggedIn` | Hook: is someone signed in | |

## Changing it

1. Change the file here and run `npm test`.
2. Tag a new version (`git tag v1.0.1 && git push --tags`).
3. Move each site to the new tag (run the npm install above with the new version). A site keeps the version it pins until it is moved,
   so one site can't be broken by another site's change.
