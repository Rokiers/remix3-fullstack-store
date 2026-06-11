import { renderWith } from 'remix/middleware/render'
import { createHtmlResponse } from 'remix/response/html'
import type { RemixNode } from 'remix/ui'
import { renderToStream } from 'remix/ui/server'

export function render() {
  return renderWith(
    ({ request }) =>
      function renderFn(node: RemixNode, init?: ResponseInit) {
        let stream = renderToStream(node, {
          signal: request.signal,
          onError(error) {
            console.error('Render error:', error)
          },
        })
        return createHtmlResponse(stream, init)
      },
  )
}
