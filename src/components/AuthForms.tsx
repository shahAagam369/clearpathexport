"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Mode = "login" | "signup" | "forgot" | "reset";

export function PasswordInput({ value, onChange, autoComplete, label = "Password", id }: { value: string; onChange: (v: string) => void; autoComplete: string; label?: string; id: string }) {
  const [show, setShow] = useState(false);
  return (
    <label className="field" htmlFor={id}>
      {label}
      <span className="relative block">
        <input id={id} className="input pr-14" type={show ? "text" : "password"} value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} maxLength={128} required />
        <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} aria-pressed={show}
          className="absolute right-1.5 top-1/2 grid h-11 w-11 -translate-y-1/2 cursor-pointer place-items-center rounded-none text-mute hover:bg-cream">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" />
            {show && <path d="M3 3l18 18" />}
          </svg>
        </button>
      </span>
    </label>
  );
}

function useCountdown() {
  const [left, setLeft] = useState(0);
  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  return [left, setLeft] as const;
}

export function AuthForms({ next, error }: { next: string; error?: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [country, setCountry] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState(error ? { "google-not-configured": "Google sign-in is not set up yet.", rate: "Too many attempts. Try later.", blocked: "This account is blocked." }[error] ?? "Google sign-in failed. Try again." : "");
  const [busy, setBusy] = useState(false);
  const [lock, setLock] = useCountdown();
  const [resend, setResend] = useCountdown();

  const go = (m: Mode) => { setMode(m); setErr(""); setMsg(""); };
  const post = async (url: string, body: unknown) => {
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return (await r.json()) as { ok: boolean; error?: string; message?: string; retryAfter?: number; user?: { role: string } };
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || lock > 0) return;
    setErr(""); setMsg(""); setBusy(true);
    try {
      if (mode === "login") {
        const d = await post("/api/auth/login", { email, password: pw });
        if (!d.ok) { if (d.retryAfter) setLock(d.retryAfter); throw new Error(d.error); }
        router.replace(d.user?.role === "admin" && next === "/account" ? "/admin" : next);
        router.refresh();
      } else if (mode === "signup") {
        const d = await post("/api/auth/signup", { name, email, password: pw, company, country });
        if (!d.ok) throw new Error(d.error);
        router.replace(next);
        router.refresh();
      } else if (mode === "forgot") {
        const d = await post("/api/auth/forgot", { email });
        if (d.retryAfter) setResend(d.retryAfter);
        if (!d.ok) throw new Error(d.error);
        setMsg(d.message ?? "Code sent.");
        setMode("reset");
      } else {
        const d = await post("/api/auth/reset", { email, code, password: pw });
        if (!d.ok) throw new Error(d.error);
        setMsg(d.message ?? "Password updated.");
        setPw(""); setCode(""); setMode("login");
      }
    } catch (x) {
      setErr((x as Error).message || "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  const resendCode = async () => {
    if (resend > 0) return;
    setErr("");
    const d = await post("/api/auth/forgot", { email });
    if (d.retryAfter) setResend(d.retryAfter);
    if (!d.ok) setErr(d.error ?? "");
    else setMsg("A new code has been sent.");
  };

  const titles: Record<Mode, string> = { login: "Log in", signup: "Create your account", forgot: "Reset your password", reset: "Enter your code" };

  return (
    <div className="card mx-auto flex w-full max-w-[480px] flex-col gap-6 p-7 md:p-10">
      {(mode === "login" || mode === "signup") && (
        <div className="grid grid-cols-2 rounded-none bg-cream p-1" role="tablist">
          {(["login", "signup"] as const).map((m) => (
            <button key={m} role="tab" aria-selected={mode === m} onClick={() => go(m)} className="min-h-[44px] cursor-pointer rounded-none text-[14.5px] font-semibold transition-all duration-300" style={mode === m ? { background: "#0E1E3A", color: "#fff" } : { color: "#0E1E3A" }}>
              {m === "login" ? "Log in" : "Sign up"}
            </button>
          ))}
        </div>
      )}
      <h1 className="h-md">{titles[mode]}</h1>

      {(mode === "login" || mode === "signup") && (
        <>
          <a href="/api/auth/google" className="btn btn-ghost w-full">
            <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.6 13.2l7.8 6.1C12.3 13.6 17.6 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4 7.1-10 7.1-17.5z"/><path fill="#FBBC05" d="M10.4 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.8-4.7l-7.8-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.8-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.4 0-11.7-4.1-13.6-9.8l-7.8 6.1C6.6 42.6 14.6 48 24 48z"/></svg>
            Continue with Google
          </a>
          <div className="flex items-center gap-3 text-[13px] text-mute"><span className="h-px flex-1 bg-line" />or with email<span className="h-px flex-1 bg-line" /></div>
        </>
      )}

      <form className="flex flex-col gap-4" onSubmit={submit} noValidate>
        {mode === "signup" && (
          <>
            <label className="field">Full name<input className="input" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} required /></label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="field">Company<input className="input" autoComplete="organization" value={company} onChange={(e) => setCompany(e.target.value)} maxLength={120} /></label>
              <label className="field">Country<input className="input" autoComplete="country-name" value={country} onChange={(e) => setCountry(e.target.value)} maxLength={60} /></label>
            </div>
          </>
        )}
        <label className="field">Email<input className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={160} required readOnly={mode === "reset"} /></label>
        {mode === "reset" && (
          <label className="field">6-digit code<input className="input tracking-[0.4em]" inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} required /></label>
        )}
        {mode !== "forgot" && (
          <PasswordInput id="pw" label={mode === "reset" ? "New password" : "Password"} value={pw} onChange={setPw} autoComplete={mode === "login" ? "current-password" : "new-password"} />
        )}
        {(mode === "signup" || mode === "reset") && <p className="-mt-2 text-[12.5px] text-mute">At least 8 characters, with a letter and a number.</p>}

        {err && <p className="err" role="alert">{err}</p>}
        {msg && <p className="ok" role="status">{msg}</p>}

        <button type="submit" className="btn mt-1 w-full" disabled={busy || lock > 0}>
          {lock > 0 ? `Try again in ${lock}s` : busy ? "Please wait…" : { login: "Log in", signup: "Create account", forgot: "Send code", reset: "Set new password" }[mode]}
        </button>
      </form>

      <div className="flex flex-wrap justify-between gap-3 text-[14px]">
        {mode === "login" && <button className="link-u cursor-pointer font-semibold" onClick={() => go("forgot")}>Forgot password?</button>}
        {mode === "reset" && (
          <button className="link-u cursor-pointer font-semibold disabled:opacity-50" disabled={resend > 0} onClick={resendCode}>
            {resend > 0 ? `Resend code in ${resend}s` : "Resend code"}
          </button>
        )}
        {(mode === "forgot" || mode === "reset") && <button className="link-u cursor-pointer font-semibold" onClick={() => go("login")}>Back to log in</button>}
      </div>
    </div>
  );
}

export function LogoutButton() {
  const router = useRouter();
  return (
    <button className="btn btn-ghost" onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); router.replace("/account"); router.refresh(); }}>
      Log out
    </button>
  );
}
