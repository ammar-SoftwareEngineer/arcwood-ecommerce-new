import { getSitemap } from "@/lib/api/seo";

type SitemapEntry = Awaited<ReturnType<typeof getSitemap>>[number];

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function toXml(entries: SitemapEntry[]) {
  const urls = entries
    .map((entry) => {
      const lastmod = entry.last_modified
        ? `<lastmod>${escapeXml(entry.last_modified)}</lastmod>`
        : "";
      const images = (entry.images ?? [])
        .map(
          (image) =>
            `<image:image><image:loc>${escapeXml(image)}</image:loc></image:image>`,
        )
        .join("");
      const alternates = Object.entries(entry.alternates ?? {})
        .map(
          ([lang, href]) =>
            `<xhtml:link rel="alternate" hreflang="${escapeXml(lang)}" href="${escapeXml(href)}" />`,
        )
        .join("");

      return `<url><loc>${escapeXml(entry.url)}</loc>${lastmod}${alternates}${images}</url>`;
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:xhtml="http://www.w3.org/1999/xhtml"
  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls}
</urlset>`;
}

function toHtml(entries: SitemapEntry[]) {
  const rows = entries
    .map(
      (entry, index) => `
      <tr>
        <td>${index + 1}</td>
        <td><a href="${escapeHtml(entry.url)}">${escapeHtml(entry.url)}</a></td>
        <td>${entry.last_modified ? escapeHtml(entry.last_modified) : ""}</td>
      </tr>`,
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="color-scheme" content="light only" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>XML Sitemap</title>
  <style>
    html, body {
      margin: 0;
      background: #ffffff !important;
      color: #171717 !important;
      color-scheme: light only;
    }
    body {
      padding: 2rem;
      font-family: system-ui, -apple-system, Segoe UI, sans-serif;
      line-height: 1.5;
    }
    h1 { margin: 0 0 0.5rem; font-size: 1.75rem; color: #862742; }
    p { margin: 0 0 1.5rem; color: #555; }
    table { width: 100%; border-collapse: collapse; background: #fff; }
    th, td {
      padding: 0.75rem 1rem;
      border: 1px solid #e5e5e5;
      text-align: left;
      vertical-align: top;
      background: #fff;
    }
    th { background: #f5f5f5; font-weight: 600; }
    tr:nth-child(even) td { background: #fafafa; }
    a { color: #862742; word-break: break-all; }
    a:hover { text-decoration: underline; }
  </style>
</head>
<body>
  <h1>XML Sitemap</h1>
  <p>${entries.length} URLs</p>
  <table>
    <thead>
      <tr><th>#</th><th>URL</th><th>Last Modified</th></tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
</body>
</html>`;
}

export async function GET(request: Request) {
  const entries = await getSitemap();
  const accept = request.headers.get("accept") ?? "";
  const wantsHtml = accept.includes("text/html");

  if (wantsHtml) {
    return new Response(toHtml(entries), {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
      },
    });
  }

  return new Response(toXml(entries), {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
