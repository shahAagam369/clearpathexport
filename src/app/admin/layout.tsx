import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { LogoMark } from "@/components/Logo";
import { LogoutButton } from "@/components/AuthForms";
import { LiveRefresh } from "@/components/LiveRefresh";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "CMS", robots: { index: false, follow: false } };

const NAV = [
  ["/admin", "Dashboard"], ["/admin/products", "Products"], ["/admin/categories", "Categories"], ["/admin/certifications", "Certifications"], ["/admin/payments", "Payment methods"],
  ["/admin/faqs", "FAQs"], ["/admin/settings", "Site settings"], ["/admin/leads", "Quote requests"], ["/admin/customers", "Customers & logins"], ["/admin/studio", "Brand Studio"],
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  if (!admin) redirect("/account?next=/admin");
  return (
    <div className="min-h-screen bg-cream lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="bg-navy p-5 text-cream lg:sticky lg:top-0 lg:h-screen">
        <Link href="/admin" className="mb-6 flex items-center gap-3"><LogoMark light /><span className="font-display text-[18px]" style={{ color: "#FAF6EC" }}>Clearpath CMS</span></Link>
        <nav className="flex gap-1 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible" aria-label="CMS">
          {NAV.map(([href, label]) => (
            <Link key={href} href={href} className="whitespace-nowrap rounded-xl px-3 py-2.5 text-[14.5px] font-medium hover:bg-white/10" style={{ color: "#FAF6EC" }}>{label}</Link>
          ))}
        </nav>
        <div className="mt-6 hidden flex-col gap-2 text-[13px] text-sky lg:flex">
          <Link href="/" className="link-u" target="_blank">View website ↗</Link>
          <span>{admin.email}</span>
        </div>
      </aside>
      <main className="min-w-0 p-5 md:p-10">
        <div className="mb-6 flex justify-end lg:hidden"><Link href="/" className="btn btn-ghost btn-sm">View website</Link></div>
        {children}
        <div className="mt-12"><LogoutButton /></div>
      </main>
      <LiveRefresh />
    </div>
  );
}
