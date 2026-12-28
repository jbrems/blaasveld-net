import { fetchVillageModel } from '@/composition/village-model'

/**
 * The 3D model on its own: far too large to send along inside the page.
 */
export async function GET() {
  return Response.json(await fetchVillageModel())
}
