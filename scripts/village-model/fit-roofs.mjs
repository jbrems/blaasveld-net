import { availableParallelism } from 'node:os'
import { fileURLToPath } from 'node:url'
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads'
import { fitRoof } from './fit-roof.mjs'

/** Leaves the computer usable while the roofs are being fitted. */
const MAX_WORKERS = 6

/**
 * Fits the roofs of many buildings, spread over a few threads.
 * @param {{ ring: number[][], samples: number[][] }[]} buildings - The outline and measured heights of every building.
 * @returns {Promise<number[][][][]>} The roof parts of every building, in the same order.
 */
export async function fitRoofs(buildings) {
  const count = Math.max(1, Math.min(MAX_WORKERS, availableParallelism() - 2))
  const shares = Array.from({ length: count }, (_, worker) => buildings.filter((_, index) => index % count === worker))
  const results = await Promise.all(shares.map(runWorker))
  return buildings.map((_, index) => results[index % count][Math.floor(index / count)])
}

function runWorker(share) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(fileURLToPath(import.meta.url), { workerData: share })
    worker.once('message', resolve)
    worker.once('error', reject)
  })
}

if (!isMainThread) parentPort.postMessage(workerData.map(({ ring, samples }) => fitRoof(ring, samples)))
