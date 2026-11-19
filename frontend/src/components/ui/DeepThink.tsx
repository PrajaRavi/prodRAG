import { Brain, Sparkles } from "lucide-react";
import { toast } from "react-toastify";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface DeepThinkToggleProps {
  enabled: boolean;
  onChange: (enabled: boolean) => void;
}

export default function DeepThinkToggle({
  enabled,
  onChange,
}: DeepThinkToggleProps) {
  const handleToggle = (nextState: boolean) => {
    onChange(nextState);

    if (nextState) {
      toast.warn(
        "Deep Think is enabled. LLM responses may take longer to generate.",
        {
          position: "top-right",
          autoClose: 3500,
        }
      );
    }
  };

  return (
    <div
      onClick={() => handleToggle(!enabled)}
      className={cn(
        "group flex cursor-pointer items-center justify-between rounded-xl border p-3 transition-all",
        enabled
          ? "border-zinc-700 bg-zinc-800/80 shadow-sm"
          : "border-zinc-800 bg-zinc-900/50 hover:border-zinc-700 hover:bg-zinc-900/80"
      )}
    >
      <div className="flex items-center gap-3">
        <div
          className={cn(
            "flex h-8 w-8 items-center justify-center rounded-lg border transition-colors",
            enabled
              ? "border-zinc-600 bg-zinc-700 text-zinc-100"
              : "border-zinc-800 bg-zinc-900 text-zinc-400 group-hover:text-zinc-200"
          )}
        >
          {enabled ? <Sparkles size={16} /> : <Brain size={16} />}
        </div>

        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                "text-xs font-semibold transition-colors",
                enabled ? "text-zinc-100" : "text-zinc-300"
              )}
            >
              Deep Think
            </span>
            {enabled && (
              <Badge variant="outline" className="border-zinc-700 bg-zinc-750 px-1 py-0 text-[9px] font-mono text-zinc-300">
                Active
              </Badge>
            )}
          </div>
          <span className="text-[10px] text-zinc-500">
            {enabled ? "Enhanced multi-step reasoning" : "Standard low-latency inference"}
          </span>
        </div>
      </div>

      <Switch
        checked={enabled}
        onCheckedChange={handleToggle}
        className="pointer-events-none"
      />
    </div>
  );
}
