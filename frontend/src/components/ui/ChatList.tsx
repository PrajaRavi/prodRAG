import { useEffect, useRef, useState, type RefObject } from "react";
import DocumentOnboarding from "../../pages/DocumentOnBording";
import type { ChatHistory } from "../../types";
import ChatMessage from "../analyze/ChatMessage";

interface Props {
  messages: ChatHistory[];
  IsStreaming: boolean;
  messagesContainerRef: RefObject<HTMLDivElement | null>;
}

const ChatList = ({
  IsStreaming,
  messages,
  messagesContainerRef,
}: Props) => {
  const [isAtBottom, setIsAtBottom] = useState(true);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const sentinel = bottomRef.current;
    const container = messagesContainerRef?.current;

    if (!sentinel || !container) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsAtBottom(entry.isIntersecting);
      },
      {
        root: container,
        threshold: 0.1,
      }
    );

    observer.observe(sentinel);

    return () => {
      observer.disconnect();
    };
  }, [messagesContainerRef]);

  useEffect(() => {
    if (!isAtBottom) {
      return;
    }

    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, isAtBottom]);

  if (messages.length === 0) {
    return <DocumentOnboarding />;
  }

  return (
    <div
      ref={messagesContainerRef}
      className="flex-1 overflow-y-auto px-4 py-6 hide-scrollbar sm:px-6 lg:px-8"
    >
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
        {messages.map((message) => (
          <ChatMessage
            key={message.id}
            sources={message.source}
            IsStreaming={IsStreaming}
            message={message}
          />
        ))}

        {/* Sentinel for auto-scrolling */}
        <div ref={bottomRef} className="h-4 w-full" />
      </div>
    </div>
  );
};

export default ChatList;
