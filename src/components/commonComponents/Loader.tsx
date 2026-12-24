import { Loader2 } from "lucide-react";

export const Loader = ({ label = "Loading..." }: { label?: string }) => (
  <div className="flex h-64 items-center justify-center gap-2 text-sm text-muted-foreground">
    <Loader2 className="h-4 w-4 animate-spin" />
    {label}
  </div>
);
