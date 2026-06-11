import type { Handle, RemixNode } from 'remix/ui'
import { getAssetEntry } from '../middleware/asset-entry.ts'

export interface DocumentProps {
  title?: string
  children?: RemixNode
}

export function Document(handle: Handle<DocumentProps>) {
  return () => {
    let { title = 'Remix3 Store', children } = handle.props
    let { scriptSrc, stylesheetHref } = getAssetEntry()

    return (
      <html lang="en">
        <head>
          <meta charSet="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>{title}</title>
          {stylesheetHref && <link rel="stylesheet" href={stylesheetHref} />}
          <script type="module" async src={scriptSrc} />
        </head>
        <body>{children}</body>
      </html>
    )
  }
}
