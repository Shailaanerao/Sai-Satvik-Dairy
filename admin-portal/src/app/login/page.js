"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Leaf, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { adminFetch } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function checkExistingSession() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token || !active) return;
      try {
        await adminFetch("/admin/check");
        if (active) router.replace("/dashboard");
      } catch {
        // Invalid or non-admin sessions are handled by the backend check.
      }
    }
    checkExistingSession();
    return () => { active = false; };
  }, [router]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Enter your admin email and password.");
      return;
    }

    setLoading(true);
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });
      if (signInError) throw signInError;

      // The Express backend verifies the bearer token AND profiles.role = admin.
      await adminFetch("/admin/check");
      router.replace("/dashboard");
    } catch (loginError) {
      await supabase.auth.signOut();
      setError(loginError.message || "Unable to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-shell">
      <section className="login-visual">
        <div className="visual-brand"><span className="brand-mark"><Leaf size={21} /></span><span>SAI SATVIK <small>DAIRY ADMINISTRATION</small></span></div>
        <div className="visual-copy">
          <span className="eyebrow light">FARM TO FAMILY</span>
          <h1>Goodness deserves<br /><em>great management.</em></h1>
          <p>One calm, clear workspace to manage your products, orders and customers.</p>
        </div>
        <div className="visual-footer"><ShieldCheck size={17} /> Secure administrator access</div>
        <div className="visual-orb orb-one" /><div className="visual-orb orb-two" />
      </section>

      <section className="login-panel">
        <div className="login-card">
          <div className="mobile-brand"><span className="brand-mark"><Leaf size={20} /></span><b>SAI SATVIK</b></div>
          <span className="eyebrow">WELCOME BACK</span>
          <h2>Admin sign in</h2>
          <p className="login-intro">Sign in with your authorized administrator account.</p>

          <form onSubmit={handleSubmit} className="login-form">
            <label htmlFor="email">Email address</label>
            <div className="field-wrap"><Mail size={18} /><input id="email" type="email" autoComplete="username" placeholder="admin@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
            <label htmlFor="password">Password</label>
            <div className="field-wrap"><LockKeyhole size={18} /><input id="password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} required /><button className="password-toggle" type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
            {error && <div className="form-error" role="alert">{error}</div>}
            <button className="primary-button login-button" type="submit" disabled={loading}>{loading ? "Verifying access…" : "Sign in to dashboard"}</button>
          </form>
          <p className="login-security"><LockKeyhole size={14} /> Only accounts with the admin role can enter this portal.</p>
        </div>
        <div className="login-copyright">© {new Date().getFullYear()} Sai Satvik Dairy. All rights reserved.</div>
      </section>
    </main>
  );
}
