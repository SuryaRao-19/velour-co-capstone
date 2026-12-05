import { z } from 'zod';

export const shippingAddressSchema = z.object({
  fullName: z.string().trim().min(3, 'Full name must be at least 3 characters.'),
  addressLine: z.string().trim().min(5, 'House / street address must be at least 5 characters.'),
  city: z.string().trim().min(2, 'City is required.'),
  state: z.string().trim().min(2, 'State is required.'),
  postalCode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Enter a valid 6-digit Indian PIN code.'),
  phone: z
    .string()
    .transform((v) => v.replace(/[\s-]/g, ''))
    .pipe(z.string().regex(/^(\+91)?[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number.')),
});
