import { z } from 'zod';

export const loginSchema = z.object({
  username: z.string().trim().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z.string().min(8, 'New password must be at least 8 characters'),
  })
  .refine((d) => d.currentPassword !== d.newPassword, {
    message: 'New password must be different from current password',
  });

export const menuItemSchema = z.object({
  name: z.string().trim().min(1, 'Item name is required').max(120),
  description: z.string().trim().max(500).optional().default(''),
  price: z.coerce.number().min(0, 'Price must be 0 or greater'),
  imageUrl: z.string().trim().max(1000).optional().default(''),
});

export const createBillSchema = z.object({
  idempotencyKey: z.string().uuid('Valid idempotencyKey UUID is required'),
  items: z
    .array(
      z.object({
        menuItemId: z.string().uuid('Valid menuItemId UUID is required'),
        quantity: z.coerce.number().int().min(1, 'Quantity must be at least 1'),
      })
    )
    .min(1, 'Order must contain at least one item'),
});
