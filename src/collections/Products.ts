import type { Access, CollectionConfig } from 'payload'

const employeeOnly: Access = ({ req }) =>
  req.user?.collection === 'app-users' && (req.user as { role?: string }).role === 'employee'

export const Products: CollectionConfig = {
  slug: 'products',
  admin: {
    group: 'Operations',
    useAsTitle: 'name',
    defaultColumns: ['name', 'category', 'quantity', 'stockStatus', 'availableOnMenu'],
  },
  access: {
    create: employeeOnly,
    read: () => true,
    update: employeeOnly,
    delete: employeeOnly,
  },
  fields: [
    { name: 'productId', type: 'text', required: true, unique: true, index: true },
    { name: 'name', type: 'text', required: true, index: true },
    { name: 'category', type: 'text', required: true, index: true },
    {
      name: 'menuGroup',
      type: 'select',
      required: true,
      options: [
        { label: 'Drinks', value: 'drinks' },
        { label: 'Foods', value: 'foods' },
      ],
    },
    { name: 'mediumPrice', type: 'number', required: true, min: 0 },
    { name: 'largePrice', type: 'number', required: true, min: 0 },
    { name: 'description', type: 'textarea' },
    { name: 'bestseller', type: 'checkbox', defaultValue: false },
    { name: 'quantity', type: 'number', required: true, min: 0, defaultValue: 25 },
    {
      name: 'stockStatus',
      type: 'select',
      required: true,
      defaultValue: 'in-stock',
      options: [
        { label: 'In Stock', value: 'in-stock' },
        { label: 'Low Stock', value: 'low-stock' },
        { label: 'Out of Stock', value: 'out-of-stock' },
        { label: 'No Available Stock', value: 'no-available-stock' },
      ],
    },
    { name: 'availableOnMenu', type: 'checkbox', defaultValue: true },
    { name: 'lastStockNote', type: 'textarea' },
    {
      name: 'supplies',
      type: 'array',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'currentStock', type: 'number', required: true, min: 0, defaultValue: 0 },
      ],
    },
  ],
  timestamps: true,
}
