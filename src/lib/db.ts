import "server-only";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import bcrypt from "bcryptjs";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import * as schema from "./schema";

const STORAGE_DIR = process.env.VERCEL ? path.join("/tmp", "clearpath") : path.join(process.cwd(), "storage");

/** Copies a starter photo from seed/stock into uploads so the CMS can manage (replace/remove) it. */
function stock(name: string, folder = "stock", ext = "webp"): string | null {
  try {
    const src = path.join(process.cwd(), "seed", folder, `${name}.${ext}`);
    if (!fs.existsSync(src)) return null;
    const dir = path.join(STORAGE_DIR, "uploads");
    fs.mkdirSync(dir, { recursive: true });
    const out = `${crypto.randomBytes(12).toString("hex")}.${ext}`;
    fs.copyFileSync(src, path.join(dir, out));
    return out;
  } catch {
    return null;
  }
}

const DB_DIR = STORAGE_DIR;
const DB_PATH = path.join(DB_DIR, "clearpath.db");

const DDL = `
CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, password_hash TEXT, google_id TEXT, role TEXT NOT NULL DEFAULT 'customer', company TEXT, country TEXT, phone TEXT, email_verified INTEGER NOT NULL DEFAULT 0, studio_used INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'active', created_at INTEGER NOT NULL, last_login_at INTEGER);
CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, user_id INTEGER NOT NULL, expires_at INTEGER NOT NULL, created_at INTEGER NOT NULL, ip TEXT, ua TEXT);
CREATE TABLE IF NOT EXISTS auth_events (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, email TEXT, type TEXT NOT NULL, ip TEXT, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS otps (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL, purpose TEXT NOT NULL, code_hash TEXT NOT NULL, attempts INTEGER NOT NULL DEFAULT 0, expires_at INTEGER NOT NULL, created_at INTEGER NOT NULL, used INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS categories (id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL UNIQUE, name TEXT NOT NULL, tagline TEXT NOT NULL DEFAULT '', description TEXT NOT NULL DEFAULT '', image TEXT, status TEXT NOT NULL DEFAULT 'live', sort INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS products (id INTEGER PRIMARY KEY AUTOINCREMENT, category_id INTEGER NOT NULL, slug TEXT NOT NULL UNIQUE, name TEXT NOT NULL, variant TEXT NOT NULL DEFAULT '', summary TEXT NOT NULL DEFAULT '', description TEXT NOT NULL DEFAULT '', specs TEXT NOT NULL DEFAULT '[]', packing TEXT NOT NULL DEFAULT '', moq TEXT NOT NULL DEFAULT '', ports TEXT NOT NULL DEFAULT '', incoterms TEXT NOT NULL DEFAULT '', origin TEXT NOT NULL DEFAULT '', image TEXT, gallery TEXT NOT NULL DEFAULT '[]', pdf TEXT, status TEXT NOT NULL DEFAULT 'live', featured INTEGER NOT NULL DEFAULT 0, sort INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS payment_methods (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, kind TEXT NOT NULL DEFAULT 'bank', note TEXT NOT NULL DEFAULT '', logo TEXT, visible INTEGER NOT NULL DEFAULT 1, sort INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS certifications (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, number TEXT NOT NULL DEFAULT '', logo TEXT, pdf TEXT, verify_url TEXT NOT NULL DEFAULT '', visible INTEGER NOT NULL DEFAULT 1, sort INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS faqs (id INTEGER PRIMARY KEY AUTOINCREMENT, question TEXT NOT NULL, answer TEXT NOT NULL, sort INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS leads (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, product TEXT NOT NULL, quantity TEXT NOT NULL, packing TEXT NOT NULL, port TEXT NOT NULL, incoterm TEXT NOT NULL, shipment TEXT NOT NULL, company TEXT NOT NULL, name TEXT NOT NULL, country TEXT NOT NULL, email TEXT NOT NULL, whatsapp TEXT NOT NULL, sample INTEGER NOT NULL DEFAULT 0, message TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'new', ip TEXT, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS studio_jobs (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, brand TEXT NOT NULL, description TEXT NOT NULL, pack TEXT NOT NULL, logo TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'queued', video_url TEXT, created_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS idx_products_cat ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_otps_email ON otps(email, purpose);
`;

function seed(sqlite: Database.Database) {
  const now = Date.now();
  const has = sqlite.prepare("SELECT COUNT(*) as c FROM categories").get() as { c: number };
  if (has.c === 0) {
    const cat = sqlite.prepare("INSERT INTO categories (slug,name,tagline,description,status,sort) VALUES (?,?,?,?,?,?)");
    cat.run("rice", "Basmati & Non-Basmati Rice", "Basmati, non-basmati and parboiled rice, bulk or private label", "Vintage (6–12 months), Sortex-cleaned Indian rice: 1121 and 1509 basmati in steam and golden sella, plus non-basmati and parboiled rice such as Sona Masoori and IR64. Sourced from partner mills in Punjab, Haryana, Uttar Pradesh and Andhra Pradesh, and lab-tested batch by batch before packing.", "live", 1);
    cat.run("spices", "Spices", "Whole spices and fine spice powders", "Cumin, coriander, turmeric, red chilli and fennel, whole or ground into powder. Machine-cleaned and sorted, sourced from India's major spice markets such as Unjha.", "coming_soon", 2);
    cat.run("wheat", "Wheat Flour", "Whole wheat atta and milling wheat", "Chakki-ground whole wheat flour (atta) and Sharbati and Lokwan milling wheat, packed for retail and wholesale.", "coming_soon", 3);
    cat.run("pulses", "Pulses", "Chickpeas, lentils and dals", "Kabuli and desi chickpeas, toor, chana, moong and masoor dal. Machine-cleaned and sorted for importers and food processors.", "coming_soon", 4);
    cat.run("millets", "Millets", "Bajra, jowar and ragi", "Pearl millet (bajra), sorghum (jowar) and finger millet (ragi): whole grain or milled into flour.", "coming_soon", 5);

    const rice = (sqlite.prepare("SELECT id FROM categories WHERE slug='rice'").get() as { id: number }).id;
    const spices = (sqlite.prepare("SELECT id FROM categories WHERE slug='spices'").get() as { id: number }).id;
    const pulses = (sqlite.prepare("SELECT id FROM categories WHERE slug='pulses'").get() as { id: number }).id;
    const p = sqlite.prepare(`INSERT INTO products (category_id,slug,name,variant,summary,description,specs,packing,moq,ports,incoterms,origin,status,featured,sort,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
    type SpecIn = { len: string; cooked: string; elong: string; broken: string; moisture?: string; purity?: string; process: string; colour: string; aroma: string; hs: string; ageing: string; admix?: string; width?: string };
    const spec = (o: SpecIn) =>
      JSON.stringify([
        { label: "Average grain length (raw)", value: o.len },
        { label: "Average grain width", value: o.width ?? "1.6–1.8 mm" },
        { label: "Cooked grain length", value: o.cooked },
        { label: "Elongation ratio", value: o.elong },
        { label: "Colour", value: o.colour },
        { label: "Aroma", value: o.aroma },
        { label: "Moisture", value: o.moisture ?? "12.5% max" },
        { label: "Broken grains", value: o.broken },
        { label: "Purity", value: o.purity ?? "95% min" },
        { label: "Admixture of other varieties", value: o.admix ?? "5% max" },
        { label: "Damaged / discoloured", value: "1% max" },
        { label: "Chalky grains", value: "1% max" },
        { label: "Immature grains", value: "1% max" },
        { label: "Red streaks", value: "1% max" },
        { label: "Foreign matter", value: "Nil" },
        { label: "Process", value: o.process },
        { label: "Polish", value: "Double silky polished" },
        { label: "Sortex", value: "100% Sortex cleaned" },
        { label: "Vintage (age)", value: o.ageing },
        { label: "Crop year", value: "Current crop (confirmed on proforma)" },
        { label: "HS code", value: o.hs },
        { label: "Shelf life", value: "24 months in cool, dry storage" },
        { label: "Load per 20 ft container", value: "Approx. 24–26 MT depending on pack" },
      ]);
    const common = ["PP, BOPP, non-woven and jute bags · 1, 5, 10, 20, 25 and 50 kg", "1 × 20 ft container", "Mundra · Kandla · Nhava Sheva", "FOB · CFR · CIF"];
    p.run(rice, "1121-basmati-steam", "1121 Basmati Rice — Steam", "Basmati", "Extra-long grain that more than doubles in length on cooking. Non-sticky, aromatic.", "The most traded basmati in the world. Steamed to harden the grain, then dried and Sortex-cleaned. Preferred for biryani, mandi and kabsa.", spec({ len: "8.30–8.40 mm", cooked: "20–22 mm", elong: "2.5 : 1", broken: "2% max", process: "Steamed", colour: "Creamy white", aroma: "Strong basmati aroma", hs: "1006 30 20", ageing: "6–12 months" }), ...common, "Punjab & Haryana, India", "live", 1, 1, now);
    p.run(rice, "1121-golden-sella", "1121 Basmati Rice — Golden Sella", "Basmati", "Parboiled basmati with a golden colour that holds its shape in restaurant kitchens.", "Parboiled in the husk for a firm, golden grain. Highly forgiving in bulk cooking, which makes it the HoReCa favourite across the Gulf.", spec({ len: "8.25–8.35 mm", cooked: "19–21 mm", elong: "2.4 : 1", broken: "1% max", process: "Parboiled (golden sella)", colour: "Golden", aroma: "Mild basmati aroma", hs: "1006 30 20", ageing: "6–12 months" }), ...common, "Punjab & Haryana, India", "live", 1, 2, now);
    p.run(rice, "1509-basmati-sella", "1509 Basmati Rice — Sella", "Basmati", "Long, slender grain with strong aroma at a sharper price point.", "A popular alternative to 1121 with excellent elongation and aroma.", spec({ len: "8.10–8.20 mm", cooked: "18–20 mm", elong: "2.3 : 1", broken: "2% max", process: "Parboiled (sella) or steam", colour: "Creamy white / golden", aroma: "Strong basmati aroma", hs: "1006 30 20", ageing: "6 months" }), ...common, "Punjab & Haryana, India", "live", 1, 3, now);
    p.run(rice, "sugandha-basmati", "Sugandha Basmati Rice", "Basmati", "Value basmati with good length for retail and wholesale.", "Long grain aromatic rice suited to price-sensitive retail packs.", spec({ len: "7.90–8.00 mm", cooked: "15–17 mm", elong: "2.0 : 1", broken: "2% max", process: "Raw, steam or sella", colour: "White / creamy white", aroma: "Light aroma", hs: "1006 30 20", ageing: "3–6 months" }), ...common, "Uttar Pradesh & Haryana, India", "live", 0, 4, now);
    p.run(rice, "sona-masoori", "Sona Masoori Rice", "Non-basmati", "Light, medium grain rice from South India.", "Lightweight, low-starch medium grain rice. Available raw or steamed.", spec({ len: "5.00–5.20 mm", width: "1.9–2.1 mm", cooked: "9–10 mm", elong: "1.8 : 1", broken: "5% max", moisture: "13% max", process: "Raw or steamed", colour: "White", aroma: "Non-aromatic", hs: "1006 30 90", ageing: "3–6 months", admix: "Not applicable" }), ...common, "Andhra Pradesh & Telangana, India", "live", 0, 5, now);
    p.run(rice, "ir64-parboiled", "IR64 Long Grain Parboiled Rice", "Non-basmati", "Bulk staple rice for Africa and the Middle East.", "Parboiled long grain non-basmati rice, available from 5% to 100% broken.", spec({ len: "6.00 mm", width: "2.0 mm", cooked: "10–11 mm", elong: "1.7 : 1", broken: "5% / 25% / 100% options", moisture: "14% max", process: "Parboiled", colour: "Light golden", aroma: "Non-aromatic", hs: "1006 30 10", ageing: "Current crop", admix: "Not applicable" }), ...common, "West Bengal & Odisha, India", "live", 0, 6, now);
    p.run(spices, "cumin-seeds", "Cumin Seeds", "Whole spice", "Machine-cleaned cumin from Unjha.", "", "[]", "", "", "", "", "Gujarat, India", "coming_soon", 0, 1, now);
    p.run(spices, "turmeric-finger", "Turmeric Fingers", "Whole spice", "High-curcumin turmeric fingers.", "", "[]", "", "", "", "", "India", "coming_soon", 0, 2, now);
    p.run(spices, "cumin-powder", "Cumin Powder", "Spice powder", "Finely ground cumin with a strong, warm aroma.", "", "[]", "", "", "", "", "Gujarat, India", "coming_soon", 0, 3, now);
    p.run(spices, "coriander-seeds", "Coriander Seeds & Powder", "Whole spice", "Eagle and scooter grade coriander, whole or ground.", "", "[]", "", "", "", "", "Rajasthan & Gujarat, India", "coming_soon", 0, 4, now);
    p.run(spices, "red-chilli", "Red Chilli Powder", "Spice powder", "Teja and Byadgi chilli, whole or ground.", "", "[]", "", "", "", "", "Andhra Pradesh & Karnataka, India", "coming_soon", 0, 5, now);
    p.run(spices, "fennel-seeds", "Fennel Seeds", "Whole spice", "Clean, green fennel from Gujarat.", "", "[]", "", "", "", "", "Gujarat, India", "coming_soon", 0, 6, now);
    p.run(pulses, "kabuli-chickpeas", "Kabuli Chickpeas", "Pulses", "Bold-size kabuli chana.", "", "[]", "", "", "", "", "India", "coming_soon", 0, 1, now);
    p.run(pulses, "toor-dal", "Toor Dal", "Pulses", "Polished and unpolished pigeon pea dal.", "", "[]", "", "", "", "", "India", "coming_soon", 0, 2, now);

    // Starter photos (free Pexels stock) — replace with the client's own photos in the CMS before launch.
    const catImg = sqlite.prepare("UPDATE categories SET image=? WHERE slug=?");
    for (const [slug, f] of [["rice", "basmati-long"], ["spices", "cumin"], ["pulses", "pulses-dals"], ["millets", "millet-spoon"], ["wheat", "wheat-flour"]]) catImg.run(stock(f), slug);
    const prodImg = sqlite.prepare("UPDATE products SET image=?, gallery=? WHERE slug=?");
    const basmati = stock("basmati-long");
    const macro = stock("rice-macro");
    const parboiled = stock("rice-parboiled");
    const cooked = stock("cooked-basmati");
    const b1509 = stock("basmati-1509");
    const field = stock("paddy-farmers");
    const gal = (...g: (string | null)[]) => JSON.stringify(g.filter(Boolean));
    prodImg.run(basmati, gal(macro, cooked, field), "1121-basmati-steam");
    prodImg.run(parboiled, gal(basmati, cooked, field), "1121-golden-sella");
    prodImg.run(b1509, gal(parboiled, cooked, field), "1509-basmati-sella");
    prodImg.run(macro, gal(basmati, cooked), "sugandha-basmati");
    prodImg.run(macro, gal(cooked, field), "sona-masoori");
    prodImg.run(parboiled, gal(macro, field), "ir64-parboiled");
    prodImg.run(stock("cumin"), "[]", "cumin-seeds");
    prodImg.run(stock("cumin"), "[]", "cumin-powder");
    prodImg.run(stock("spices"), "[]", "turmeric-finger");
    prodImg.run(stock("spices-flatlay"), "[]", "coriander-seeds");
    prodImg.run(stock("spice-bazaar"), "[]", "red-chilli");
    prodImg.run(stock("spices-flatlay"), "[]", "fennel-seeds");
    prodImg.run(stock("pulses-dals"), "[]", "kabuli-chickpeas");
    prodImg.run(stock("pulses-dals"), "[]", "toor-dal");
    const set = sqlite.prepare("INSERT OR REPLACE INTO settings (key,value) VALUES (?,?)");
    for (const [k, f] of [["operationImage", "mandi-warehouse"], ["storyImage", "paddy-farmers"], ["whyImage", "paddy-farmer"], ["fieldImage", "ship-aerial"], ["processImage1", "paddy-seedlings"], ["processImage2", "rice-drying"], ["processImage3", "rice-macro"], ["processImage4", "rice-plate"], ["processImage5", "pp-sacks"], ["processImage6", "port-aerial"], ["packImagePP", "pp-sacks-close"], ["packImageJute", "jute-sacks"]]) {
      const v = stock(f);
      if (v) set.run(k, v);
    }
  }

  const payCount = sqlite.prepare("SELECT COUNT(*) as c FROM payment_methods").get() as { c: number };
  if (payCount.c === 0) {
    const pm = sqlite.prepare("INSERT INTO payment_methods (name,kind,note,sort) VALUES (?,?,?,?)");
    pm.run("Letter of Credit", "bank", "Irrevocable LC at sight from your bank", 1);
    pm.run("SWIFT / TT", "bank", "Telegraphic transfer: advance plus balance against documents", 2);
    pm.run("CAD / D/P", "bank", "Cash against documents through banks", 3);
    pm.run("Visa", "card", "Samples and small orders", 4);
    pm.run("Mastercard", "card", "Samples and small orders", 5);
    pm.run("UPI", "card", "Domestic payments within India", 6);
  }

  const certCount = sqlite.prepare("SELECT COUNT(*) as c FROM certifications").get() as { c: number };
  if (certCount.c === 0) {
    const c = sqlite.prepare("INSERT INTO certifications (name,number,verify_url,visible,sort) VALUES (?,?,?,?,?)");
    c.run("APEDA RCMC", "", "https://apeda.gov.in", 1, 1);
    const logo = sqlite.prepare("UPDATE certifications SET logo = ? WHERE name = ?");
    c.run("IEC — DGFT", "", "https://www.dgft.gov.in", 1, 2);
    c.run("FSSAI Licence", "", "https://foscos.fssai.gov.in", 1, 3);
    c.run("GST", "", "https://services.gst.gov.in", 1, 4);
    c.run("ISO 22000", "", "", 0, 6);
    c.run("HACCP", "", "", 0, 7);
    c.run("Halal", "", "", 0, 8);
    logo.run(stock("apeda", "logos", "png"), "APEDA RCMC");
    logo.run(stock("fssai", "logos", "png"), "FSSAI Licence");
  }

  const faqCount = sqlite.prepare("SELECT COUNT(*) as c FROM faqs").get() as { c: number };
  if (faqCount.c === 0) {
    const f = sqlite.prepare("INSERT INTO faqs (question,answer,sort) VALUES (?,?,?)");
    [
      ["What is your minimum order quantity?", "One 20 ft container per variety. For private label, the same minimum applies per brand design."],
      ["Do you send samples before an order?", "Yes. We courier 500 g to 1 kg samples of each variety within 3 working days of your request. Courier cost is usually adjusted in your first order."],
      ["Which Incoterms and ports do you work with?", "We quote FOB, CFR and CIF, shipping from Mundra, Kandla or Nhava Sheva depending on the destination."],
      ["Can you pack rice under our own brand?", "Yes. We pack in BOPP, PP, non-woven and jute bags from 1 kg to 50 kg with your artwork, labelled for your country's rules. Try the Brand Studio on our Private Label page."],
      ["What payment terms do you accept?", "Irrevocable Letter of Credit at sight, or an advance with the balance against shipping documents. Terms are confirmed in the proforma invoice."],
      ["Which documents come with each shipment?", "Commercial invoice, packing list, bill of lading, certificate of origin, phytosanitary certificate, fumigation certificate, and a quality or inspection certificate. APEDA contract registration is completed before shipment."],
      ["Can we inspect the rice before it ships?", "Yes. Third-party pre-shipment inspection by SGS, Intertek or an agency you appoint can be arranged."],
      ["How long does a shipment take?", "Production and packing usually take 15–25 days after the order is confirmed. Sea transit depends on the destination port."],
    ].forEach((q, i) => f.run(q[0], q[1], i + 1));
  }

  const st = sqlite.prepare("INSERT OR IGNORE INTO settings (key,value) VALUES (?,?)");
  const defaults: Record<string, string> = {
    brandName: "Clearpath Export",
    tradingSince: "1994",
    exportSince: "2025",
    heroLine1: "Grain Trade",
    heroLine2: "Since 1994",
    heroIntro: "Three decades in India's grain markets. Now exporting Indian rice to importers worldwide.",
    stat1Value: "32", stat1Label: "Years in grain trade",
    stat2Value: "1 × 20 ft", stat2Label: "Minimum order — one container",
    stat3Value: "24 hrs", stat3Label: "Quote turnaround",
    contactName: "Export Desk",
    phone: "+91 79845 80697",
    whatsapp: "917984580697",
    email: "info@clearpathexport.com",
    address: "Registered office address — update in CMS",
    hours: "Mon–Sat, 10:00–19:00 IST",
    mapQuery: "",
    legalName: "Clearpath Export LLP",
    founderRole: "Founder & Managing Partner",
    founderQuote: "We built this business one honest batch at a time. Export is the same promise, shipped further.",
    founderCredentials: "Three decades in India's domestic grain trade\nLong-standing relationships with mills in Punjab, Haryana and South India\nPersonally reviews every export batch before it is loaded",
    leader1Role: "Export desk",
    leader1Bio: "Your first contact for quotes, samples, contracts and shipment updates.",
    leader2Role: "Quality & sourcing",
    leader2Bio: "Selects paddy and mills, runs batch testing and signs off each specification.",
    leader3Role: "Logistics & documents",
    leader3Bio: "Books containers, arranges fumigation and inspection, and prepares your document set.",
  };
  for (const [k, v] of Object.entries(defaults)) st.run(k, v);

  const admin = sqlite.prepare("SELECT COUNT(*) as c FROM users WHERE role='admin'").get() as { c: number };
  if (admin.c === 0 && process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    sqlite
      .prepare("INSERT OR IGNORE INTO users (email,name,password_hash,role,email_verified,created_at) VALUES (?,?,?,?,?,?)")
      .run(process.env.ADMIN_EMAIL.toLowerCase(), "Administrator", bcrypt.hashSync(process.env.ADMIN_PASSWORD, 12), "admin", 1, now);
  }
}

type DB = ReturnType<typeof drizzle<typeof schema>>;
const g = globalThis as unknown as { __cpdb?: DB; __cpsqlite?: Database.Database };

function init() {
  if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });
  const sqlite = new Database(DB_PATH);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");
  sqlite.exec(DDL);
  seed(sqlite);
  g.__cpsqlite = sqlite;
  g.__cpdb = drizzle(sqlite, { schema });
}

export function getDb(): DB {
  if (!g.__cpdb) init();
  return g.__cpdb!;
}

export { schema };
