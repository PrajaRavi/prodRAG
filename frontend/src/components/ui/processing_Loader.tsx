import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface ProcessingLoaderProps {
  time?: number;
  statements?: string[];
}

const DEFAULT_STATEMENTS = [
  "Analyzing your document",
  "Extracting semantic insights",
  "Synthesizing response",
];

export default function ProcessingLoader({
  time = 3,
  statements = DEFAULT_STATEMENTS,
}: ProcessingLoaderProps) {
  const safeStatements =
    statements.length > 0 ? statements : DEFAULT_STATEMENTS;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [progressVal, setProgressVal] = useState(10);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % safeStatements.length);
    }, time * 1000);

    const progressInterval = setInterval(() => {
      setProgressVal((prev) => (prev >= 90 ? 15 : prev + 15));
    }, (time * 1000) / 6);

    return () => {
      clearInterval(interval);
      clearInterval(progressInterval);
    };
  }, [time, safeStatements.length]);

  const currentStatement = safeStatements[currentIndex];

  return (
    <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-zinc-950 text-zinc-100 antialiased">
      {/* Background glow */}
      <div className="pointer-events-none absolute inset-0">
        <motion.div
          className="absolute left-1/2 -top-40 h-96 w-96 -translate-x-1/2 rounded-full bg-zinc-800/20 blur-[130px]"
          animate={{
            scale: [1, 1.15, 1],
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </div>

      <div className="relative z-10 flex w-full max-w-md flex-col items-center px-6 text-center space-y-8">
        {/* Animated Rings in Zinc */}
        <div className="relative flex h-36 w-36 items-center justify-center">
          <motion.div
            className="absolute inset-0 rounded-full border border-zinc-700/40"
            animate={{ rotate: 360 }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: "linear",
            }}
          >
            <div className="absolute -top-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-zinc-100 shadow-[0_0_12px_rgba(255,255,255,0.8)]" />
          </motion.div>

          <motion.div
            className="absolute inset-4 rounded-full border border-zinc-800"
            animate={{ rotate: -360 }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "linear",
            }}
          >
            <div className="absolute -right-1 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-zinc-400" />
          </motion.div>

          <motion.div
            className="relative flex h-16 w-16 items-center justify-center rounded-full border border-zinc-700/60 bg-zinc-900 shadow-md backdrop-blur-xl"
            animate={{
              scale: [1, 1.05, 1],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <Sparkles size={24} className="text-zinc-200" />
          </motion.div>
        </div>

        {/* Cycling Statements */}
        <div className="h-12 w-full flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
            >
              <h1 className="text-lg font-semibold tracking-tight text-zinc-100 sm:text-xl">
                {currentStatement}
                <span className="ml-1 inline-flex text-zinc-400">...</span>
              </h1>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Progress bar */}
        <div className="w-full max-w-xs space-y-2">
          <Progress value={progressVal} className="h-1.5 bg-zinc-900 border border-zinc-800" />
          <p className="text-[11px] font-mono text-zinc-500">
            Processing your request
          </p>
        </div>
      </div>
    </main>
  );
}
