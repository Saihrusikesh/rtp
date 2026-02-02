import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Loader2, CheckCircle2, XCircle, Clock } from "lucide-react";

type Status = "pending" | "processing" | "completed" | "failed";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const normalizedStatus = status as Status;

  const variants = {
    pending: "bg-yellow-500/10 text-yellow-600 border-yellow-200 hover:bg-yellow-500/20",
    processing: "bg-blue-500/10 text-blue-600 border-blue-200 hover:bg-blue-500/20",
    completed: "bg-green-500/10 text-green-600 border-green-200 hover:bg-green-500/20",
    failed: "bg-red-500/10 text-red-600 border-red-200 hover:bg-red-500/20",
  };

  const icons = {
    pending: <Clock className="w-3 h-3 mr-1.5" />,
    processing: <Loader2 className="w-3 h-3 mr-1.5 animate-spin" />,
    completed: <CheckCircle2 className="w-3 h-3 mr-1.5" />,
    failed: <XCircle className="w-3 h-3 mr-1.5" />,
  };

  const labels = {
    pending: "Pending",
    processing: "Processing",
    completed: "Completed",
    failed: "Failed",
  };

  return (
    <Badge 
      variant="outline" 
      className={cn("px-2.5 py-1 font-medium capitalize", variants[normalizedStatus] || variants.pending, className)}
    >
      {icons[normalizedStatus] || icons.pending}
      {labels[normalizedStatus] || status}
    </Badge>
  );
}
