import { useEffect, useState } from "react";
import Sidebar from "../components/analyze/sidebar";
import ChatWindow from "../components/analyze/ChatWindow";

import type {
  ApiKeys,
  ChatHistory,
} from "../types";

import { DeepThinkingMode, FASTAPI_BASE_URL, localUsre } from "../utils/const";
import { useUser } from "../context/Global";
import { useNavigate } from "react-router";
import { toast } from "react-toastify";
import axios from "axios";
import { supabase } from "../utils/supabase";

interface Props {
  ConversationHistorySignal: boolean;
  handleShowMoreConversationHistory: () => Promise<void>;
}

export default function Analyze({
  ConversationHistorySignal,
  handleShowMoreConversationHistory,
}: Props) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const {
    user,
    setIsLogin,
    IsLogin,
    setAnalyzerPageVisible,
    ActiveConversation,
    ConversationHistory,
    setConversationHistory,
  } = useUser();
  const [VectorDeleteSignal, setVectorDeleteSignal] = useState<boolean>(false);
  const [ConfigAPiKeySignal, setConfigAPiKeySignal] = useState<boolean>(false);
  const navigate = useNavigate();

  const [apiKeys, setApiKeys] = useState<ApiKeys>({
    pinecone: "",
    groq: "",
    gemini: "",
  });

  async function ConfigureAPIkey() {
    try {
      setConfigAPiKeySignal(true);
      if (apiKeys.groq === "" || apiKeys.gemini === "") {
        toast.warn("All keys are required");
        return;
      }
      const obj = {
        GROQ_API_KEY: apiKeys.groq,
        GEMINI_API_KEY: apiKeys.gemini,
        PINECONE_API_KEY: "nothing",
        email: user.email,
      };
      const { data } = await axios.post(
        `${FASTAPI_BASE_URL}/api/configure_api_keys`,
        obj
      );
      await delete_vectors_in_pinecone_with_userid(String(user.id), "helllo");
      await DeleteConversationFromSupabaseWithUserId("hello", user.id);

      if (data.success) {
        toast.success("Configured successfully!");
        window.location.reload();
      } else {
        toast.error("API keys are wrong");
      }
    } catch (error) {
      console.log(error);
    } finally {
      setConfigAPiKeySignal(false);
    }
  }

  const [messages, setMessages] = useState<ChatHistory[]>([]);
  const [IsStreaming, setIsStreaming] = useState<boolean>(false);

  const handleApiKeyChange = (key: keyof ApiKeys, value: string) => {
    setApiKeys((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const DeleteConversationFromSupabaseWithID = async (
    id: string,
    user_id: number
  ) => {
    try {
      const { data, error } = await supabase
        .from("conversation_history")
        .delete()
        .eq("id", id)
        .eq("user_id", user_id)
        .select();

      if (error) {
        throw new Error(
          `Supabase Error: ${error.message} (Code: ${error.code})`
        );
      }

      if (!data || data.length === 0) {
        console.warn(`No record found with ID: ${id}`);
      }

      return { success: true, deletedData: data };
    } catch (err: any) {
      console.error(
        "Failed to delete conversation document:",
        err.message || err
      );
      return {
        success: false,
        error: err.message || "An unexpected error occurred during deletion.",
      };
    }
  };

  const DeleteConversationFromSupabaseWithUserId = async (
    _id: string,
    user_id: number
  ) => {
    try {
      const { data, error } = await supabase
        .from("conversation_history")
        .delete()
        .eq("user_id", user_id)
        .select();

      if (error) {
        throw new Error(
          `Supabase Error: ${error.message} (Code: ${error.code})`
        );
      }

      if (!data || data.length === 0) {
        console.warn(`No record found with ID`);
      }

      return { success: true, deletedData: data };
    } catch (err: any) {
      console.error(
        "Failed to delete conversation document:",
        err.message || err
      );
      return {
        success: false,
        error: err.message || "An unexpected error occurred during deletion.",
      };
    }
  };

  const delete_vectors_in_pinecone = async (
    user_id: string,
    conversation_id: string
  ) => {
    try {
      setVectorDeleteSignal(true);
      const { data } = await axios.delete(
        `${FASTAPI_BASE_URL}/api/delete_pinecone_index_with_user_id_and_conversation_id`,
        { data: { user_id, conversation_id } }
      );
      if (data?.success) {
        return true;
      }
    } catch (error) {
      console.log(error);
      throw new Error("Something went wrong in delete_vectors_in_pinecone");
    } finally {
      setVectorDeleteSignal(false);
    }
  };

  const delete_vectors_in_pinecone_with_userid = async (
    user_id: string,
    conversation_id: string
  ) => {
    try {
      setVectorDeleteSignal(true);
      const { data } = await axios.delete(
        `${FASTAPI_BASE_URL}/api/delete_pinecone_index_with_user_id`,
        { data: { user_id, conversation_id } }
      );
      if (data?.success) {
        return true;
      }
    } catch (error) {
      console.log(error);
      throw new Error("Something went wrong in delete_vectors_in_pinecone");
    } finally {
      setVectorDeleteSignal(false);
    }
  };

  const handleDeleteConversation = async (id: string) => {
    console.log("Delete conversation:", id);
    const result = await DeleteConversationFromSupabaseWithID(
      id,
      Number(user.id)
    );
    if (result.success === false) {
      throw new Error(`Supabase Error in handleDeleteConversation`);
    }

    const response = await delete_vectors_in_pinecone(String(user.id), id);
    console.log(response);
    setConversationHistory((previous) =>
      previous.filter((conversation) => conversation.id !== id)
    );
  };

  const handleSendMessage = async (content: string) => {
    const userMessage: ChatHistory = {
      id: String(Date.now()),
      content,
      role: "user",
    };

    setMessages((previous) => [...previous, userMessage]);

    const id = String(Date.now() + 1);
    localStorage.setItem("curr_msg_id", id);
    const assistantMessage: ChatHistory = {
      id: id,
      role: "assistant",
      content: "",
      source: [],
    };

    setMessages((previous) => [...previous, assistantMessage]);

    try {
      setIsStreaming(true);

      const response = await fetch(`${FASTAPI_BASE_URL}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: content,
          user_id: String(user.id),
          conversation_id: String(ActiveConversation.id),
          api_configured: user.api_configured ? "true" : "false",
          email: user?.email,
          deep_think: localStorage.getItem(DeepThinkingMode) ? "true" : "false",
        }),
      });

      console.log(response);
      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
      }

      if (!response.body) {
        throw new Error("Streaming not supported");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) {
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split(/\r?\n\r?\n/);
        buffer = events.pop() || "";

        for (const rawEvent of events) {
          if (!rawEvent.trim()) continue;

          const lines = rawEvent.split(/\r?\n/);
          let eventType = "message";
          let data = "";

          for (const line of lines) {
            if (line.startsWith("event:")) {
              eventType = line.slice(6).trim();
            } else if (line.startsWith("data:")) {
              data += line.slice(5).trimStart();
            }
          }

          if (!data) continue;

          let parsedData;
          try {
            parsedData = JSON.parse(data);
          } catch {
            console.error("JSON parsing failed:", data);
            continue;
          }

          if (eventType === "on_parser_end") {
            const token = parsedData;
            setMessages((prev) => {
              const updated = [...prev];
              const last = updated.length - 1;
              if (last < 0) return prev;
              updated[last] = {
                ...updated[last],
                content: updated[last].content + token,
              };
              return updated;
            });
            continue;
          }

          if (eventType === "on_chain_end") {
            console.log("retrieved chunks", parsedData);
            continue;
          }

          if (eventType === "retrieved_chunks") {
            setMessages((prev) => {
              const updated = [...prev];
              const last = updated.length - 1;
              if (last < 0) return prev;
              updated[last] = {
                ...updated[last],
                source: (updated[last].source = parsedData),
              };
              return updated;
            });
            continue;
          }

          if (eventType === "message") {
            const token = parsedData;
            setMessages((prev) => {
              const updated = [...prev];
              const last = updated.length - 1;
              if (last < 0) return prev;
              updated[last] = {
                ...updated[last],
                content: updated[last].content + token,
              };
              return updated;
            });
            continue;
          }

          if (eventType === "done") {
            console.log("Generation completed");
            setIsStreaming(false);
            continue;
          }

          if (eventType === "error") {
            toast.error("Internal server error");
            console.error("Streaming error:", parsedData);
            setIsStreaming(false);
            continue;
          }
        }
      }
    } catch (error) {
      console.log(error);
      toast.warn("Internet error");
      setIsStreaming(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(localUsre);
    setIsLogin(false);
    navigate("/login");
  };

  useEffect(() => {
    setAnalyzerPageVisible(true);
    if (IsLogin === false) {
      navigate("/");
    }
  }, [IsLogin, navigate, setAnalyzerPageVisible]);

  return (
    <div className="relative h-screen overflow-hidden bg-zinc-950 text-zinc-100 antialiased selection:bg-zinc-800 selection:text-zinc-100">
      <div className="flex h-full">
        {/* Desktop Sidebar */}
        <div className="hidden w-72 shrink-0 lg:block">
          <Sidebar
            ConfigAPiKeySignal={ConfigAPiKeySignal}
            ConfigureAPIkey={ConfigureAPIkey}
            handleShowMoreConversationHistory={handleShowMoreConversationHistory}
            ConversationHistorySignal={ConversationHistorySignal}
            VectorDeleteSignal={VectorDeleteSignal}
            user={user}
            apiKeys={apiKeys}
            conversations={ConversationHistory}
            onApiKeyChange={handleApiKeyChange}
            onDeleteConversation={handleDeleteConversation}
            onLogout={handleLogout}
          />
        </div>

        {/* Mobile Sidebar Overlay */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              className="absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
              onClick={() => setSidebarOpen(false)}
            />

            <div className="relative h-full w-[85%] max-w-[320px] shadow-2xl">
              <Sidebar
                ConfigAPiKeySignal={ConfigAPiKeySignal}
                ConfigureAPIkey={ConfigureAPIkey}
                handleShowMoreConversationHistory={handleShowMoreConversationHistory}
                ConversationHistorySignal={ConversationHistorySignal}
                VectorDeleteSignal={VectorDeleteSignal}
                user={user}
                apiKeys={apiKeys}
                conversations={ConversationHistory}
                onApiKeyChange={handleApiKeyChange}
                onDeleteConversation={handleDeleteConversation}
                onLogout={handleLogout}
                onClose={() => setSidebarOpen(false)}
              />
            </div>
          </div>
        )}

        {/* Main Chat Area */}
        <ChatWindow
          IsStreaming={IsStreaming}
          messages={messages}
          onSend={handleSendMessage}
          onOpenSidebar={() => setSidebarOpen(true)}
        />
      </div>
    </div>
  );
}
