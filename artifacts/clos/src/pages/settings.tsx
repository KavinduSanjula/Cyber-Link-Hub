import { AppLayout } from "@/components/layout/AppLayout";
import { useGetMe } from "@workspace/api-client-react";
import { User, Github, Mail, Calendar } from "lucide-react";

export default function SettingsPage() {
  const { data: user, isLoading } = useGetMe();

  return (
    <AppLayout title="Settings" subtitle="Account and profile">
      <div className="p-6 max-w-xl">
        <div className="bg-card border border-card-border rounded-lg terminal-border overflow-hidden">
          <div className="px-4 py-3 border-b border-border bg-muted/20">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-foreground">Profile</span>
            </div>
          </div>
          {isLoading ? (
            <div className="p-4 space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-10 bg-muted rounded animate-pulse" />
              ))}
            </div>
          ) : user ? (
            <div className="p-4 space-y-4">
              {/* Avatar */}
              <div className="flex items-center gap-4">
                {user.avatar ? (
                  <img src={user.avatar} alt={user.name} className="w-14 h-14 rounded-full border-2 border-primary/30" />
                ) : (
                  <div className="w-14 h-14 rounded-full bg-primary/10 border-2 border-primary/30 flex items-center justify-center">
                    <User className="w-6 h-6 text-primary" />
                  </div>
                )}
                <div>
                  <div className="text-base font-semibold text-foreground">{user.name}</div>
                  <div className="text-xs text-muted-foreground font-mono">Operator ID #{user.id}</div>
                </div>
              </div>

              <div className="space-y-3 pt-2 border-t border-border">
                <div>
                  <label className="text-xs text-muted-foreground font-mono uppercase tracking-wider block mb-1.5">
                    <Mail className="w-3 h-3 inline mr-1" />Email
                  </label>
                  <input
                    value={user.email}
                    readOnly
                    className="w-full bg-muted border border-input rounded px-3 py-2 text-sm text-foreground font-mono opacity-70 cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground font-mono uppercase tracking-wider block mb-1.5">
                    Name
                  </label>
                  <input
                    defaultValue={user.name}
                    className="w-full bg-muted border border-input rounded px-3 py-2 text-sm text-foreground font-mono focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground font-mono uppercase tracking-wider block mb-1.5">
                    <Github className="w-3 h-3 inline mr-1" />GitHub Username
                  </label>
                  <input
                    defaultValue={user.githubUsername ?? ""}
                    placeholder="your-github-handle"
                    className="w-full bg-muted border border-input rounded px-3 py-2 text-sm text-foreground font-mono focus:outline-none focus:border-primary"
                  />
                </div>
                <div className="text-xs text-muted-foreground font-mono flex items-center gap-1 pt-1">
                  <Calendar className="w-3 h-3" />
                  Member since {new Date(user.createdAt).toLocaleDateString()}
                </div>
              </div>

              <button className="mt-2 px-4 py-2 text-sm bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-colors font-mono">
                Save Changes
              </button>
            </div>
          ) : (
            <div className="p-6 text-center text-sm text-muted-foreground">Failed to load user</div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
