import { z } from "zod";

export const checkoutSchema = z.object({
  firstName: z.string().trim().min(2, "First name must be at least 2 characters"),
  lastName: z.string().trim().min(2, "Last name must be at least 2 characters"),
  email: z.string().trim().email("Please enter a valid email address"),
  phone: z.string().trim().min(10, "Please enter a valid phone number"),
  address: z.string().trim().min(5, "Address must be at least 5 characters"),
  city: z.string().trim().min(2, "City is required"),
  postalCode: z.string().trim().min(1, "Postal code is required"),
  paymentMethod: z.enum(["cod", "card"]),
});

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;
