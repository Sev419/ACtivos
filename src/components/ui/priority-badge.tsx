import { Badge } from "@/components/ui/badge";

export function PriorityBadge({ priority, className }: { priority: string, className?: string }) {
  const normPriority = priority.toLowerCase();
  
  let colorClass = "bg-slate-100 text-slate-800 hover:bg-slate-200 border-transparent";
  
  if (normPriority === "alta") colorClass = "bg-red-100 text-red-800 hover:bg-red-200 border-transparent";
  if (normPriority === "media") colorClass = "bg-amber-100 text-amber-800 hover:bg-amber-200 border-transparent";
  if (normPriority === "baja") colorClass = "bg-green-100 text-green-800 hover:bg-green-200 border-transparent";

  return (
    <Badge variant="outline" className={`${colorClass} uppercase text-[10px] ${className || ""}`}>
      {priority}
    </Badge>
  );
}
