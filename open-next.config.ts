import { defineCloudflareConfig } from "@opennextjs/cloudflare"
import kvIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/kv-incremental-cache"
import memoryQueue from "@opennextjs/cloudflare/overrides/queue/memory-queue"

/**
 * Cache des pages régénérées (image du jour, astéroïdes) dans Workers KV.
 * La file mémoire déclenche la régénération en arrière-plan via la liaison WORKER_SELF_REFERENCE.
 */
export default defineCloudflareConfig({
  incrementalCache: kvIncrementalCache,
  queue: memoryQueue,
})
