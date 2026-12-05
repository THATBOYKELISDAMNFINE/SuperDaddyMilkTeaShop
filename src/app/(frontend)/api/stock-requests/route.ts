import { appAuth } from '@/lib/app-auth'
import config from '@payload-config'
import { getPayload } from 'payload'

export async function POST(request: Request) {
  const user = await appAuth.currentUser()
  if (!user || user.role !== 'employee') return Response.json({ error: 'Unauthorized' }, { status: 401 })
  const body = (await request.json().catch(() => null)) as {
    productId?: unknown
    product?: unknown
    supplier?: unknown
    supplies?: unknown
    note?: unknown
  } | null
  if (!body || typeof body.productId !== 'string' || typeof body.product !== 'string' || typeof body.supplier !== 'string' || !Array.isArray(body.supplies)) {
    return Response.json({ error: 'Invalid stock request.' }, { status: 400 })
  }
  const supplies = body.supplies.filter((item): item is { name: string; quantity: number } => {
    if (!item || typeof item !== 'object') return false
    const value = item as { name?: unknown; quantity?: unknown }
    return typeof value.name === 'string' && typeof value.quantity === 'number' && Number.isInteger(value.quantity) && value.quantity > 0 && value.quantity <= 10000
  })
  if (!supplies.length || supplies.length > 20) return Response.json({ error: 'Select valid supplies.' }, { status: 400 })
  const payload = await getPayload({ config })
  const found = await payload.find({ collection: 'products', where: { productId: { equals: body.productId } }, limit: 1, depth: 0, user, overrideAccess: false })
  const product = found.docs[0]
  if (!product) return Response.json({ error: 'Product not found.' }, { status: 404 })
  const requestId = `REQ-${Date.now().toString().slice(-7)}`
  await payload.create({
    collection: 'stock-requests',
    data: {
      requestId,
      product: product.id,
      productName: body.product.slice(0, 120),
      supplier: body.supplier.slice(0, 120),
      note: typeof body.note === 'string' ? body.note.slice(0, 500) : '',
      status: 'pending',
      supplies: supplies.map(item => ({ name: item.name.slice(0, 100), currentStock: 0, requestQuantity: item.quantity })),
    },
    user,
    overrideAccess: false,
  })
  return Response.json({ ok: true, requestId })
}
