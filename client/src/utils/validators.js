import { z } from 'zod';

export const shippingAddressSchema = z.object({
  fullName: z.string().trim().min(3, 'Full name must be at least 3 characters.'),
  addressLine: z.string().trim().min(5, 'Street address must be at least 5 characters.'),
  city: z.string().trim().min(2, 'City is required.'),
  state: z.string().trim().min(2, 'State / Province is required.'),
  postalCode: z.string().trim().min(3, 'Valid postal code is required.'),
  phone: z.string().trim().min(8, 'Valid contact number is required.'),
});
