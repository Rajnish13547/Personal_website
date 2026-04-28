import { Loader2, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Navigate, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useAuth } from "../contexts/AuthContext";

export default function Login() {
  const { t } = useTranslation();
  const { user, login } = useAuth();
  const nav = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/admin" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await login(username, password);
      toast.success("Welcome back");
      nav("/admin");
    } catch (err) {
      toast.error(t("admin.loginFailed"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background text-foreground">
      <div className="hidden lg:flex flex-col justify-between p-12 bg-foreground text-background relative overflow-hidden">
        <div className="font-black tracking-tighter text-2xl">
          rajnish<span className="text-primary">.</span>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-background/60 mb-4">
            Admin only
          </p>
          <h1 className="text-5xl font-black tracking-tighter leading-none">
            Quiet corner of the internet.
          </h1>
          <p className="mt-6 text-base text-background/70 max-w-md">
            Sign in to update bio, manage travel posts, and upload images.
          </p>
        </div>
        <p className="text-xs text-background/40 uppercase tracking-[0.25em]">
          © {new Date().getFullYear()}
        </p>
      </div>

      <div className="flex items-center justify-center p-8">
        <form
          onSubmit={submit}
          data-testid="login-form"
          className="w-full max-w-sm space-y-6"
        >
          <div>
            <div className="inline-flex items-center justify-center h-12 w-12 rounded-md border border-primary/40 bg-primary/5 text-primary mb-6">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h2 className="text-3xl font-black tracking-tighter">
              {t("admin.loginTitle")}
            </h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-[0.2em] text-foreground/60">
                {t("admin.username")}
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                data-testid="login-username-input"
                className="mt-2 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-[0.2em] text-foreground/60">
                {t("admin.password")}
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                data-testid="login-password-input"
                className="mt-2 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>

          <Button
            type="submit"
            disabled={busy}
            data-testid="login-submit-button"
            className="w-full"
          >
            {busy ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> …
              </>
            ) : (
              t("admin.signIn")
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
