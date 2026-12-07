<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:output method="html" encoding="UTF-8" indent="yes"/>
  <xsl:template match="/">
    <html>
      <head>
        <meta charset="UTF-8"/>
        <meta name="color-scheme" content="light only"/>
        <title>XML Sitemap</title>
        <style>
          html, body {
            margin: 0;
            padding: 0;
            background: #ffffff !important;
            color: #171717 !important;
            color-scheme: light only;
          }
          body {
            padding: 2rem;
            font-family: system-ui, -apple-system, Segoe UI, sans-serif;
            line-height: 1.5;
          }
          h1 {
            margin: 0 0 0.5rem;
            font-size: 1.75rem;
            color: #862742;
          }
          p { margin: 0 0 1.5rem; color: #555; }
          table {
            width: 100%;
            border-collapse: collapse;
            background: #ffffff;
          }
          th, td {
            padding: 0.75rem 1rem;
            border: 1px solid #e5e5e5;
            text-align: left;
            vertical-align: top;
            background: #ffffff;
          }
          th { background: #f5f5f5; font-weight: 600; }
          tr:nth-child(even) td { background: #fafafa; }
          a { color: #862742; word-break: break-all; }
          a:hover { text-decoration: underline; }
        </style>
      </head>
      <body>
        <h1>XML Sitemap</h1>
        <p>
          <xsl:value-of select="count(//*[local-name()='url'])"/> URLs
        </p>
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>URL</th>
              <th>Last Modified</th>
            </tr>
          </thead>
          <tbody>
            <xsl:for-each select="//*[local-name()='url']">
              <tr>
                <td><xsl:value-of select="position()"/></td>
                <td>
                  <a href="{*[local-name()='loc']}">
                    <xsl:value-of select="*[local-name()='loc']"/>
                  </a>
                </td>
                <td>
                  <xsl:value-of select="*[local-name()='lastmod']"/>
                </td>
              </tr>
            </xsl:for-each>
          </tbody>
        </table>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>
