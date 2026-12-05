import type { Access, CollectionConfig } from 'payload'

const employeeOnly: Access = ({ req }) =>
  req.user?.collection === 'app-users' && (req.user as { role?: string }).role === 'employee'

export const StockRequests: CollectionConfig = {
  slug: 'stock-requests',
  admin: {
    group: 'Operations',
    useAsTitle: 'requestId',
    defaultColumns: ['requestId', 'productName', 'supplier', 'status', 'createdAt'],
  },
  access: { create: employeeOnly, read: employeeOnly, update: employeeOnly, delete: employeeOnly },
  fields: [
    { name: 'requestId', type: 'text', required: true, unique: true, index: true },
    { name: 'product', type: 'relationship', relationTo: 'products', required: true },
    { name: 'productName', type: 'text', required: true },
    { name: 'supplier', type: 'text', required: true },
    { name: 'note', type: 'textarea' },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Delivered', value: 'delivered' },
        { label: 'No Available Stock', value: 'no-available-stock' },
      ],
    },
    {
      name: 'supplies',
      type: 'array',
      required: true,
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'currentStock', type: 'number', required: true, min: 0 },
        { name: 'requestQuantity', type: 'number', required: true, min: 1 },
      ],
    },
  ],
  timestamps: true,
}
