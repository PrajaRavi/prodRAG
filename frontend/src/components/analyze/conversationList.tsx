import { FileText, Trash2, Loader2, MessageSquare } from "lucide-react";
import type { Conversation } from "../../types";
import { useUser } from "../../context/Global";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface Props {
  conversations: Conversation[];
  onDelete: (id: string) => void;
  VectorDeleteSignal: boolean;
  ConversationHistorySignal: boolean;
  handleShowMoreConversationHistory: () => Promise<void>;
}

export default function ConversationList({
  conversations,
  onDelete,
  VectorDeleteSignal,
  ConversationHistorySignal,
  handleShowMoreConversationHistory,
}: Props) {
  const { ActiveConversation, setActiveConversation } = useUser();

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="px-4 pt-3 pb-2 flex items-center justify-between">
        <h2 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
          Conversations
        </h2>
        <span className="text-[10px] font-mono text-zinc-500">
          {conversations.length}
        </span>
      </div>

      <ScrollArea className="flex-1 px-3">
        <div className="space-y-1 py-1">
          {ConversationHistorySignal ? (
            <div className="space-y-2 p-2">
              <Skeleton className="h-14 w-full rounded-xl bg-zinc-800/50" />
              <Skeleton className="h-14 w-full rounded-xl bg-zinc-800/50" />
              <Skeleton className="h-14 w-full rounded-xl bg-zinc-800/50" />
            </div>
          ) : (
            conversations.map((conversation) => {
              const isActive = ActiveConversation?.id === conversation.id;

              return (
                <div
                  key={conversation.id}
                  onClick={() => setActiveConversation(conversation)}
                  className={cn(
                    "group relative flex w-full min-w-0 items-center gap-3 overflow-hidden rounded-lg px-3 py-2.5 transition-colors cursor-pointer border text-left",
                    isActive
                      ? "border-zinc-700 bg-zinc-800/80 text-zinc-100 shadow-sm"
                      : "border-transparent text-zinc-400 hover:border-zinc-800 hover:bg-zinc-900/60 hover:text-zinc-200"
                  )}
                >
                  <div
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-md border",
                      isActive
                        ? "border-zinc-600 bg-zinc-700/80 text-zinc-100"
                        : "border-zinc-800 bg-zinc-900/80 text-zinc-400 group-hover:text-zinc-200"
                    )}
                  >
                    {VectorDeleteSignal ? (
                      <Loader2 className="h-4 w-4 animate-spin text-zinc-400" />
                    ) : (
                      <FileText size={15} />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-zinc-200">
                      {conversation.doc_name}
                    </p>
                    <p className="truncate text-[10px] font-mono text-zinc-500">
                      {conversation.id}
                    </p>
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(conversation.id);
                    }}
                    className="h-7 w-7 shrink-0 text-zinc-400 hover:text-red-400 hover:bg-red-500/10"
                    aria-label="Delete conversation"
                  >
                    <Trash2 size={13} />
                  </Button>
                </div>
              );
            })
          )}

          {!ConversationHistorySignal && conversations.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-500 mb-3">
                <MessageSquare size={18} />
              </div>
              <p className="text-xs font-medium text-zinc-400">No conversations yet</p>
              <p className="mt-1 text-[11px] text-zinc-600">Upload a document to start</p>
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="p-3 border-t border-zinc-800/80">
        <Button
          onClick={handleShowMoreConversationHistory}
          type="button"
          variant="outline"
          size="sm"
          className="w-full text-xs font-medium border-zinc-800 bg-zinc-900/60 text-zinc-300 hover:bg-zinc-850 hover:text-zinc-100"
        >
          Show more history
        </Button>
      </div>
    </div>
  );
}
