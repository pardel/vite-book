import type { Plugin } from 'vite'
import { buildExercise, type BuildResult } from './rail'

type HookName = 'resolveId' | 'load' | 'transform'

export interface HookCount {
  /** The ids each hook of the plugin was called with, by hook. */
  calls: Record<HookName, string[]>
  /** Whether each hook was written in the object form, with a filter. */
  filtered: Record<HookName, boolean | undefined>
  result: BuildResult
}

/**
 * Build an exercise, and count how often one plugin's hooks are actually
 * called. A hook with a filter is only called for modules that match it,
 * so the counts show whether the filters work.
 */
export async function countHooks(dir: string, pluginName: string): Promise<HookCount> {
  const calls: Record<HookName, string[]> = { resolveId: [], load: [], transform: [] }
  const filtered: Record<HookName, boolean | undefined> = { resolveId: undefined, load: undefined, transform: undefined }
  const counter: Plugin = {
    name: 'signal-box:count-hooks',
    configResolved(config) {
      const plugin = config.plugins.find((p) => p.name === pluginName) as Record<string, unknown> | undefined
      if (!plugin) return
      for (const hook of ['resolveId', 'load', 'transform'] as const) {
        const value = plugin[hook] as ((...args: unknown[]) => unknown) | { handler: (...args: unknown[]) => unknown; filter?: unknown } | undefined
        if (!value) continue
        const idOf = (args: unknown[]) => String(hook === 'transform' ? args[1] : args[0])
        if (typeof value === 'function') {
          filtered[hook] = false
          plugin[hook] = function (this: unknown, ...args: unknown[]) {
            calls[hook].push(idOf(args))
            return value.apply(this, args)
          }
        } else {
          filtered[hook] = value.filter !== undefined
          const handler = value.handler
          plugin[hook] = {
            ...value,
            handler(this: unknown, ...args: unknown[]) {
              calls[hook].push(idOf(args))
              return handler.apply(this, args)
            },
          }
        }
      }
    },
  }
  const result = await buildExercise(dir, { config: { plugins: [counter] } })
  return { calls, filtered, result }
}
