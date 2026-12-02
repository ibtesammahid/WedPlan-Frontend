import Badge from "./badge";
import { STATUS_STYLES } from "@/lib/constants";
import { titleCase } from "@/lib/utils";

export default function StatusBadge({ status, className }) {
  return (
    <Badge className={`${STATUS_STYLES[status] ?? STATUS_STYLES.pending} ${className ?? ""}`}>
      {titleCase(status)}
    </Badge>
  );
}
