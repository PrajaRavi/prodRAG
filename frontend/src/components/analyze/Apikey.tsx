import { KeyRound, Check, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useUser } from "../../context/Global";

interface ApiKeysProps {
  pinecone?: string;
  groq: string;
  gemini: string;
  ConfigureAPIkey: () => Promise<void>;
  ConfigAPiKeySignal: boolean;
  onChange: (key: "pinecone" | "groq" | "gemini", value: string) => void;
}

export default function ApiKeys({
  groq,
  gemini,
  onChange,
  ConfigureAPIkey,
  ConfigAPiKeySignal,
}: ApiKeysProps) {
  const { user } = useUser();

  return (
    <section className="border-b border-zinc-800/80 p-4 bg-zinc-950/40">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md border border-zinc-700/60 bg-zinc-900 text-zinc-300">
            <KeyRound size={14} />
          </div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-200">
            API Configuration
          </h2>
        </div>

        {user.api_configured && (
          <Badge variant="outline" className="gap-1 border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-[10px] font-medium">
            <Check size={11} />
            <span>Configured</span>
          </Badge>
        )}
      </div>

      <div className="space-y-3">
        <div className="space-y-1.5">
          <Label className="text-[11px] font-medium text-zinc-400">
            Groq API Key
          </Label>
          <Input
            type="password"
            placeholder="gsk_••••••••••••••••"
            value={groq}
            onChange={(e) => onChange("groq", e.target.value)}
            className="h-8 border-zinc-800 bg-zinc-900/80 text-xs text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-600 focus-visible:ring-zinc-700"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-[11px] font-medium text-zinc-400">
            Gemini API Key
          </Label>
          <Input
            type="password"
            placeholder="AIzaSy••••••••••••••••"
            value={gemini}
            onChange={(e) => onChange("gemini", e.target.value)}
            className="h-8 border-zinc-800 bg-zinc-900/80 text-xs text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-600 focus-visible:ring-zinc-700"
          />
        </div>

        <Button
          onClick={ConfigureAPIkey}
          disabled={!gemini.trim() || !groq.trim() || ConfigAPiKeySignal}
          size="sm"
          className="w-full gap-2 text-xs font-medium shadow-sm"
        >
          {ConfigAPiKeySignal ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Configuring...</span>
            </>
          ) : (
            "Save & Configure"
          )}
        </Button>
      </div>
    </section>
  );
}
