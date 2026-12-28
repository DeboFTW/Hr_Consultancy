export const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!)

export interface Head {
  title: string
  description: string
  url: string
  image: string
  siteName: string
  noindex: boolean
  jsonLd?: object
}

/** Puts a page's own metadata into the built index.html, for crawlers and link previews. */
export function injectHead(html: string, head: Head) {
  const title = escapeHtml(head.title)
  const description = escapeHtml(head.description)
  const tags = [
    `<meta name="description" content="${description}" />`,
    `<link rel="canonical" href="${escapeHtml(head.url)}" />`,
    ...(head.noindex ? ['<meta name="robots" content="noindex" />'] : []),
    ...Object.entries({
      'og:type': 'website',
      'og:site_name': head.siteName,
      'og:title': head.title,
      'og:description': head.description,
      'og:url': head.url,
      'og:image': head.image,
    }).map(([property, content]) => `<meta property="${property}" content="${escapeHtml(content)}" />`),
    '<meta name="twitter:card" content="summary_large_image" />',
    // "<" is escaped so that text from the database can never close the script element.
    ...(head.jsonLd
      ? [`<script type="application/ld+json">${JSON.stringify(head.jsonLd).replace(/</g, '\\u003c')}</script>`]
      : []),
  ].join('\n    ')

  // Functions, so that "$" in the text is not read as a replacement pattern.
  return html
    .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${title}</title>`)
    .replace(/<meta name="description"[^>]*>\s*/, '')
    .replace('</head>', () => `  ${tags}\n  </head>`)
}
