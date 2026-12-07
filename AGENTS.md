<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

# Router: App Router only

This project uses the **App Router** (`src/app`), **not** the Pages Router (`pages/`).

- Docs: `node_modules/next/dist/docs/01-app/`
- Do not add `getServerSideProps`, `getStaticProps`, `next/router`, or a `pages/` app tree.
- Navigation/i18n: `@/i18n/navigation` (`Link`, `useRouter`, `usePathname`, `redirect`).
<!-- END:nextjs-agent-rules -->
