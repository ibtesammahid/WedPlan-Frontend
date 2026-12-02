import Badge from "./badge";
import { STATUS_STYLES } from "@/lib/constants";
import { titleCase } from "@/lib/utils";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export default function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <Badge className={`${STATUS_STYLES[status] ?? STATUS_STYLES.pending} ${className ?? ""}`}>
      {titleCase(status)}
    </Badge>
  );
}
