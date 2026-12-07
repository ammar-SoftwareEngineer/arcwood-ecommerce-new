# Arcwood storefront

Next.js storefront for Arcwood in Arabic and English. Catalog, account, and checkout data come from the Arcwood API.

## Run locally

1. Run `npm ci`.
2. Set `NEXT_PUBLIC_BACKEND_BASE_URL` to the backend's storefront API base, including the version path, in `.env`.
3. Set a private `AUTH_SECRET` in `.env.local` for NextAuth sessions.
4. Run `npm run dev`.

## Where changes go

| Directory | Responsibility |
| --- | --- |
| `src/app/[locale]` | Localized routes, page metadata, and page-level data loading |
| `src/components` | Page sections, forms, and reusable UI |
| `src/lib/api` | Backend requests and conversion from API responses to UI data |
| `src/actions` | Server-side operations called by forms and buttons |
| `src/lib/validation` | Input schemas shared by forms and actions |
| `src/store` | Shared client state for the cart and wishlist |
| `messages/ar` and `messages/en` | UI translations |

For an API-backed change, start at the route or component using the feature. Public reads use `apiRequest`. Cart and wishlist requests use `customerRequest`, which supplies the authenticated customer's token or the guest cookie. Keep backend credentials and session secrets on the server.

## Check changes

Run `npm run lint`, `npx tsc --noEmit`, and `npm run build`. The production build needs access to the configured backend and to the fonts used by the app. For checkout and account changes, also verify the guest flow and a signed-in test account in both languages.
