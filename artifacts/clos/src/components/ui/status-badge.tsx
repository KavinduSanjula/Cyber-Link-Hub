import { cn } from "@/lib/utils";

const statusColors: Record<string, string> = {
  not_started: "text-muted-foreground bg-muted/50 border-muted-foreground/20",
  in_progress: "text-accent bg-accent/10 border-accent/30",
  completed: "text-primary bg-primary/10 border-primary/30",
  validated: "text-primary bg-primary/20 border-primary/40",
  mastered: "text-yellow-400 bg-yellow-400/10 border-yellow-400/30",
};

const statusLabels: Record<string, string> = {
  not_started: "Not Started",
  in_progress: "In Progress",
  completed: "Completed",
  validated: "Validated",
  mastered: "Mastered",
};

const typeColors: Record<string, string> = {
  theory: "text-blue-400 bg-blue-400/10 border-blue-400/30",
  lab: "text-primary bg-primary/10 border-primary/30",
  validation: "text-accent bg-accent/10 border-accent/30",
  deliverable: "text-yellow-400 bg-yellow-400/10 border-yellow-400/30",
  review: "text-purple-400 bg-purple-400/10 border-purple-400/30",
};

interface StatusBadgeProps {
  status: string;
  className?: string;
}

interface TypeBadgeProps {
  type: string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span className={cn(
      "inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium uppercase tracking-wider border",
      statusColors[status] ?? "text-muted-foreground bg-muted border-border",
      className
    )}>
      {statusLabels[status] ?? status}
    </span>
  );
}

export function TypeBadge({ type, className }: TypeBadgeProps) {
  return (
    <span className={cn(
      "inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium uppercase tracking-wider border",
      typeColors[type] ?? "text-muted-foreground bg-muted border-border",
      className
    )}>
      {type}
    </span>
  );
}
