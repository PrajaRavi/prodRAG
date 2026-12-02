import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

export default function TypingIndicator({ text = "Thinking..." }: { text?: string }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/90 px-3 py-1 text-xs text-zinc-300 shadow-sm backdrop-blur my-2">
      <Sparkles size={12} className="text-zinc-400 animate-pulse" />
      <div className="flex items-center gap-1">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="h-1.5 w-1.5 rounded-full bg-zinc-400"
            animate={{
              y: [0, -3, 0],
              opacity: [0.3, 1, 0.3],
            }}
            transition={{
              duration: 0.8,
              repeat: Infinity,
              delay: i * 0.2,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>
      <span className="text-[11px] font-medium text-zinc-400">{text}</span>
    </div>
  );
}
