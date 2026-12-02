import { useRef, useState, useEffect } from "react";
import { Brain, FileUp, Sparkles, UploadCloud } from "lucide-react";
import { DeepThinkingMode } from "../../utils/const";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

interface DocumentUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onFileSelect?: (file: FileList) => void;
  onDeepThinkingOff?: () => void;
  onDeepThinkingOn?: () => void;
}

export default function DocumentUploadModal({
  isOpen,
  onClose,
  onFileSelect,
  onDeepThinkingOff,
  onDeepThinkingOn,
}: DocumentUploadModalProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [deepThinking, setDeepThinking] = useState(
    Boolean(localStorage.getItem(DeepThinkingMode))
  );

  useEffect(() => {
    if (isOpen) {
      setDeepThinking(Boolean(localStorage.getItem(DeepThinkingMode)));
    }
  }, [isOpen]);

  const handleUploadClick = () => {
    inputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    onFileSelect?.(files);
    onClose();
    event.target.value = "";
  };

  const handleDeepThinkingToggle = (checked: boolean) => {
    setDeepThinking(checked);
    if (checked) {
      onDeepThinkingOn?.();
    } else {
      onDeepThinkingOff?.();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md border-zinc-800 bg-zinc-950 p-6 text-zinc-100 shadow-2xl">
        <DialogHeader className="text-left space-y-1.5 pb-2">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-700/60 bg-zinc-900 text-zinc-100">
              <FileUp size={18} />
            </div>
            <div>
              <DialogTitle className="text-base font-semibold text-zinc-100">
                Document Tools & Reasoning
              </DialogTitle>
              <DialogDescription className="text-xs text-zinc-400">
                Upload your files or configure how the AI model reasons
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4 pt-1">
          {/* Upload Drop/Click Area */}
          <div
            onClick={handleUploadClick}
            className="group relative flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-zinc-700/80 bg-zinc-900/40 p-6 text-center transition-all duration-200 hover:border-zinc-500 hover:bg-zinc-900/70"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-zinc-700 bg-zinc-800 text-zinc-300 transition-transform group-hover:scale-105 group-hover:text-zinc-100">
              <UploadCloud size={24} />
            </div>
            <p className="mt-3 text-sm font-semibold text-zinc-200">
              Choose files to upload
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              Select PDF or TXT documents up to 10MB
            </p>
            <Badge variant="outline" className="mt-3 border-zinc-800 bg-zinc-900 text-[10px] text-zinc-400 font-mono">
              Multiple files supported
            </Badge>
          </div>

          {/* Deep Thinking Switch Card */}
          <div className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 transition-colors hover:border-zinc-700/70">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-700/60 bg-zinc-800 text-zinc-300">
                {deepThinking ? (
                  <Sparkles size={18} className="text-zinc-100" />
                ) : (
                  <Brain size={18} className="text-zinc-400" />
                )}
              </div>
              <div className="space-y-0.5">
                <Label
                  htmlFor="deep-thinking-toggle"
                  className="text-xs font-semibold text-zinc-200 cursor-pointer"
                >
                  Deep Thinking Mode
                </Label>
                <p className="text-[11px] text-zinc-500">
                  {deepThinking
                    ? "Extended reasoning & verification active"
                    : "Standard low-latency inference"}
                </p>
              </div>
            </div>

            <Switch
              id="deep-thinking-toggle"
              checked={deepThinking}
              onCheckedChange={handleDeepThinkingToggle}
            />
          </div>
        </div>

        {/* Hidden File Input */}
        <input
          ref={inputRef}
          multiple
          type="file"
          accept=".pdf,.txt,application/pdf,text/plain"
          onChange={handleFileChange}
          className="hidden"
        />
      </DialogContent>
    </Dialog>
  );
}
