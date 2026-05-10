import { AppLayout } from "@/components/layout/AppLayout";
import { useListAchievements } from "@workspace/api-client-react";
import { Trophy, Lock } from "lucide-react";

export default function AchievementsPage() {
  const { data: achievements, isLoading } = useListAchievements();

  const earned = achievements?.filter(a => a.earned) ?? [];
  const locked = achievements?.filter(a => !a.earned) ?? [];

  return (
    <AppLayout title="Achievements" subtitle="Badges and milestones">
      <div className="p-6 space-y-6">
        {/* Earned */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Trophy className="w-4 h-4 text-yellow-400" />
            <h2 className="text-sm font-semibold text-foreground">Earned ({earned.length})</h2>
          </div>
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-24 bg-card rounded-lg animate-pulse border border-card-border" />
              ))}
            </div>
          ) : earned.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {earned.map(a => (
                <div key={a.id} className="bg-card border border-yellow-400/20 rounded-lg p-4 text-center terminal-border glow-green">
                  <div className="text-3xl mb-2">{a.icon}</div>
                  <div className="text-xs font-semibold text-foreground mb-1">{a.title}</div>
                  <div className="text-[10px] text-muted-foreground">{a.description}</div>
                  {a.earnedAt && (
                    <div className="text-[10px] text-yellow-400 font-mono mt-2">
                      {new Date(a.earnedAt).toLocaleDateString()}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-card border border-card-border rounded-lg p-8 text-center terminal-border">
              <Trophy className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No achievements earned yet</p>
              <p className="text-xs text-muted-foreground mt-1">Complete tasks and missions to earn badges</p>
            </div>
          )}
        </div>

        {/* Locked */}
        {locked.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Lock className="w-4 h-4 text-muted-foreground" />
              <h2 className="text-sm font-semibold text-muted-foreground">Locked ({locked.length})</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {locked.map(a => (
                <div key={a.id} className="bg-card border border-border/50 rounded-lg p-4 text-center opacity-50">
                  <div className="text-3xl mb-2 grayscale">{a.icon}</div>
                  <div className="text-xs font-semibold text-muted-foreground mb-1">{a.title}</div>
                  <div className="text-[10px] text-muted-foreground/70">{a.description}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
