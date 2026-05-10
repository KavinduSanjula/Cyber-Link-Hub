import { AppLayout } from "@/components/layout/AppLayout";
import { useGetAnalyticsOverview, useGetRecentActivity, useListAchievements, useGetTodayMission } from "@workspace/api-client-react";
import { Clock, CheckCircle2, Flame, Target, Trophy, TrendingUp, ChevronRight, Zap } from "lucide-react";
import { Link } from "wouter";
import { StatusBadge, TypeBadge } from "@/components/ui/status-badge";

export default function DashboardPage() {
  const { data: overview, isLoading: loadingOverview } = useGetAnalyticsOverview();
  const { data: activity, isLoading: loadingActivity } = useGetRecentActivity();
  const { data: achievements } = useListAchievements();
  const { data: today } = useGetTodayMission();

  const earnedAchievements = achievements?.filter(a => a.earned).slice(0, 4) ?? [];

  const metrics = [
    { label: "Total Hours", value: overview?.totalHours?.toFixed(1) ?? "—", icon: Clock, color: "text-accent" },
    { label: "Tasks Done", value: overview?.tasksCompleted ?? "—", icon: CheckCircle2, color: "text-primary" },
    { label: "Completion", value: overview ? `${overview.completionPercent}%` : "—", icon: TrendingUp, color: "text-yellow-400" },
    { label: "Streak", value: overview ? `${overview.streakCount}d` : "—", icon: Flame, color: "text-orange-400" },
  ];

  return (
    <AppLayout title="Mission Control" subtitle="90-Day Cybersecurity Roadmap">
      <div className="p-6 space-y-6">
        {/* Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {metrics.map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="bg-card border border-card-border rounded-lg p-4 terminal-border">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-muted-foreground uppercase tracking-wider font-mono">{label}</span>
                <Icon className={`w-4 h-4 ${color}`} />
              </div>
              {loadingOverview ? (
                <div className="h-8 bg-muted rounded animate-pulse" />
              ) : (
                <div className={`text-2xl font-bold font-mono ${color}`}>{value}</div>
              )}
            </div>
          ))}
        </div>

        {/* Progress bar */}
        {overview && (
          <div className="bg-card border border-card-border rounded-lg p-4 terminal-border">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-foreground">Overall Progress</span>
              <span className="text-xs font-mono text-primary">{overview.completionPercent}% Complete</span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all duration-700 glow-green"
                style={{ width: `${overview.completionPercent}%` }}
              />
            </div>
            <div className="flex justify-between mt-1.5">
              <span className="text-xs text-muted-foreground font-mono">{overview.tasksCompleted} completed</span>
              <span className="text-xs text-muted-foreground font-mono">{overview.totalTasks} total tasks</span>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Today's mission */}
          <div className="bg-card border border-card-border rounded-lg terminal-border">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-foreground">Today's Mission</span>
              </div>
              <Link href="/dashboard/today" className="text-xs text-primary hover:underline flex items-center gap-1">
                Open <ChevronRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="p-4">
              {today ? (
                <div className="space-y-3">
                  <div>
                    <div className="text-xs text-muted-foreground font-mono uppercase tracking-wider mb-1">Day {today.dayNumber}</div>
                    <h3 className="text-sm font-semibold text-foreground">{today.title}</h3>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{today.objective}</p>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{today.estimatedHours}h</span>
                    <span className="flex items-center gap-1"><Zap className="w-3 h-3" />{today.tasks?.length ?? 0} tasks</span>
                  </div>
                  {today.tasks && today.tasks.length > 0 && (
                    <div className="space-y-1.5">
                      {today.tasks.slice(0, 3).map(task => (
                        <div key={task.id} className="flex items-center gap-2">
                          <div className={`w-1.5 h-1.5 rounded-full ${task.status === "completed" ? "bg-primary" : "bg-muted-foreground/40"}`} />
                          <span className={`text-xs font-mono ${task.status === "completed" ? "line-through text-muted-foreground" : "text-foreground"}`}>{task.title}</span>
                          <TypeBadge type={task.type} className="ml-auto" />
                        </div>
                      ))}
                      {today.tasks.length > 3 && (
                        <div className="text-xs text-muted-foreground pl-3.5">+{today.tasks.length - 3} more tasks</div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-6 text-center">
                  <Target className="w-8 h-8 text-muted-foreground/40 mb-2" />
                  <p className="text-sm text-muted-foreground">No mission data</p>
                </div>
              )}
            </div>
          </div>

          {/* Recent activity */}
          <div className="bg-card border border-card-border rounded-lg terminal-border">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
              <TrendingUp className="w-4 h-4 text-accent" />
              <span className="text-sm font-medium text-foreground">Recent Activity</span>
            </div>
            <div className="divide-y divide-border">
              {loadingActivity ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="px-4 py-3">
                    <div className="h-3 bg-muted rounded animate-pulse mb-1.5" />
                    <div className="h-2 bg-muted rounded w-1/2 animate-pulse" />
                  </div>
                ))
              ) : activity && activity.length > 0 ? (
                activity.slice(0, 5).map(item => (
                  <div key={item.id} className="px-4 py-3 flex items-start gap-3">
                    <div className="mt-1 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                    <div>
                      <p className="text-xs text-foreground">{item.description}</p>
                      <p className="text-[10px] text-muted-foreground font-mono mt-0.5">
                        {new Date(item.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="px-4 py-8 text-center text-sm text-muted-foreground">No recent activity</div>
              )}
            </div>
          </div>
        </div>

        {/* Achievements */}
        {earnedAchievements.length > 0 && (
          <div className="bg-card border border-card-border rounded-lg terminal-border">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-yellow-400" />
                <span className="text-sm font-medium text-foreground">Recent Achievements</span>
              </div>
              <Link href="/achievements" className="text-xs text-primary hover:underline flex items-center gap-1">
                All <ChevronRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="p-4 flex gap-3 flex-wrap">
              {earnedAchievements.map(a => (
                <div key={a.id} className="flex items-center gap-2 bg-yellow-400/5 border border-yellow-400/20 rounded-lg px-3 py-2">
                  <span className="text-lg">{a.icon}</span>
                  <div>
                    <div className="text-xs font-medium text-foreground">{a.title}</div>
                    <div className="text-[10px] text-muted-foreground">{a.description}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
