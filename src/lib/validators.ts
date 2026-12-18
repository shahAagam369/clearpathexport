import { z } from "zod";

// Only accept clean, bounded input. HTML tags, stray angle brackets and control characters
// are removed from free text before it is stored.
const clean = (max: number) =>
  z
    .string()
    .max(max)
    .transform((s) =>
      s
        .replace(/<[^>]*>/g, "")
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F<>]/g, "")
        .trim(),
    );

export const email = z.string().trim().toLowerCase().max(160).email("Enter a valid email address");
export const password = z
  .string()
  .min(8, "Use at least 8 characters")
  .max(128)
  .regex(/[A-Za-z]/, "Add at least one letter")
  .regex(/[0-9]/, "Add at least one number");
export const slug = z.string().trim().toLowerCase().max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens");
export const otp = z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit code");
const fileRef = z.string().regex(/^[a-f0-9]{24}\.(png|jpg|webp)$/, "Upload a PNG, JPG or WebP image").nullable().optional();
const pdfRef = z.string().regex(/^[a-f0-9]{24}\.pdf$/, "Upload a PDF file").nullable().optional();

export const signupSchema = z.object({
  name: clean(80).pipe(z.string().min(2, "Enter your name")),
  email,
  password,
  company: clean(120).optional().default(""),
  country: clean(60).optional().default(""),
});
export const loginSchema = z.object({ email, password: z.string().min(1).max(128) });
export const forgotSchema = z.object({ email });
export const resetSchema = z.object({ email, code: otp, password });

export const quoteSchema = z.object({
  product: clean(120).pipe(z.string().min(2)),
  quantity: clean(60).pipe(z.string().min(1)),
  packing: clean(60).pipe(z.string().min(1)),
  port: clean(80).pipe(z.string().min(2, "Enter the destination port")),
  incoterm: z.enum(["FOB", "CFR", "CIF", "Not sure"]),
  shipment: clean(40).pipe(z.string().min(2, "Choose a shipment month")),
  company: clean(120).pipe(z.string().min(2, "Enter your company name")),
  name: clean(80).pipe(z.string().min(2, "Enter your name")),
  country: clean(60).pipe(z.string().min(2, "Enter your country")),
  email,
  whatsapp: z.string().trim().regex(/^\+?[0-9 ()-]{7,20}$/, "Enter a valid phone / WhatsApp number"),
  sample: z.boolean().default(false),
  message: clean(1000).optional().default(""),
  website: z.string().max(500).optional().default(""), // honeypot: real people leave it empty; the route ignores filled ones
});

export const studioSchema = z.object({
  brand: clean(40).pipe(z.string().min(2, "Enter a brand name")),
  description: clean(300).pipe(z.string().min(10, "Describe your brand in a sentence or two")),
  pack: z.enum(["1 kg pouch", "5 kg bag", "10 kg bag", "25 kg bag"]),
  logo: z.string().regex(/^[a-f0-9]{24}\.(png|jpg|webp)$/),
  rights: z.literal(true, { message: "Please confirm you own this logo" }),
});

export const specRow = z.object({ label: clean(60).pipe(z.string().min(1)), value: clean(120).pipe(z.string().min(1)) });

export const productSchema = z.object({
  categoryId: z.coerce.number().int().positive(),
  slug,
  name: clean(120).pipe(z.string().min(2)),
  variant: clean(60).default(""),
  summary: clean(300).default(""),
  description: clean(4000).default(""),
  specs: z.array(specRow).max(30).default([]),
  packing: clean(300).default(""),
  moq: clean(120).default(""),
  ports: clean(200).default(""),
  incoterms: clean(120).default(""),
  origin: clean(120).default(""),
  image: fileRef,
  gallery: z.array(z.string().regex(/^[a-f0-9]{24}\.(png|jpg|webp)$/)).max(12).default([]),
  pdf: pdfRef,
  status: z.enum(["live", "coming_soon", "draft"]),
  featured: z.boolean().default(false),
  sort: z.coerce.number().int().min(0).max(9999).default(0),
});

export const categorySchema = z.object({
  slug,
  name: clean(60).pipe(z.string().min(2)),
  tagline: clean(160).default(""),
  description: clean(1500).default(""),
  image: fileRef,
  status: z.enum(["live", "coming_soon", "hidden"]),
  sort: z.coerce.number().int().min(0).max(9999).default(0),
});

export const certSchema = z.object({
  name: clean(80).pipe(z.string().min(2)),
  number: clean(120).default(""),
  logo: fileRef,
  pdf: pdfRef,
  verifyUrl: z.union([z.literal(""), z.string().url().max(300).startsWith("https://")]).default(""),
  visible: z.boolean().default(true),
  sort: z.coerce.number().int().min(0).max(9999).default(0),
});

export const paymentSchema = z.object({
  name: clean(60).pipe(z.string().min(2)),
  kind: z.enum(["bank", "card"]).default("bank"),
  note: clean(140).default(""),
  logo: fileRef,
  visible: z.boolean().default(true),
  sort: z.coerce.number().int().min(0).max(9999).default(0),
});

export const faqSchema = z.object({
  question: clean(200).pipe(z.string().min(5)),
  answer: clean(2000).pipe(z.string().min(5)),
  sort: z.coerce.number().int().min(0).max(9999).default(0),
});

export const settingsSchema = z.record(z.string().regex(/^[a-zA-Z0-9]{2,40}$/), clean(3000));
