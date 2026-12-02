import React, { useState, useRef, useEffect } from "react";
import type { AxiosProgressEvent } from "axios";
import axios from "axios";
import { Plus, Send, X, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

interface FileUploadState {
  id: string;
  file: File;
  previewUrl?: string;
  progress: number;
  status: "uploading" | "success" | "error" | "cancelled";
  errorMessage?: string;
}

export function ChatGPTPromptBox() {
  const [uploads, setUploads] = useState<FileUploadState[]>([]);
  const [prompt, setPrompt] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const abortControllers = useRef(new Map());

  useEffect(() => {
    return () => {
      uploads.forEach((item) => {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      });
    };
  }, []);

  const uploadSingleDocument = async (id: string, file: File): Promise<void> => {
    const formData = new FormData();
    formData.append("document", file);

    const controller = new AbortController();
    abortControllers.current.set(id, controller);

    try {
      await axios.post("/api/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        signal: controller.signal,
        onUploadProgress: (progressEvent: AxiosProgressEvent) => {
          if (progressEvent.total) {
            const percent = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            setUploads((prev) =>
              prev.map((item) =>
                item.id === id ? { ...item, progress: percent } : item
              )
            );
          }
        },
      });

      abortControllers.current.delete(id);
      setUploads((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, status: "success", progress: 100 } : item
        )
      );
    } catch (error) {
      abortControllers.current.delete(id);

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
        : "Failed";

      setUploads((prev) =>
        prev.map((item) =>
          item.id === id
            ? { ...item, status: "error", errorMessage: message }
            : item
        )
      );
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;

    const selectedFiles = Array.from(e.target.files);

    const newUploads: FileUploadState[] = selectedFiles.map((file) => ({
      id: `${file.name}-${Date.now()}-${Math.random()}`,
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

    e.target.value = "";
  };

  const handleRemove = (id: string) => {
    const controller = abortControllers.current.get(id);
    if (controller) {
      controller.abort();
      abortControllers.current.delete(id);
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
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col justify-end p-4 sm:p-6 antialiased">
      <div className="max-w-3xl w-full mx-auto">
        <div className="bg-zinc-900/60 rounded-2xl p-3 border border-zinc-800 shadow-2xl backdrop-blur-xl">
          {uploads.length > 0 && (
            <div className="flex flex-wrap gap-2 px-2 pt-1 pb-3">
              {uploads.map((item) => {
                const radius = 14;
                const circumference = 2 * Math.PI * radius;
                const strokeDashoffset =
                  circumference - (item.progress / 100) * circumference;

                return (
                  <div
                    key={item.id}
                    className="relative group w-36 h-14 rounded-lg bg-zinc-950 border border-zinc-800 p-2 flex items-center gap-2 overflow-hidden shadow-sm"
                  >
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
                    </div>

                    <div className="flex-1 min-w-0 pr-2">
                      <p className="text-xs font-medium text-zinc-200 truncate">
                        {item.file.name}
                      </p>
                      <p className="text-[10px] text-zinc-500 capitalize truncate">
                        {item.status === "uploading"
                          ? `${item.progress}%`
                          : item.status === "error"
                          ? item.errorMessage || "Error"
                          : `${(item.file.size / (1024 * 1024)).toFixed(1)} MB`}
                      </p>
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemove(item.id)}
                      className="absolute top-1 right-1 h-4 w-4 rounded-full p-0 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
                    >
                      <X size={10} />
                    </Button>
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex items-center gap-1.5">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              onChange={handleFileChange}
              className="hidden"
            />

            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => fileInputRef.current?.click()}
              className="h-9 w-9 shrink-0 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
            >
              <Plus size={18} />
            </Button>

            <textarea
              rows={1}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ask anything..."
              className="flex-1 max-h-48 resize-none bg-transparent outline-none text-sm text-zinc-100 placeholder:text-zinc-600 py-1.5 px-3"
            />

            <Button
              type="button"
              disabled={!prompt.trim() && uploads.length === 0}
              size="icon"
              className="h-9 w-9 shrink-0 rounded-lg shadow-sm"
            >
              <Send size={15} />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ChatGPTPromptBox;
