import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash"),
  googleId: text("google_id"),
  role: text("role").notNull().default("customer"), // customer | admin
  company: text("company"),
  country: text("country"),
  phone: text("phone"),
  emailVerified: integer("email_verified").notNull().default(0),
  studioUsed: integer("studio_used").notNull().default(0),
  status: text("status").notNull().default("active"), // active | blocked
  createdAt: integer("created_at").notNull(),
  lastLoginAt: integer("last_login_at"),
});

export const sessions = sqliteTable("sessions", {
  id: text("id").primaryKey(), // sha256 of token
  userId: integer("user_id").notNull(),
  expiresAt: integer("expires_at").notNull(),
  createdAt: integer("created_at").notNull(),
  ip: text("ip"),
  ua: text("ua"),
});

export const authEvents = sqliteTable("auth_events", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id"),
  email: text("email"),
  type: text("type").notNull(), // signup | login | google | failed | logout | reset | locked
  ip: text("ip"),
  createdAt: integer("created_at").notNull(),
});

export const otps = sqliteTable("otps", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  email: text("email").notNull(),
  purpose: text("purpose").notNull(), // reset | verify
  codeHash: text("code_hash").notNull(),
  attempts: integer("attempts").notNull().default(0),
  expiresAt: integer("expires_at").notNull(),
  createdAt: integer("created_at").notNull(),
  used: integer("used").notNull().default(0),
});

export const categories = sqliteTable("categories", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  tagline: text("tagline").notNull().default(""),
  description: text("description").notNull().default(""),
  image: text("image"),
  status: text("status").notNull().default("live"), // live | coming_soon | hidden
  sort: integer("sort").notNull().default(0),
});

export const products = sqliteTable("products", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  categoryId: integer("category_id").notNull(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  variant: text("variant").notNull().default(""), // e.g. Basmati / Non-basmati
  summary: text("summary").notNull().default(""),
  description: text("description").notNull().default(""),
  specs: text("specs").notNull().default("[]"), // JSON [{label,value}]
  packing: text("packing").notNull().default(""),
  moq: text("moq").notNull().default(""),
  ports: text("ports").notNull().default(""),
  incoterms: text("incoterms").notNull().default(""),
  origin: text("origin").notNull().default(""),
  image: text("image"),
  gallery: text("gallery").notNull().default("[]"),
  pdf: text("pdf"),
  status: text("status").notNull().default("live"), // live | coming_soon | draft
  featured: integer("featured").notNull().default(0),
  sort: integer("sort").notNull().default(0),
  updatedAt: integer("updated_at").notNull(),
});

export const certifications = sqliteTable("certifications", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  number: text("number").notNull().default(""),
  logo: text("logo"),
  pdf: text("pdf"),
  verifyUrl: text("verify_url").notNull().default(""),
  visible: integer("visible").notNull().default(1),
  sort: integer("sort").notNull().default(0),
});

export const paymentMethods = sqliteTable("payment_methods", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  kind: text("kind").notNull().default("bank"),
  note: text("note").notNull().default(""),
  logo: text("logo"),
  visible: integer("visible").notNull().default(1),
  sort: integer("sort").notNull().default(0),
});

export const faqs = sqliteTable("faqs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  sort: integer("sort").notNull().default(0),
});

export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

export const leads = sqliteTable("leads", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id"),
  product: text("product").notNull(),
  quantity: text("quantity").notNull(),
  packing: text("packing").notNull(),
  port: text("port").notNull(),
  incoterm: text("incoterm").notNull(),
  shipment: text("shipment").notNull(),
  company: text("company").notNull(),
  name: text("name").notNull(),
  country: text("country").notNull(),
  email: text("email").notNull(),
  whatsapp: text("whatsapp").notNull(),
  sample: integer("sample").notNull().default(0),
  message: text("message").notNull().default(""),
  status: text("status").notNull().default("new"),
  ip: text("ip"),
  createdAt: integer("created_at").notNull(),
});

export const studioJobs = sqliteTable("studio_jobs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull(),
  brand: text("brand").notNull(),
  description: text("description").notNull(),
  pack: text("pack").notNull(),
  logo: text("logo").notNull(),
  status: text("status").notNull().default("queued"), // queued | processing | ready | failed | review
  videoUrl: text("video_url"),
  createdAt: integer("created_at").notNull(),
});
