import { useState, useEffect, useRef } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import {
  useGetTodayMission,
  useUpdateTaskStatus,
  useStartTimer,
  useStopTimer,
  getGetTodayMissionQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Clock, Play, Square, CheckCircle2, ExternalLink, Target, Zap } from "lucide-react";
import { TypeBadge, StatusBadge } from "@/components/ui/status-badge";

export default function TodayPage() {
  const { data: day, isLoading } = useGetTodayMission();
  const updateStatus = useUpdateTaskStatus();
  const startTimer = useStartTimer();
  const stopTimer = useStopTimer();
  const queryClient = useQueryClient();

  const [activeLogId, setActiveLogId] = useState<number | null>(null);
  const [activeTaskId, setActiveTaskId] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  function startInterval() {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => setElapsed(e => e + 1), 1000);
  }

  useEffect(() => {
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, []);

  function formatTime(s: number) {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return h > 0
      ? `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`
      : `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  }

  async function handleStart(taskId: number) {
    const result = await startTimer.mutateAsync({ data: { taskId } });
    setActiveLogId(result.id);
    setActiveTaskId(taskId);
    setElapsed(0);
    startInterval();
    updateStatus.mutate({ id: taskId, data: { status: "in_progress" } }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetTodayMissionQueryKey() })
    });
  }

  async function handleStop() {
    if (!activeLogId) return;
    if (intervalRef.current) clearInterval(intervalRef.current);
    await stopTimer.mutateAsync({ data: { logId: activeLogId } });
    setActiveLogId(null);
    setActiveTaskId(null);
    setElapsed(0);
    queryClient.invalidateQueries({ queryKey: getGetTodayMissionQueryKey() });
  }

  function handleComplete(taskId: number) {
    updateStatus.mutate({ id: taskId, data: { status: "completed" } }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetTodayMissionQueryKey() })
    });
  }

  const tasks = day?.tasks ?? [];
  const completed = tasks.filter(t => t.status === "completed" || t.status === "validated" || t.status === "mastered").length;
  const pct = tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0;

  if (isLoading) {
    return (
      <AppLayout title="Today's Mission">
        <div className="p-6 space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-20 bg-card rounded-lg animate-pulse border border-card-border" />
          ))}
        </div>
      </AppLayout>
    );
  }

  if (!day) {
    return (
      <AppLayout title="Today's Mission">
        <div className="flex flex-col items-center justify-center h-64 text-center p-6">
          <Target className="w-12 h-12 text-muted-foreground/40 mb-3" />
          <p className="text-muted-foreground">No mission data available</p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title={`Day ${day.dayNumber}: ${day.title}`} subtitle={day.objective}>
      <div className="p-6 space-y-5">
        {/* Progress + Timer row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Progress */}
          <div className="bg-card border border-card-border rounded-lg p-4 terminal-border">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Mission Progress</span>
              <span className="text-xs font-mono text-primary">{pct}%</span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden mb-2">
              <div className="h-full bg-primary rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
            </div>
            <div className="flex justify-between text-xs text-muted-foreground font-mono">
              <span>{completed}/{tasks.length} tasks</span>
              <span>{day.estimatedHours}h estimated</span>
            </div>
          </div>

          {/* Timer */}
          <div className="bg-card border border-card-border rounded-lg p-4 terminal-border">
            <div className="flex items-center gap-2 mb-3">
              <Clock className="w-4 h-4 text-accent" />
              <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Timer</span>
            </div>
            <div className="font-mono text-3xl text-accent mb-3 tracking-widest">{formatTime(elapsed)}</div>
            {activeLogId ? (
              <button
                onClick={handleStop}
                disabled={stopTimer.isPending}
                className="flex items-center gap-2 px-4 py-1.5 bg-destructive/10 border border-destructive/30 text-destructive text-sm rounded hover:bg-destructive/20 transition-colors disabled:opacity-50"
              >
                <Square className="w-3.5 h-3.5" />
                Stop Timer
              </button>
            ) : (
              <p className="text-xs text-muted-foreground font-mono">Start a task below to track time</p>
            )}
          </div>
        </div>

        {/* Tasks */}
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider">Tasks</h2>
          {tasks.map(task => {
            const isDone = task.status === "completed" || task.status === "validated" || task.status === "mastered";
            const isActive = activeTaskId === task.id;
            return (
              <div
                key={task.id}
                className={`bg-card border rounded-lg p-4 transition-all ${isActive ? "border-accent/40 glow-cyan" : isDone ? "border-primary/20" : "border-card-border"} terminal-border`}
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => !isDone && handleComplete(task.id)}
                    disabled={isDone || updateStatus.isPending}
                    className="mt-0.5 shrink-0"
                  >
                    <CheckCircle2 className={`w-5 h-5 transition-colors ${isDone ? "text-primary" : "text-muted-foreground/40 hover:text-primary/60"}`} />
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center flex-wrap gap-2 mb-1">
                      <span className={`text-sm font-medium ${isDone ? "line-through text-muted-foreground" : "text-foreground"}`}>
                        {task.title}
                      </span>
                      <TypeBadge type={task.type} />
                      <StatusBadge status={task.status} />
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground font-mono">
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{task.durationMinutes}min</span>
                    </div>
                    {/* Resources */}
                    {task.resources && task.resources.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {task.resources.map(r => (
                          <a
                            key={r.id}
                            href={r.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[10px] text-accent bg-accent/10 border border-accent/20 rounded px-2 py-0.5 hover:bg-accent/20 transition-colors font-mono"
                          >
                            {r.platform}
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                  {/* Start button */}
                  {!isDone && !isActive && (
                    <button
                      onClick={() => handleStart(task.id)}
                      disabled={!!activeLogId || startTimer.isPending}
                      className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 border border-primary/30 text-primary text-xs rounded hover:bg-primary/20 transition-colors disabled:opacity-40 font-mono"
                    >
                      <Play className="w-3 h-3" />
                      Start
                    </button>
                  )}
                  {isActive && (
                    <div className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 bg-accent/10 border border-accent/30 text-accent text-xs rounded font-mono animate-pulse">
                      <Zap className="w-3 h-3" />
                      Active
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
}
