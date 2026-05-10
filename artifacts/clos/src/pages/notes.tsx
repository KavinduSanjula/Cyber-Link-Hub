import { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import {
  useListNotes,
  useCreateNote,
  useUpdateNote,
  getListNotesQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { FileText, PlusCircle, Eye, Edit3 } from "lucide-react";

export default function NotesPage() {
  const { data: notes, isLoading } = useListNotes();
  const createNote = useCreateNote();
  const updateNote = useUpdateNote();
  const queryClient = useQueryClient();

  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [content, setContent] = useState("");
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);

  const selectedNote = notes?.find(n => n.id === selectedId);

  useEffect(() => {
    if (notes && notes.length > 0 && !selectedId) {
      setSelectedId(notes[0].id);
      setContent(notes[0].content);
    }
  }, [notes]);

  useEffect(() => {
    if (!selectedNote) return;
    setContent(selectedNote.content);
  }, [selectedId]);

  // Auto-save
  useEffect(() => {
    if (!selectedId || !content) return;
    const timer = setTimeout(async () => {
      setSaving(true);
      await updateNote.mutateAsync({ id: selectedId, data: { content } });
      queryClient.invalidateQueries({ queryKey: getListNotesQueryKey() });
      setSaving(false);
    }, 1200);
    return () => clearTimeout(timer);
  }, [content]);

  async function handleNew() {
    const created = await createNote.mutateAsync({ data: { dayId: 1, content: "# New Note\n" } });
    queryClient.invalidateQueries({ queryKey: getListNotesQueryKey() });
    setSelectedId(created.id);
    setContent(created.content);
  }

  return (
    <AppLayout title="Notes" subtitle="Markdown notes for each day">
      <div className="flex h-[calc(100vh-4rem)] overflow-hidden">
        {/* Sidebar list */}
        <div className="w-52 shrink-0 border-r border-border flex flex-col overflow-hidden">
          <div className="p-3 border-b border-border">
            <button
              onClick={handleNew}
              className="flex items-center gap-2 w-full px-3 py-2 text-xs text-primary bg-primary/10 border border-primary/30 rounded hover:bg-primary/20 transition-colors font-mono"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              New Note
            </button>
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-border">
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="p-3">
                  <div className="h-3 bg-muted rounded animate-pulse mb-1" />
                  <div className="h-2 bg-muted rounded w-2/3 animate-pulse" />
                </div>
              ))
            ) : notes && notes.length > 0 ? (
              notes.map(note => (
                <button
                  key={note.id}
                  onClick={() => setSelectedId(note.id)}
                  className={`w-full text-left p-3 transition-colors ${selectedId === note.id ? "bg-primary/10 border-l-2 border-primary" : "hover:bg-muted/30"}`}
                >
                  <div className="text-xs font-medium text-foreground truncate">
                    {note.content.split("\n")[0].replace(/^#+\s*/, "") || "Untitled"}
                  </div>
                  <div className="text-[10px] text-muted-foreground font-mono mt-0.5">
                    Day {note.dayId} · {new Date(note.updatedAt).toLocaleDateString()}
                  </div>
                </button>
              ))
            ) : (
              <div className="p-4 text-center text-xs text-muted-foreground">No notes yet</div>
            )}
          </div>
        </div>

        {/* Editor */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {selectedNote ? (
            <>
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-border shrink-0">
                <span className="text-xs text-muted-foreground font-mono">
                  Day {selectedNote.dayId} · {saving ? "Saving..." : `Updated ${new Date(selectedNote.updatedAt).toLocaleTimeString()}`}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setPreview(false)}
                    className={`flex items-center gap-1 px-2 py-1 text-xs rounded transition-colors ${!preview ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground"}`}
                  >
                    <Edit3 className="w-3 h-3" />Edit
                  </button>
                  <button
                    onClick={() => setPreview(true)}
                    className={`flex items-center gap-1 px-2 py-1 text-xs rounded transition-colors ${preview ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground"}`}
                  >
                    <Eye className="w-3 h-3" />Preview
                  </button>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-4">
                {preview ? (
                  <div className="prose prose-invert prose-sm max-w-none font-mono text-sm text-foreground whitespace-pre-wrap">
                    {content || <span className="text-muted-foreground">Nothing to preview.</span>}
                  </div>
                ) : (
                  <textarea
                    value={content}
                    onChange={e => setContent(e.target.value)}
                    className="w-full h-full min-h-[400px] bg-transparent text-sm font-mono text-foreground resize-none focus:outline-none placeholder:text-muted-foreground/40 leading-relaxed"
                    placeholder="Start typing your notes... (markdown supported)"
                  />
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
              <FileText className="w-12 h-12 text-muted-foreground/30 mb-3" />
              <p className="text-sm text-muted-foreground">Select or create a note</p>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
