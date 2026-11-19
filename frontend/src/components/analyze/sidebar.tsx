import { LogOut, X, BrainCircuit } from "lucide-react";
import type { ApiKeys, Conversation, User } from "../../types";
import ApiKeysComponent from "./Apikey";
import ConversationList from "./conversationList";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

interface Props {
  user: User;
  apiKeys: ApiKeys;
  conversations: Conversation[];
  onApiKeyChange: (key: keyof ApiKeys, value: string) => void;
  onDeleteConversation: (id: string) => void;
  onLogout: () => void;
  onClose?: () => void;
  VectorDeleteSignal: boolean;
  ConversationHistorySignal: boolean;
  handleShowMoreConversationHistory: () => Promise<void>;
  ConfigureAPIkey: () => Promise<void>;
  ConfigAPiKeySignal: boolean;
}

export default function Sidebar({
  user,
  apiKeys,
  conversations,
  onApiKeyChange,
  onDeleteConversation,
  onLogout,
  onClose,
  VectorDeleteSignal,
  ConversationHistorySignal,
  handleShowMoreConversationHistory,
  ConfigureAPIkey,
  ConfigAPiKeySignal,
}: Props) {
  const getInitials = (name?: string) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <aside className="flex h-full w-full flex-col border-r border-zinc-800/80 bg-zinc-950 text-zinc-100">
      {/* Workspace Header */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-zinc-800/80 px-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-700/60 bg-zinc-900 text-zinc-100 shadow-sm">
            <BrainCircuit size={17} />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-semibold text-zinc-100">
                RAGFlow
              </span>
              <Badge variant="outline" className="border-zinc-800 bg-zinc-900 text-[9px] text-zinc-400 font-mono py-0 h-4">
                Pro
              </Badge>
            </div>
            <p className="text-[11px] text-zinc-500">
              Document Assistant
            </p>
          </div>
        </div>

        {onClose && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="h-8 w-8 text-zinc-400 hover:text-zinc-100 lg:hidden"
          >
            <X size={16} />
          </Button>
        )}
      </div>

      {/* API Key Configuration Component */}
      {Number(user?.count) > 1 && (
        <ApiKeysComponent
          ConfigAPiKeySignal={ConfigAPiKeySignal}
          ConfigureAPIkey={ConfigureAPIkey}
          pinecone={apiKeys.pinecone}
          groq={apiKeys.groq}
          gemini={apiKeys.gemini}
          onChange={onApiKeyChange}
        />
      )}

      {/* Conversation List */}
      <ConversationList
        handleShowMoreConversationHistory={handleShowMoreConversationHistory}
        ConversationHistorySignal={ConversationHistorySignal}
        VectorDeleteSignal={VectorDeleteSignal}
        conversations={conversations}
        onDelete={onDeleteConversation}
      />

      {/* User Profile Footer */}
      <div className="border-t border-zinc-800/80 p-3 bg-zinc-950/80">
        <div className="flex items-center gap-3 rounded-lg border border-zinc-800/60 bg-zinc-900/60 p-2.5 shadow-sm">
          <Avatar className="h-9 w-9 border border-zinc-700/80 bg-zinc-800">
            <AvatarFallback className="text-xs font-semibold text-zinc-200 bg-zinc-800">
              {getInitials(user?.name)}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-zinc-200">
              {user.name || "Anonymous User"}
            </p>
            <p className="truncate text-[10px] text-zinc-500">
              {user.email || "user@example.com"}
            </p>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={onLogout}
            title="Log out"
            className="h-8 w-8 text-zinc-400 hover:text-red-400 hover:bg-red-500/10"
          >
            <LogOut size={15} />
          </Button>
        </div>
      </div>
    </aside>
  );
}
