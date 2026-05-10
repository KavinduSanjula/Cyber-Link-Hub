import { useState } from "react";
import { useLocation } from "wouter";
import { setAuthUserId, DEMO_USER_ID } from "@/lib/auth";
import { Terminal, Shield, Lock, Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("demo@clos.io");
  const [password, setPassword] = useState("password");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setTimeout(() => {
      if (email === "demo@clos.io" && password === "password") {
        setAuthUserId(DEMO_USER_ID);
        setLocation("/dashboard");
      } else {
        setError("Invalid credentials. Use demo@clos.io / password");
        setLoading(false);
      }
    }, 600);
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      {/* Background grid */}
      <div className="absolute inset-0 bg-[linear-gradient(hsl(160_100%_45%_/_0.03)_1px,transparent_1px),linear-gradient(90deg,hsl(160_100%_45%_/_0.03)_1px,transparent_1px)] bg-[size:40px_40px]" />

      <div className="relative w-full max-w-sm">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="flex items-center justify-center w-14 h-14 rounded-lg bg-primary/10 border border-primary/30 glow-green">
              <Terminal className="w-7 h-7 text-primary" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-primary text-glow tracking-wider">CLOS</h1>
          <p className="text-sm text-muted-foreground mt-1 tracking-widest uppercase">Cyber Learning OS</p>
        </div>

        {/* Card */}
        <div className="bg-card border border-card-border rounded-lg p-6 terminal-border">
          <div className="flex items-center gap-2 mb-5 pb-4 border-b border-border">
            <Shield className="w-4 h-4 text-primary" />
            <span className="text-xs font-mono text-muted-foreground uppercase tracking-widest">Secure Access</span>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-mono text-muted-foreground mb-1.5 uppercase tracking-wider">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-muted border border-input rounded px-3 py-2 text-sm text-foreground font-mono focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-colors"
                placeholder="operator@clos.io"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-muted-foreground mb-1.5 uppercase tracking-wider">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full bg-muted border border-input rounded px-3 py-2 pr-10 text-sm text-foreground font-mono focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-colors"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="text-xs text-destructive bg-destructive/10 border border-destructive/20 rounded px-3 py-2 font-mono">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-primary-foreground font-mono font-semibold text-sm py-2.5 rounded hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed glow-green"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-3.5 h-3.5 border border-primary-foreground/50 border-t-primary-foreground rounded-full animate-spin" />
                  Authenticating...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <Lock className="w-3.5 h-3.5" />
                  Access System
                </span>
              )}
            </button>
          </form>

          <p className="text-center text-xs text-muted-foreground mt-4 font-mono">
            demo@clos.io / password
          </p>
        </div>
      </div>
    </div>
  );
}
