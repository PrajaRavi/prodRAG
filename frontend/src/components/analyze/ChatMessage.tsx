import { useState } from "react";
import {
  Bot,
  User,
  ChevronDown,
  RefreshCw,
  Sparkles,
  Minimize2,
  Lightbulb,
  Copy,
  Check,
  BookOpen,
} from "lucide-react";

import type { ChatHistory, Doc } from "../../types";
import MarkdownRenderer from "../MarkdownRenderer";
import TypingIndicator from "../ThinkingIndicator";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";

interface Props {
  message: ChatHistory;
  IsStreaming: boolean;
  sources: Doc[] | undefined;
  onRegenerate?: (message: ChatHistory) => void;
  onImprove?: (message: ChatHistory) => void;
  onMakeShorter?: (message: ChatHistory) => void;
  onExplainSimply?: (message: ChatHistory) => void;
}

export default function ChatMessage({
  message,
  sources,
  IsStreaming,
  onRegenerate,
  onImprove,
  onMakeShorter,
  onExplainSimply,
}: Props) {
  const isUser = message.role === "user";
  const [showCitations, setShowCitations] = useState(false);
  const [copied, setCopied] = useState(false);

  const isCurrentStreamingMessage =
    IsStreaming &&
    String(localStorage.getItem("curr_msg_id")) === String(message.id);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      console.error("Failed to copy message:", error);
    }
  };

  return (
    <div
      className={cn(
        "flex w-full gap-3",
        isUser ? "justify-end" : "justify-start"
      )}
    >
      {/* AI Avatar */}
      {!isUser && (
        <Avatar className="h-8 w-8 shrink-0 border border-zinc-700/80 bg-zinc-900 shadow-sm">
          <AvatarFallback className="bg-zinc-900 text-zinc-200">
            <Bot size={16} />
          </AvatarFallback>
        </Avatar>
      )}

      <div
        className={cn(
          "relative max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed sm:max-w-[78%] shadow-sm",
          isUser
            ? "rounded-br-sm border border-zinc-700/70 bg-zinc-800 text-zinc-100"
            : "rounded-bl-sm border border-zinc-800/80 bg-zinc-900/60 text-zinc-200 backdrop-blur"
        )}
      >
        {/* Thinking indicator */}
        {isCurrentStreamingMessage && (
          <TypingIndicator text="Reasoning over retrieved chunks..." />
        )}

        {/* Message content */}
        <MarkdownRenderer content={message.content} />

        {/* Citations & Sources */}
        {!isUser && sources && sources.length > 0 && (
          <Collapsible
            open={showCitations}
            onOpenChange={setShowCitations}
            className="mt-3.5 border-t border-zinc-800/80 pt-2.5"
          >
            <CollapsibleTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="flex w-full items-center justify-between h-8 px-2 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60"
              >
                <div className="flex items-center gap-2">
                  <BookOpen size={13} className="text-zinc-400" />
                  <span className="text-xs font-medium">Sources & Citations</span>
                  <Badge variant="secondary" className="border border-zinc-800 bg-zinc-800 px-1.5 py-0 text-[10px] text-zinc-400 font-mono">
                    {sources.length}
                  </Badge>
                </div>
                <ChevronDown
                  size={14}
                  className={cn(
                    "transition-transform duration-200",
                    showCitations ? "rotate-180" : ""
                  )}
                />
              </Button>
            </CollapsibleTrigger>

            <CollapsibleContent className="mt-2 space-y-2">
              {sources.map((citation, index) => (
                <div
                  key={`${citation.metadata?.title || 'citation'}-${index}`}
                  className="rounded-lg border border-zinc-800 bg-zinc-950/70 p-3 text-left transition hover:border-zinc-700/80"
                >
                  <div className="flex items-start gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded border border-zinc-700 bg-zinc-850 text-[10px] font-mono font-semibold text-zinc-300">
                      {index + 1}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="text-xs leading-5 text-zinc-300">
                        {citation.page_content}
                      </p>

                      {citation.metadata?.page_label && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          <Badge variant="outline" className="border-zinc-800 bg-zinc-900 text-[10px] text-zinc-400 font-mono">
                            Page {citation.metadata.page_label}
                          </Badge>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </CollapsibleContent>
          </Collapsible>
        )}

        {/* Message Actions */}
        {!IsStreaming && (
          <div
            className={cn(
              "mt-3 flex flex-wrap items-center gap-1 border-t border-zinc-800/60 pt-2",
              isUser ? "justify-end" : "justify-start"
            )}
          >
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleCopy}
              className="h-7 px-2 text-[11px] text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50"
              title={copied ? "Copied" : "Copy to clipboard"}
            >
              {copied ? (
                <>
                  <Check size={12} className="text-emerald-400 mr-1" />
                  <span className="text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <Copy size={12} className="mr-1" />
                  <span>Copy</span>
                </>
              )}
            </Button>

            {!isUser && (
              <>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => onRegenerate?.(message)}
                  className="h-7 px-2 text-[11px] text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50"
                  title="Regenerate response"
                >
                  <RefreshCw size={12} className="mr-1" />
                  <span>Regenerate</span>
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => onImprove?.(message)}
                  className="h-7 px-2 text-[11px] text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50"
                  title="Improve phrasing"
                >
                  <Sparkles size={12} className="mr-1" />
                  <span>Improve</span>
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => onMakeShorter?.(message)}
                  className="h-7 px-2 text-[11px] text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50"
                  title="Make answer concise"
                >
                  <Minimize2 size={12} className="mr-1" />
                  <span>Shorter</span>
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => onExplainSimply?.(message)}
                  className="h-7 px-2 text-[11px] text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50"
                  title="Explain simply"
                >
                  <Lightbulb size={12} className="mr-1" />
                  <span>Simplify</span>
                </Button>
              </>
            )}
          </div>
        )}
      </div>

      {/* User Avatar */}
      {isUser && (
        <Avatar className="h-8 w-8 shrink-0 border border-zinc-700/80 bg-zinc-800 shadow-sm">
          <AvatarFallback className="bg-zinc-800 text-zinc-200">
            <User size={16} />
          </AvatarFallback>
        </Avatar>
      )}
    </div>
  );
}
