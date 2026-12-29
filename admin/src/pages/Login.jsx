import { useState } from "react";
import { request } from "../api.js";

export default function Login({ onLogin, notify }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      const result = await request("/admin/login", { method: "POST", body: JSON.stringify({ email: form.get("email"), password: form.get("password") }) });
      sessionStorage.setItem("vinyl-admin-token", result.token);
      onLogin(result.email);
      notify("Signed in successfully.");
    } catch (cause) {
      setError(cause.message);
      notify(cause.message, "error");
    } finally { setBusy(false); }
  }
  return <main className="grid min-h-screen place-items-center bg-[radial-gradient(circle_at_50%_30%,#353027,#171512_67%)] p-6">
    <form className="w-full max-w-[440px] border border-[#38352f] bg-[#211f1a] p-[46px] text-[#f5f2eb] max-[500px]:p-7" onSubmit={submit}>
      <div className="grid justify-items-start gap-1"><img className="h-8 w-[155px] object-contain object-left" src="/vinyl-logo-gold.webp" alt="Vinyl Wine Bar & Shop" /><span className="font-mono text-[8px] tracking-[0.21em] text-[#9e9788]">ADMINISTRATION</span></div>
      <p className="mt-[46px] font-mono text-[9px] uppercase tracking-[0.16em] text-[#9b875c]">WELCOME BACK</p><h1 className="my-2.5 font-display text-[42px] font-normal leading-[1.1]">Sign in</h1>
      <p className="mb-[27px] mt-0 text-[13px] leading-[1.7] text-[#b7b1a7]">Manage your pages, wine trips, gallery images, events, and guest messages.</p>
      <label className="my-[18px] grid gap-2 text-[11px] font-semibold">Email address<input className="border-[#49463e] bg-[#191815] text-white" name="email" type="email" autoComplete="username" required /></label>
      <div className="my-[18px] grid gap-2 text-[11px] font-semibold">
        <label htmlFor="admin-password">Password</label>
        <div className="relative">
          <input id="admin-password" className="border-[#49463e] bg-[#191815] pr-16 text-white" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required />
          <button type="button" className="absolute inset-y-0 right-1 px-3 font-mono text-[9px] uppercase tracking-[0.12em] text-[#c8b07c] hover:text-white" aria-label={showPassword ? "Hide password" : "Show password"} aria-controls="admin-password" aria-pressed={showPassword} onClick={() => setShowPassword((visible) => !visible)}>{showPassword ? "Hide" : "Show"}</button>
        </div>
      </div>
      {error && <p className="text-xs leading-relaxed text-[#a8392b]" role="alert">{error}</p>}
      <button className="mt-[13px] min-h-[46px] w-full cursor-pointer rounded-sm border border-transparent bg-[#d3b36c] px-4 text-[11px] font-semibold text-[#211c12] disabled:cursor-wait disabled:opacity-60" disabled={busy}>{busy ? "Signing in…" : "Sign in securely"}</button>
    </form>
  </main>;
}
