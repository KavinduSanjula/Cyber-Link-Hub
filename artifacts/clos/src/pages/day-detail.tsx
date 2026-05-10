import { AppLayout } from "@/components/layout/AppLayout";
import {
  useGetDay,
  useUpdateTaskStatus,
  useListNotes,
  useCreateNote,
  useUpdateNote,
  getGetDayQueryKey,
  getListNotesQueryKey,
} from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { CheckCircle2, Circle, ExternalLink, FileText, ChevronLeft, Clock } from "lucide-react";
import { TypeBadge, StatusBadge } from "@/components/ui/status-badge";

export default function DayDetailPage() {
  const { id } = useParams<{ id: string }>();
  const dayId = parseInt(id, 10);
  const { data: day, isLoading } = useGetDay(dayId, { query: { enabled: !!dayId } });
  const { data: notes } = useListNotes({ params: { dayId } }, { query: { enabled: !!dayId } });
  const createNote = useCreateNote();
  const updateNote = useUpdateNote();
  const updateStatus = useUpdateTaskStatus();
  const queryClient = useQueryClient();

  const [noteContent, setNoteContent] = useState("");
  const [noteId, setNoteId] = useState<number | null>(null);
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (notes && notes.length > 0) {
      setNoteContent(notes[0].content);
      setNoteId(notes[0].id);
    }
  }, [notes]);

  // Auto-save
  useEffect(() => {
    if (!noteContent) return;
    const timer = setTimeout(async () => {
      setSaving(true);
      try {
        if (noteId) {
          await updateNote.mutateAsync({ id: noteId, data: { content: noteContent } });
        } else {
          const created = await createNote.mutateAsync({ data: { dayId, content: noteContent } });
          setNoteId(created.id);
        }
        queryClient.invalidateQueries({ queryKey: getListNotesQueryKey({ dayId }) });
      } finally {
        setSaving(false);
      }
    }, 1200);
    return () => clearTimeout(timer);
  }, [noteContent]);

  function handleComplete(taskId: number) {
    updateStatus.mutate({ id: taskId, data: { status: "completed" } }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetDayQueryKey(dayId) })
    });
  }

  if (isLoading) {
    return (
      <AppLayout title="Day Detail">
        <div className="p-6 space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-16 bg-card rounded-lg animate-pulse border border-card-border" />
          ))}
        </div>
      </AppLayout>
    );
  }

  if (!day) {
    return (
      <AppLayout title="Day Not Found">
        <div className="p-6 text-center text-muted-foreground">Day not found.</div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title={`Day ${day.dayNumber}: ${day.title}`} subtitle={day.objective}>
      <div className="p-6 space-y-5">
        <Link href="/roadmap" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors font-mono">
          <ChevronLeft className="w-3.5 h-3.5" />
          Back to Roadmap
        </Link>

        {/* Day info */}
        <div className="bg-card border border-card-border rounded-lg p-4 terminal-border">
          <div className="flex items-center gap-4 text-xs text-muted-foreground font-mono">
            <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{day.estimatedHours}h estimated</span>
            <span>{day.tasks?.length ?? 0} tasks</span>
          </div>
        </div>

        {/* Tasks */}
        <div className="space-y-2">
          <h2 className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Tasks</h2>
          {day.tasks?.map(task => {
            const isDone = task.status === "completed" || task.status === "validated" || task.status === "mastered";
            return (
              <div key={task.id} className="bg-card border border-card-border rounded-lg p-3 terminal-border">
                <div className="flex items-start gap-3">
                  <button onClick={() => !isDone && handleComplete(task.id)} disabled={isDone} className="mt-0.5 shrink-0">
                    {isDone
                      ? <CheckCircle2 className="w-4 h-4 text-primary" />
                      : <Circle className="w-4 h-4 text-muted-foreground/40 hover:text-primary/60" />
                    }
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center flex-wrap gap-2">
                      <span className={`text-sm ${isDone ? "line-through text-muted-foreground" : "text-foreground"}`}>{task.title}</span>
                      <TypeBadge type={task.type} />
                      <StatusBadge status={task.status} />
                    </div>
                    <div className="text-xs text-muted-foreground font-mono mt-0.5">{task.durationMinutes}min</div>
                    {task.resources && task.resources.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {task.resources.map(r => (
                          <a
                            key={r.id}
                            href={r.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[10px] text-accent bg-accent/10 border border-accent/20 rounded px-2 py-0.5 hover:bg-accent/20 font-mono"
                          >
                            {r.title}
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Notes */}
        <div className="bg-card border border-card-border rounded-lg terminal-border">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-accent" />
              <span className="text-sm font-medium text-foreground">Notes</span>
            </div>
            <div className="flex items-center gap-2">
              {saving && <span className="text-[10px] text-muted-foreground font-mono animate-pulse">Saving...</span>}
              <button
                onClick={() => setPreview(!preview)}
                className="text-xs text-muted-foreground hover:text-foreground font-mono border border-border px-2 py-0.5 rounded"
              >
                {preview ? "Edit" : "Preview"}
              </button>
            </div>
          </div>
          <div className="p-4">
            {preview ? (
              <div className="prose prose-invert prose-sm max-w-none min-h-[120px] text-foreground whitespace-pre-wrap font-mono text-sm">
                {noteContent || <span className="text-muted-foreground">No notes yet.</span>}
              </div>
            ) : (
              <textarea
                value={noteContent}
                onChange={e => setNoteContent(e.target.value)}
                className="w-full min-h-[120px] bg-transparent text-sm font-mono text-foreground resize-none focus:outline-none placeholder:text-muted-foreground/50"
                placeholder="Write your notes here (markdown supported)..."
              />
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
