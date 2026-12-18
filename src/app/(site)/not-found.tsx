import Link from "next/link";
export default function NotFound() {
  return (
    <section className="grid min-h-[80vh] place-items-center pt-24 text-center">
      <div className="wrap flex flex-col items-center gap-5">
        <p className="font-display text-[120px] leading-none text-navy/15">404</p>
        <h1 className="h-lg">This page has shipped elsewhere</h1>
        <Link href="/" className="btn">Back to home</Link>
      </div>
    </section>
  );
}
