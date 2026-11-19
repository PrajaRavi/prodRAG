import React, { useState, useRef, useEffect } from "react";
import {
  Menu,
  Mic,
  Send,
  Sparkles,
  Plus,
  Loader2,
  FileText,
  X,
} from "lucide-react";

import type {
  ChatHistory,
  Conversation,
  ImageKitAuthResponse,
  ImageKitUploadResponse,
} from "../../types";

import { Link } from "react-router";
import {
  DeepThinkingMode,
  FASTAPI_BASE_URL,
  IMAGEKIT_PUBLIC_KEY,
  IMAGEKIT_UPLOAD_ENDPOINT,
} from "../../utils/const";

import { useUser } from "../../context/Global";
import { toast } from "react-toastify";
import ChatList from "../ui/ChatList";
import DocumentUploadModal from "../ui/Model";
import { v4 as uuidv4 } from "uuid";
import { supabase } from "../../utils/supabase";
import axios, { type AxiosProgressEvent } from "axios";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export interface FileUploadState {
  id: string;
  file: File;
  previewUrl?: string;
  progress: number;
  status: "uploading" | "processing" | "success" | "error" | "cancelled";
  errorMessage?: string;
  conversationId?: string;
}

interface Props {
  messages: ChatHistory[];
  onSend: (message: string) => void;
  onOpenSidebar: () => void;
  IsStreaming: boolean;
}

export default function ChatWindow({
  messages,
  onSend,
  onOpenSidebar,
  IsStreaming,
}: Props) {
  const [input, setInput] = useState("");
  const messagesContainerRef = useRef<HTMLDivElement | null>(null);
  const [uploads, setUploads] = useState<FileUploadState[]>([]);
  const abortControllers = useRef<Map<string, AbortController>>(new Map());
  const eventSources = useRef<Map<string, EventSource>>(new Map());

  const {
    ActiveConversation,
    user,
    setActiveConversation,
    setConversationHistory,
    ConversationHistory,
    DocumentModelOpen,
    setDocumentModelOpen,
    setuser,
  } = useUser();

  // Cleanup object URLs on unmount to prevent memory leaks
  useEffect(() => {
    return () => {
      uploads.forEach((item) => {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      });
      abortControllers.current.forEach((controller) => controller.abort());
      abortControllers.current.clear();
      eventSources.current.forEach((es) => es.close());
      eventSources.current.clear();
    };
  }, []);

  const handleSend = () => {
    if (!ActiveConversation || ActiveConversation.id === "") {
      return toast.warn("Upload a document or select an existing conversation first");
    }
    const value = input.trim();
    if (!value) return;

    onSend(value);
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const UpdateUserCount = async (email: string, newCount: number) => {
    try {
      const { data, error }: { data: any; error: any } = await supabase
        .from("users")
        .update({ count: newCount })
        .eq("email", email)
        .select();

      if (error) {
        toast.error("Something went wrong during count increment");
        return false;
      }
      console.log(data);
      return true;
    } catch (error) {
      console.log(error);
      return false;
    }
  };

  // --------------------------------------------------
  // Document upload database sync
  // --------------------------------------------------
  const Add_conversation_history_in_supabase = async (
    id: string,
    doc_name: string,
    user_id: number
  ) => {
    try {
      const { data, error } = await supabase
        .from("conversation_history")
        .insert({ id, doc_name, user_id });

      console.log(data);
      if (error) {
        if (error.code === "23505") {
          toast.error("This document already exists in your database");
          return false;
        } else {
          toast.error(error?.message);
          return false;
        }
      } else {
        return true;
      }
    } catch (error) {
      console.log(error);
      return false;
    }
  };

  // --------------------------------------------------
  // Upload single document
  // --------------------------------------------------
  const uploadSingleDocument = async (id: string, file: File): Promise<void> => {
    const allowedExtensions = [".pdf", ".txt"];
    const allowedTypes = ["application/pdf", "text/plain"];
    const fileExtension = "." + (file.name.split(".").pop()?.toLowerCase() || "");

    if (!allowedExtensions.includes(fileExtension)) {
      const errorMsg = "Only .pdf and .txt files are supported.";
      setUploads((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, status: "error", errorMessage: errorMsg } : item
        )
      );
      toast.error(`"${file.name}": ${errorMsg}`);
      return;
    }

    if (file.type && !allowedTypes.includes(file.type)) {
      const errorMsg = "Only PDF and TXT files are supported.";
      setUploads((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, status: "error", errorMessage: errorMsg } : item
        )
      );
      toast.warn(`"${file.name}": ${errorMsg}`);
      return;
    }

    const sizeInMB = file.size / (1024 * 1024);
    if (sizeInMB > 10) {
      const errorMsg = "File size should be less than 10 MB";
      setUploads((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, status: "error", errorMessage: errorMsg } : item
        )
      );
      toast.error(`"${file.name}": ${errorMsg}`);
      return;
    }

    const controller = new AbortController();
    abortControllers.current.set(id, controller);

    try {
      // Step A: Fetch authentication parameters from FastAPI backend
      const authResponse = await axios.get<ImageKitAuthResponse>(
        `${FASTAPI_BASE_URL}/api/imagekit-auth`,
        { signal: controller.signal }
      );
      const { token, expire, signature } = authResponse.data;

      // Step B: Build FormData for ImageKit V1 API
      const formData = new FormData();
      formData.append("file", file);
      formData.append("fileName", file.name);
      formData.append("publicKey", IMAGEKIT_PUBLIC_KEY);
      formData.append("signature", signature);
      formData.append("token", token);
      formData.append("expire", expire.toString());
      formData.append("useUniqueFileName", "true");
      formData.append("folder", "/rag_documents");

      // Step C: Send POST request to ImageKit with upload progress tracking
      const uploadResponse = await axios.post<ImageKitUploadResponse>(
        IMAGEKIT_UPLOAD_ENDPOINT,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          signal: controller.signal,
          onUploadProgress: (progressEvent: AxiosProgressEvent) => {
            if (progressEvent.total) {
              const percentCompleted = Math.round(
                (progressEvent.loaded * 100) / progressEvent.total
              );
              setUploads((prev) =>
                prev.map((item) =>
                  item.id === id ? { ...item, progress: percentCompleted } : item
                )
              );
            }
          },
        }
      );

      // Step D: Dispatch distributed Celery pipeline to FastAPI (returns HTTP 202 immediately)
      const docid = uuidv4();

      const dispatchResponse = await axios.post(
        `${FASTAPI_BASE_URL}/api/RAG_process_delete_file_pipeline?file_id=${String(
          uploadResponse.data.fileId
        )}&path=${String(uploadResponse.data.url)}&signature=${String(
          signature
        )}&token=${token}&expire=${expire}&user_id=${String(
          user.id
        )}&conversation_id=${docid}`,
        {},
        { signal: controller.signal }
      );

      if (dispatchResponse.status !== 202 && !dispatchResponse.data?.success) {
        throw new Error("Failed to dispatch document processing");
      }

      // Step E: Update status to 'processing' and listen via Server-Sent Events (SSE)
      setUploads((prev) =>
        prev.map((item) =>
          item.id === id
            ? { ...item, status: "processing", progress: 100, conversationId: docid }
            : item
        )
      );

      const sseUrl = `${FASTAPI_BASE_URL}/api/documents/stream/${docid}`;
      const es = new EventSource(sseUrl);
      eventSources.current.set(id, es);

      es.onmessage = async (sseEvent) => {
        try {
          const payload = JSON.parse(sseEvent.data);
          const currentStatus = payload.status;
          console.log(currentStatus);

          if (currentStatus === "READY" || currentStatus === "SUCCESS") {
            es.close();
            eventSources.current.delete(id);

            toast.success(`"${file.name}" analyzed successfully! You can now chat with your document.`);

            const conversation_obj: Conversation = {
              id: docid,
              doc_name: uploadResponse.data.name,
            };

            const conversation_history_supabase_result =
              await Add_conversation_history_in_supabase(
                docid,
                uploadResponse.data.name,
                user?.id
              );

            if (conversation_history_supabase_result !== false) {
              setConversationHistory((prev) => [...prev, conversation_obj]);
              setActiveConversation(conversation_obj);

              const result = await UpdateUserCount(user.email, Number(user?.count) + 1);
              if (result) {
                setuser?.((prev) => ({ ...prev, count: Number(prev.count || 0) + 1 }));
              }
            }

            abortControllers.current.delete(id);
            setUploads((prev) =>
              prev.map((item) =>
                item.id === id
                  ? { ...item, status: "success", progress: 100, conversationId: docid }
                  : item
              )
            );
          } else if (currentStatus === "FAILED") {
            es.close();
            eventSources.current.delete(id);
            abortControllers.current.delete(id);
            const errMsg = payload.error || "Document ingestion failed.";
            setUploads((prev) =>
              prev.map((item) =>
                item.id === id
                  ? { ...item, status: "error", errorMessage: errMsg }
                  : item
              )
            );
            toast.error(`Error processing "${file.name}": ${errMsg}`);
          }
        } catch (err: any) {
          console.error("Error handling SSE message:", err);
        }
      };

      es.onerror = (err) => {
        console.warn("SSE stream closed or encountered error:", err);
      };
    } catch (error) {
      abortControllers.current.delete(id);
      const es = eventSources.current.get(id);
      if (es) {
        es.close();
        eventSources.current.delete(id);
      }

      if (axios.isCancel(error)) {
        setUploads((prev) =>
          prev.map((item) =>
            item.id === id
              ? { ...item, status: "cancelled", errorMessage: "Cancelled" }
              : item
          )
        );
        return;
      }

      const message = axios.isAxiosError(error)
        ? error.response?.data?.message || error.message
        : error instanceof Error
        ? error.message
        : "Failed";

      setUploads((prev) =>
        prev.map((item) =>
          item.id === id
            ? { ...item, status: "error", errorMessage: message }
            : item
        )
      );
      toast.error(`Error uploading "${file.name}": ${message}`);
    }
  };

  // --------------------------------------------------
  // Document upload handler for multiple documents
  // --------------------------------------------------
  const handleDocumentUpload = async (files: FileList | File[]) => {
    if (!files || files.length === 0) return;

    const selectedFiles = Array.from(files);
    if (selectedFiles.length > 5) {
      return toast.error("Maximum 5 documents are allowed!");
    }

    const newUploads: FileUploadState[] = selectedFiles.map((file) => ({
      id: `${file.name}-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      file,
      previewUrl: file.type.startsWith("image/")
        ? URL.createObjectURL(file)
        : undefined,
      progress: 0,
      status: "uploading",
    }));

    setUploads((prev) => [...prev, ...newUploads]);

    newUploads.forEach((item) => {
      uploadSingleDocument(item.id, item.file).catch(() => {});
    });
  };

  const handleRemove = (id: string) => {
    const controller = abortControllers.current.get(id);
    if (controller) {
      controller.abort();
      abortControllers.current.delete(id);
    }

    const es = eventSources.current.get(id);
    if (es) {
      es.close();
      eventSources.current.delete(id);
    }

    const target = uploads.find((u) => u.id === id);
    if (target?.previewUrl) {
      URL.revokeObjectURL(target.previewUrl);
    }

    setUploads((prev) => prev.filter((item) => item.id !== id));
  };

  const getFileExtension = (name: string) => {
    const ext = name.split(".").pop() || "";
    return ext.toUpperCase().slice(0, 4);
  };

  return (
    <>
      <main className="flex min-w-0 h-screen flex-1 flex-col bg-zinc-950 text-zinc-100">
        <DocumentUploadModal
          isOpen={DocumentModelOpen}
          onClose={() => setDocumentModelOpen(false)}
          onDeepThinkingOff={() => {
            localStorage.removeItem(DeepThinkingMode);
          }}
          onDeepThinkingOn={() => {
            localStorage.setItem(DeepThinkingMode, "true");
          }}
          onFileSelect={(files: FileList) => {
            if (!files || files.length === 0) return;
            setDocumentModelOpen(false);
            handleDocumentUpload(files);
          }}
        />

        {/* Top Header */}
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-zinc-800/80 bg-zinc-950/80 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={onOpenSidebar}
              className="h-9 w-9 text-zinc-400 hover:text-zinc-100 lg:hidden"
            >
              <Menu size={20} />
            </Button>

            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-700/60 bg-zinc-900 text-zinc-200">
              <Sparkles size={17} />
            </div>

            <Link to="/" className="transition hover:opacity-90">
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-semibold text-zinc-100">
                  {ActiveConversation?.doc_name || "New Conversation"}
                </h1>
                <Badge variant="outline" className="border-zinc-800 bg-zinc-900 text-[10px] text-zinc-400 font-mono">
                  RAG
                </Badge>
              </div>
              <p className="text-[11px] text-zinc-500">
                Vector-indexed conversation context
              </p>
            </Link>
          </div>
        </header>

        {/* Messages List Area */}
        <ChatList
          IsStreaming={IsStreaming}
          messages={messages}
          messagesContainerRef={messagesContainerRef}
        />

        {/* Composer Prompt Box */}
        <div className="shrink-0 border-t border-zinc-800/80 bg-zinc-950/90 p-4 backdrop-blur-xl sm:p-5">
          {(Number(user.count) < 2 || String(user.api_configured) === "true") && (
            <div className="mx-auto flex max-w-4xl flex-col rounded-2xl border border-zinc-800 bg-zinc-900/60 p-2.5 shadow-xl transition-all focus-within:border-zinc-700 focus-within:ring-1 focus-within:ring-zinc-700">
              {/* File Attachments Grid */}
              {uploads.length > 0 && (
                <div className="flex flex-wrap gap-2 px-2 pt-1 pb-3 border-b border-zinc-800/60 mb-2">
                  {uploads.map((item) => {
                    const radius = 12;
                    const circumference = 2 * Math.PI * radius;
                    const strokeDashoffset =
                      circumference - (item.progress / 100) * circumference;

                    const isCurrentActive =
                      item.conversationId &&
                      ActiveConversation?.id === item.conversationId;

                    return (
                      <div
                        key={item.id}
                        onClick={() => {
                          if (item.conversationId) {
                            const matched =
                              ConversationHistory.find(
                                (c) => c.id === item.conversationId
                              ) || {
                                id: item.conversationId,
                                doc_name: item.file.name,
                              };
                            setActiveConversation(matched);
                          }
                        }}
                        className={cn(
                          "relative group w-36 h-14 rounded-lg bg-zinc-950 border p-2 flex items-center gap-2 overflow-hidden shadow-sm transition cursor-pointer",
                          isCurrentActive
                            ? "border-zinc-500 ring-1 ring-zinc-500/50"
                            : "border-zinc-800 hover:border-zinc-700"
                        )}
                        title={
                          item.conversationId
                            ? "Click to switch to this document's conversation"
                            : item.file.name
                        }
                      >
                        {/* Thumbnail / File Badge */}
                        <div className="relative w-10 h-10 shrink-0 rounded-md bg-zinc-900 border border-zinc-800 flex items-center justify-center overflow-hidden">
                          {item.previewUrl ? (
                            <img
                              src={item.previewUrl}
                              alt={item.file.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="flex flex-col items-center justify-center text-zinc-400">
                              <FileText size={16} />
                              <span className="text-[8px] font-mono font-bold tracking-wider text-zinc-400 uppercase">
                                {getFileExtension(item.file.name)}
                              </span>
                            </div>
                          )}

                          {/* Upload Progress Circle */}
                          {item.status === "uploading" && (
                            <div className="absolute inset-0 bg-black/60 backdrop-blur-[1px] flex items-center justify-center">
                              <svg className="w-8 h-8 -rotate-90">
                                <circle
                                  cx="16"
                                  cy="16"
                                  r={radius}
                                  fill="transparent"
                                  stroke="#3f3f46"
                                  strokeWidth="2"
                                />
                                <circle
                                  cx="16"
                                  cy="16"
                                  r={radius}
                                  fill="transparent"
                                  stroke="#f4f4f5"
                                  strokeWidth="2"
                                  strokeDasharray={circumference}
                                  strokeDashoffset={strokeDashoffset}
                                  strokeLinecap="round"
                                  className="transition-[stroke-dashoffset] duration-150"
                                />
                              </svg>
                            </div>
                          )}

                          {/* Processing Spinner */}
                          {item.status === "processing" && (
                            <div className="absolute inset-0 bg-black/60 backdrop-blur-[1px] flex items-center justify-center">
                              <Loader2 className="w-4 h-4 text-zinc-200 animate-spin" />
                            </div>
                          )}
                        </div>

                        {/* Name & Status */}
                        <div className="flex-1 min-w-0 pr-2">
                          <p
                            className="text-xs font-medium text-zinc-200 truncate"
                            title={item.file.name}
                          >
                            {item.file.name}
                          </p>
                          <p className="text-[10px] text-zinc-500 capitalize truncate">
                            {item.status === "uploading"
                              ? `${item.progress}%`
                              : item.status === "processing"
                              ? "Analyzing..."
                              : item.status === "error"
                              ? item.errorMessage || "Error"
                              : item.status === "cancelled"
                              ? "Cancelled"
                              : `${(item.file.size / (1024 * 1024)).toFixed(1)} MB`}
                          </p>
                        </div>

                        {/* Delete Button */}
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemove(item.id);
                          }}
                          className="absolute top-1 right-1 h-4 w-4 rounded-full p-0 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
                          title="Remove document"
                        >
                          <X size={10} />
                        </Button>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Main Input Row */}
              <div className="flex items-center gap-1.5">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => setDocumentModelOpen(true)}
                      className="h-9 w-9 shrink-0 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
                    >
                      <Plus size={18} />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="top">Upload document & tools</TooltipContent>
                </Tooltip>

                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask anything about your uploaded documents..."
                  className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-zinc-100 outline-none placeholder:text-zinc-600"
                />

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="hidden sm:inline-flex h-9 w-9 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
                    >
                      <Mic size={17} />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="top">Voice input</TooltipContent>
                </Tooltip>

                <Button
                  type="button"
                  onClick={handleSend}
                  disabled={!input.trim()}
                  size="icon"
                  className={cn(
                    "h-9 w-9 shrink-0 rounded-lg transition shadow-sm",
                    input.trim()
                      ? "bg-zinc-100 text-zinc-900 hover:bg-white"
                      : "bg-zinc-800 text-zinc-500 cursor-not-allowed hover:bg-zinc-800"
                  )}
                  title="Send message"
                >
                  <Send size={15} />
                </Button>
              </div>
            </div>
          )}

          <p className="mx-auto mt-2 max-w-4xl text-center text-[10px] text-zinc-600">
            RAGFlow can produce inaccurate responses. Verify critical information with original sources.
          </p>
        </div>
      </main>
    </>
  );
}
