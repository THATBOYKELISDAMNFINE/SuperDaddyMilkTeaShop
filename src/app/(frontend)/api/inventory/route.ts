import { appAuth } from '@/lib/app-auth'
import config from '@payload-config'
import { getPayload } from 'payload'

const statuses = ['in-stock', 'low-stock', 'out-of-stock', 'no-available-stock'] as const

export async function PATCH(request: Request) {
  const user = await appAuth.currentUser()
  if (!user || user.role !== 'employee') return Response.json({ error: 'Unauthorized' }, { status: 401 })
  const body = (await request.json().catch(() => null)) as {
    productId?: unknown
    quantity?: unknown
    stockStatus?: unknown
    availableOnMenu?: unknown
    note?: unknown
  } | null
  if (!body || typeof body.productId !== 'string' || typeof body.quantity !== 'number' || !Number.isInteger(body.quantity) || body.quantity < 0 || body.quantity > 100000) {
    return Response.json({ error: 'Invalid inventory update.' }, { status: 400 })
  }
  if (body.stockStatus !== undefined && !statuses.includes(body.stockStatus as (typeof statuses)[number])) {
    return Response.json({ error: 'Invalid stock status.' }, { status: 400 })
  }
  const payload = await getPayload({ config })
  const found = await payload.find({
    collection: 'products',
    where: { productId: { equals: body.productId } },
    limit: 1,
    depth: 0,
    user,
    overrideAccess: false,
  })
  const product = found.docs[0]
  if (!product) return Response.json({ error: 'Product not found.' }, { status: 404 })
  const quantity = body.quantity
  const stockStatus: (typeof statuses)[number] =
    typeof body.stockStatus === 'string'
      ? (body.stockStatus as (typeof statuses)[number])
      : quantity === 0
        ? 'out-of-stock'
        : quantity <= 10
          ? 'low-stock'
          : 'in-stock'
  await payload.update({
    collection: 'products',
    id: product.id,
    data: {
      quantity,
      stockStatus,
      availableOnMenu: typeof body.availableOnMenu === 'boolean' ? body.availableOnMenu : product.availableOnMenu,
      lastStockNote: typeof body.note === 'string' ? body.note.slice(0, 500) : product.lastStockNote,
    },
    user,
    overrideAccess: false,
  })
  return Response.json({ ok: true, quantity, stockStatus })
}
