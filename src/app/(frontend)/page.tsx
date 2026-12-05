import config from '@payload-config'
import { connection } from 'next/server'
import { getPayload } from 'payload'
import SuperDaddyApp from './super-daddy-app'

export default async function HomePage() {
  await connection()
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'products',
    limit: 200,
    pagination: false,
    overrideAccess: false,
    select: {
      productId: true,
      quantity: true,
      stockStatus: true,
      availableOnMenu: true,
      updatedAt: true,
    },
  })
  const inventory = docs.map(product => ({
    id: product.productId,
    quantity: product.quantity,
    stockStatus: product.stockStatus,
    availableOnMenu: product.availableOnMenu ?? true,
    updatedAt: product.updatedAt,
  }))
  return <SuperDaddyApp inventory={inventory} />
}
