import { AppLayout } from "@/components/layout/AppLayout";
import {
  useGetAnalyticsOverview,
  useGetWeeklyAnalytics,
  useGetSkillsAnalytics,
  useGetRecentActivity,
} from "@workspace/api-client-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  AreaChart, Area,
  Legend,
} from "recharts";
import { BarChart3, Clock, Zap, Flame } from "lucide-react";

const chartColors = {
  primary: "hsl(160 100% 45%)",
  accent: "hsl(195 100% 50%)",
  grid: "hsl(222 30% 18%)",
  muted: "hsl(222 20% 55%)",
};

export default function AnalyticsPage() {
  const { data: overview, isLoading: lo } = useGetAnalyticsOverview();
  const { data: weekly, isLoading: lw } = useGetWeeklyAnalytics();
  const { data: skills, isLoading: ls } = useGetSkillsAnalytics();
  const { data: activity } = useGetRecentActivity();

  return (
    <AppLayout title="Analytics" subtitle="Progress tracking and skill breakdown">
      <div className="p-6 space-y-6">
        {/* Stats row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total Hours", value: overview?.totalHours?.toFixed(1), icon: Clock, color: "text-accent" },
            { label: "Tasks Completed", value: overview?.tasksCompleted, icon: Zap, color: "text-primary" },
            { label: "Active Days", value: overview?.activeDays, icon: BarChart3, color: "text-yellow-400" },
            { label: "Streak", value: `${overview?.streakCount ?? 0}d`, icon: Flame, color: "text-orange-400" },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="bg-card border border-card-border rounded-lg p-4 terminal-border">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-muted-foreground uppercase tracking-wider font-mono">{label}</span>
                <Icon className={`w-4 h-4 ${color}`} />
              </div>
              {lo ? (
                <div className="h-7 bg-muted rounded animate-pulse" />
              ) : (
                <div className={`text-2xl font-bold font-mono ${color}`}>{value ?? "—"}</div>
              )}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Weekly completion */}
          <div className="bg-card border border-card-border rounded-lg p-4 terminal-border">
            <h3 className="text-sm font-semibold text-foreground mb-4">Weekly Completion</h3>
            {lw ? (
              <div className="h-48 bg-muted rounded animate-pulse" />
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={weekly ?? []} barGap={4}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} vertical={false} />
                  <XAxis dataKey="week" tick={{ fill: chartColors.muted, fontSize: 10, fontFamily: "monospace" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: chartColors.muted, fontSize: 10, fontFamily: "monospace" }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "hsl(222 40% 11%)", border: "1px solid hsl(222 30% 20%)", borderRadius: "6px", fontSize: "12px" }}
                    labelStyle={{ color: chartColors.muted }}
                  />
                  <Bar dataKey="completed" fill={chartColors.primary} radius={[3, 3, 0, 0]} name="Completed" />
                  <Bar dataKey="total" fill={chartColors.accent} radius={[3, 3, 0, 0]} fillOpacity={0.3} name="Total" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Skill radar */}
          <div className="bg-card border border-card-border rounded-lg p-4 terminal-border">
            <h3 className="text-sm font-semibold text-foreground mb-4">Skill Breakdown</h3>
            {ls ? (
              <div className="h-48 bg-muted rounded animate-pulse" />
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <RadarChart data={skills ?? []}>
                  <PolarGrid stroke={chartColors.grid} />
                  <PolarAngleAxis dataKey="skill" tick={{ fill: chartColors.muted, fontSize: 9, fontFamily: "monospace" }} />
                  <PolarRadiusAxis tick={false} axisLine={false} />
                  <Radar name="Skills" dataKey="value" stroke={chartColors.primary} fill={chartColors.primary} fillOpacity={0.2} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Activity feed */}
        <div className="bg-card border border-card-border rounded-lg terminal-border">
          <div className="px-4 py-3 border-b border-border">
            <h3 className="text-sm font-semibold text-foreground">Recent Activity</h3>
          </div>
          <div className="divide-y divide-border max-h-60 overflow-y-auto">
            {activity && activity.length > 0 ? (
              activity.map(item => (
                <div key={item.id} className="px-4 py-3 flex items-start gap-3">
                  <div className="mt-1 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                  <div>
                    <p className="text-xs text-foreground">{item.description}</p>
                    <p className="text-[10px] text-muted-foreground font-mono mt-0.5">{new Date(item.timestamp).toLocaleString()}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="px-4 py-8 text-center text-sm text-muted-foreground">No activity logged yet</div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
