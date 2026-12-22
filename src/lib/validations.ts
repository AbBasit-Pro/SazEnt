import { z } from "zod";

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(80, "Full name is too long"),
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d\s()-]{7,20}$/, "Please enter a valid phone / WhatsApp number")
    .optional()
    .or(z.literal("")),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(100, "Password is too long")
    .regex(/[A-Za-z]/, "Password must contain at least one letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  phone: z.string().trim().max(20).optional().or(z.literal("")),
  address: z.string().trim().max(300).optional().or(z.literal("")),
  city: z.string().trim().max(80).optional().or(z.literal("")),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Category name is required").max(80),
  slug: z
    .string()
    .trim()
    .min(2, "Slug is required")
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Slug must contain only lowercase letters, numbers, and hyphens"),
  description: z.string().trim().max(400).optional().or(z.literal("")),
  image: z.string().trim().min(1, "Category image URL is required"),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const productSchema = z.object({
  name: z.string().trim().min(2, "Product name is required").max(140),
  slug: z
    .string()
    .trim()
    .min(2, "Slug is required")
    .max(140)
    .regex(/^[a-z0-9-]+$/, "Slug must contain only lowercase letters, numbers, and hyphens"),
  shortDescription: z.string().trim().min(5, "Short description is required").max(260),
  description: z.string().trim().min(10, "Full description is required").max(5000),
  price: z.coerce.number().int().min(1, "Price must be greater than 0"),
  compareAtPrice: z.coerce.number().int().min(1).nullable().optional(),
  sku: z.string().trim().max(50).optional().or(z.literal("")),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative"),
  image: z.string().trim().min(1, "Product image URL is required"),
  gallery: z.array(z.string().trim()).optional().default([]),
  featured: z.boolean().default(false),
  active: z.boolean().default(true),
  badge: z.string().trim().max(40).optional().or(z.literal("")),
  highlights: z.array(z.string().trim()).optional().default([]),
  categoryId: z.string().trim().min(1, "Category is required"),
});

export const checkoutItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.coerce.number().int().min(1).max(50),
});

export const checkoutSchema = z
  .object({
    customerName: z.string().trim().min(2, "Full name is required").max(100),
    customerEmail: z.string().trim().email("Valid email address is required").toLowerCase(),
    customerPhone: z
      .string()
      .trim()
      .regex(/^[+\d\s()-]{7,20}$/, "Valid phone / WhatsApp number is required"),
    shippingAddress: z
      .string()
      .trim()
      .min(8, "Please provide a complete street/house address")
      .max(300),
    city: z.string().trim().min(2, "City is required").max(80),
    country: z.string().trim().min(2, "Country is required").max(80).default("Pakistan"),
    notes: z.string().trim().max(500).optional().or(z.literal("")),
    paymentMethod: z.enum(["BANK_TRANSFER", "EASYPAISA", "JAZZCASH", "COD"]),
    transactionId: z.string().trim().max(100).optional().or(z.literal("")),
    paymentScreenshot: z.string().trim().max(3_500_000).optional().or(z.literal("")),
    items: z.array(checkoutItemSchema).min(1, "Your cart is empty"),
  })
  .superRefine((data, ctx) => {
    if (data.paymentMethod !== "COD" && (!data.transactionId || data.transactionId.length < 4)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["transactionId"],
        message:
          "Transaction ID (TID) / Bank Reference is required for Bank Transfer, Easypaisa, and JazzCash.",
      });
    }
    if (data.paymentMethod !== "COD" && !data.paymentScreenshot) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["paymentScreenshot"],
        message:
          "Please upload a payment screenshot (Bank Transfer, Easypaisa, or JazzCash receipt).",
      });
    }
    if (data.paymentMethod === "COD" && data.country.toLowerCase() !== "pakistan") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["paymentMethod"],
        message: "Cash on Delivery is available within Pakistan only. Please use Bank Transfer for worldwide orders.",
      });
    }
  });

export const orderUpdateSchema = z.object({
  status: z
    .enum(["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"])
    .optional(),
  paymentStatus: z.enum(["PENDING", "VERIFIED", "PAID", "FAILED"]).optional(),
});

export const paymentConfigSchema = z.object({
  label: z.string().trim().min(2).max(80),
  enabled: z.boolean(),
  accountTitle: z.string().trim().max(120).optional().or(z.literal("")),
  accountNumber: z.string().trim().max(80).optional().or(z.literal("")),
  bankName: z.string().trim().max(120).optional().or(z.literal("")),
  iban: z.string().trim().max(80).optional().or(z.literal("")),
  instructions: z.string().trim().min(5).max(1000),
});

export const reviewSchema = z.object({
  productId: z.string().min(1),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional().or(z.literal("")),
  comment: z.string().trim().min(5, "Review must be at least 5 characters").max(1000),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(80),
  email: z.string().trim().email("Valid email is required"),
  phone: z.string().trim().max(25).optional().or(z.literal("")),
  subject: z.string().trim().min(3, "Subject is required").max(140),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(2000),
});
