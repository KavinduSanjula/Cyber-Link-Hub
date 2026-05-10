import { AppLayout } from "@/components/layout/AppLayout";
import { useGetRoadmap } from "@workspace/api-client-react";
import { Link } from "wouter";
import { ChevronRight, Clock, CheckCircle2, Circle, Map } from "lucide-react";

export default function RoadmapPage() {
  const { data: roadmap, isLoading } = useGetRoadmap(1);

  if (isLoading) {
    return (
      <AppLayout title="Roadmap">
        <div className="p-6 space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-16 bg-card rounded-lg animate-pulse border border-card-border" />
          ))}
        </div>
      </AppLayout>
    );
  }

  if (!roadmap) {
    return (
      <AppLayout title="Roadmap">
        <div className="flex flex-col items-center justify-center h-64 text-center p-6">
          <Map className="w-12 h-12 text-muted-foreground/40 mb-3" />
          <p className="text-muted-foreground">No roadmap found</p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title={roadmap.title} subtitle={roadmap.description}>
      <div className="p-6 space-y-6">
        {roadmap.modules?.map((mod, mi) => (
          <div key={mod.id} className="bg-card border border-card-border rounded-lg terminal-border overflow-hidden">
            {/* Module header */}
            <div className="px-4 py-3 bg-muted/30 border-b border-border flex items-center gap-3">
              <div className="flex items-center justify-center w-6 h-6 rounded bg-primary/10 border border-primary/30 text-primary text-xs font-mono font-bold">
                {mi + 1}
              </div>
              <h2 className="text-sm font-semibold text-foreground">{mod.title}</h2>
            </div>

            {/* Weeks */}
            <div className="divide-y divide-border">
              {mod.weeks?.map(week => (
                <div key={week.id} className="px-4 py-3">
                  <div className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">
                    Week {week.weekNumber} — {week.title}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {week.days?.map(day => {
                      const done = day.completionPercent === 100;
                      const partial = day.completionPercent > 0 && day.completionPercent < 100;
                      return (
                        <Link key={day.id} href={`/roadmap/${day.id}`}>
                          <a className={`flex items-center gap-2.5 p-2.5 rounded border transition-all hover:border-primary/40 hover:bg-primary/5 ${
                            done ? "border-primary/30 bg-primary/5" :
                            partial ? "border-accent/20 bg-accent/5" :
                            "border-border bg-background/50"
                          }`}>
                            {done ? (
                              <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                            ) : (
                              <Circle className={`w-4 h-4 shrink-0 ${partial ? "text-accent" : "text-muted-foreground/40"}`} />
                            )}
                            <div className="flex-1 min-w-0">
                              <div className="text-xs font-mono text-muted-foreground">Day {day.dayNumber}</div>
                              <div className="text-xs text-foreground font-medium truncate">{day.title}</div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <span className="text-[10px] text-muted-foreground font-mono">{day.estimatedHours}h</span>
                              <ChevronRight className="w-3 h-3 text-muted-foreground/60" />
                            </div>
                          </a>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </AppLayout>
  );
}
