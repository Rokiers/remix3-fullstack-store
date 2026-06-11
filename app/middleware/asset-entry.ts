import * as path from 'node:path'
import { createContextKey, type Middleware } from 'remix/router'
import { getContext } from 'remix/middleware/async-context'

import { assetServer } from '../utils/assets.ts'

interface AssetEntry {
  scriptSrc: string
  stylesheetHref: string
}

const assetsEntryKey = createContextKey<AssetEntry>()
const defaultScriptEntry = path.resolve(import.meta.dirname, '../assets/entry.tsx')

export function loadAssetEntry(
  scriptEntry = defaultScriptEntry,
): Middleware<{ key: typeof assetsEntryKey; value: AssetEntry }> {
  return async (context, next) => {
    let [scriptSrc, stylesheetHref] = await Promise.all([
      assetServer.getHref(scriptEntry),
      assetServer.getHref(path.resolve(import.meta.dirname, '../assets/app.css')).catch(() => ''),
    ])
    context.set(assetsEntryKey, { scriptSrc, stylesheetHref })
    return next()
  }
}

export function getAssetEntry(): AssetEntry {
  return getContext().get(assetsEntryKey)
}
