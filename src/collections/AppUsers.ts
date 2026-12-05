import type { Access, CollectionConfig } from 'payload'

const isAppUser: Access = ({ req }) => req.user?.collection === 'app-users'
const isEmployee: Access = ({ req }) =>
  req.user?.collection === 'app-users' && (req.user as { role?: string }).role === 'employee'

export const AppUsers: CollectionConfig = {
  slug: 'app-users',
  labels: { singular: 'App User', plural: 'App Users' },
  admin: { group: 'Operations', useAsTitle: 'name' },
  auth: { tokenExpiration: 60 * 60 * 12, maxLoginAttempts: 8, lockTime: 10 * 60 * 1000 },
  access: {
    create: () => true,
    read: isAppUser,
    update: ({ req, id }) => isEmployee({ req } as Parameters<Access>[0]) || req.user?.id === id,
    delete: () => false,
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'customer',
      saveToJWT: true,
      options: [
        { label: 'Customer', value: 'customer' },
        { label: 'Employee', value: 'employee' },
      ],
    },
    { name: 'employeeId', type: 'text', unique: true, index: true },
    { name: 'mobile', type: 'text' },
  ],
}
