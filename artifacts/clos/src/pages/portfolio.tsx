import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useListPortfolio, useCreatePortfolioItem, getListPortfolioQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Briefcase, PlusCircle, ExternalLink, Github, X, FileText, Code, FileSearch, Wrench } from "lucide-react";

const typeIcons: Record<string, React.ElementType> = {
  writeup: FileSearch,
  report: FileText,
  script: Code,
  tool: Wrench,
};

const typeColors: Record<string, string> = {
  writeup: "text-accent bg-accent/10 border-accent/20",
  report: "text-yellow-400 bg-yellow-400/10 border-yellow-400/20",
  script: "text-primary bg-primary/10 border-primary/20",
  tool: "text-purple-400 bg-purple-400/10 border-purple-400/20",
};

export default function PortfolioPage() {
  const { data: items, isLoading } = useListPortfolio();
  const createItem = useCreatePortfolioItem();
  const queryClient = useQueryClient();

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", type: "writeup", description: "", repositoryUrl: "", fileUrl: "" });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await createItem.mutateAsync({ data: form });
    queryClient.invalidateQueries({ queryKey: getListPortfolioQueryKey() });
    setShowForm(false);
    setForm({ title: "", type: "writeup", description: "", repositoryUrl: "", fileUrl: "" });
  }

  return (
    <AppLayout title="Portfolio" subtitle="Reports, scripts, writeups, and tools">
      <div className="p-6">
        <div className="flex items-center justify-between mb-5">
          <div className="text-xs text-muted-foreground font-mono">{items?.length ?? 0} items</div>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-3 py-1.5 text-xs text-primary bg-primary/10 border border-primary/30 rounded hover:bg-primary/20 transition-colors font-mono"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            Add Item
          </button>
        </div>

        {/* Add form modal */}
        {showForm && (
          <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-card border border-card-border rounded-lg p-5 w-full max-w-md terminal-border">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-foreground">New Portfolio Item</h3>
                <button onClick={() => setShowForm(false)} className="text-muted-foreground hover:text-foreground">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                  <label className="text-xs text-muted-foreground font-mono uppercase tracking-wider block mb-1">Title</label>
                  <input
                    value={form.title}
                    onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                    className="w-full bg-muted border border-input rounded px-3 py-1.5 text-sm text-foreground font-mono focus:outline-none focus:border-primary"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground font-mono uppercase tracking-wider block mb-1">Type</label>
                  <select
                    value={form.type}
                    onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
                    className="w-full bg-muted border border-input rounded px-3 py-1.5 text-sm text-foreground font-mono focus:outline-none focus:border-primary"
                  >
                    <option value="writeup">Writeup</option>
                    <option value="report">Report</option>
                    <option value="script">Script</option>
                    <option value="tool">Tool</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground font-mono uppercase tracking-wider block mb-1">Description</label>
                  <textarea
                    value={form.description}
                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                    className="w-full bg-muted border border-input rounded px-3 py-1.5 text-sm text-foreground font-mono focus:outline-none focus:border-primary resize-none h-20"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground font-mono uppercase tracking-wider block mb-1">Repository URL</label>
                  <input
                    value={form.repositoryUrl}
                    onChange={e => setForm(f => ({ ...f, repositoryUrl: e.target.value }))}
                    className="w-full bg-muted border border-input rounded px-3 py-1.5 text-sm text-foreground font-mono focus:outline-none focus:border-primary"
                    placeholder="https://github.com/..."
                  />
                </div>
                <div className="flex gap-2 pt-1">
                  <button type="button" onClick={() => setShowForm(false)} className="flex-1 px-3 py-1.5 text-sm border border-border rounded text-muted-foreground hover:text-foreground transition-colors">
                    Cancel
                  </button>
                  <button type="submit" disabled={createItem.isPending} className="flex-1 px-3 py-1.5 text-sm bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-colors disabled:opacity-50">
                    {createItem.isPending ? "Adding..." : "Add Item"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Items grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-40 bg-card rounded-lg animate-pulse border border-card-border" />
            ))}
          </div>
        ) : items && items.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map(item => {
              const Icon = typeIcons[item.type] ?? FileText;
              const colorCls = typeColors[item.type] ?? "text-muted-foreground bg-muted border-border";
              return (
                <div key={item.id} className="bg-card border border-card-border rounded-lg p-4 terminal-border flex flex-col">
                  <div className="flex items-start justify-between mb-3">
                    <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded border text-[10px] font-mono uppercase tracking-wider ${colorCls}`}>
                      <Icon className="w-3 h-3" />
                      {item.type}
                    </div>
                    <div className="flex items-center gap-1.5">
                      {item.repositoryUrl && (
                        <a href={item.repositoryUrl} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                          <Github className="w-4 h-4" />
                        </a>
                      )}
                      {item.fileUrl && (
                        <a href={item.fileUrl} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  </div>
                  <h3 className="text-sm font-semibold text-foreground mb-1">{item.title}</h3>
                  <p className="text-xs text-muted-foreground flex-1">{item.description}</p>
                  <div className="text-[10px] text-muted-foreground font-mono mt-3 pt-3 border-t border-border">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-48 text-center">
            <Briefcase className="w-10 h-10 text-muted-foreground/30 mb-3" />
            <p className="text-sm text-muted-foreground">No portfolio items yet</p>
            <button onClick={() => setShowForm(true)} className="mt-3 text-xs text-primary hover:underline">Add your first item</button>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
