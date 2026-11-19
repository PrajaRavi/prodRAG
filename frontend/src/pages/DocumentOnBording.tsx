import {
  Plus,
  Upload,
  Sparkles,
  MessageCircle,
  Lightbulb,
  ArrowRight,
  FileText,
  Search,
  Brain,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Step {
  number: string;
  title: string;
  description: string;
  icon: React.ElementType;
  details: string[];
}

const steps: Step[] = [
  {
    number: "01",
    title: "Click the + Icon",
    description: "Start by clicking the plus button beside the chat input prompt.",
    icon: Plus,
    details: ["Located beside input box"],
  },
  {
    number: "02",
    title: "Upload Document",
    description: "Choose a PDF or TXT file you would like to analyze.",
    icon: Upload,
    details: ["PDF supported", "TXT supported"],
  },
  {
    number: "03",
    title: "Vector Ingestion",
    description: "Pipeline chunks, embeds, and indexes your document into Pinecone.",
    icon: Sparkles,
    details: ["Parsed into chunks", "Vectorized via Gemini"],
  },
  {
    number: "04",
    title: "Ask Anything",
    description: "Ask questions about your document using natural language queries.",
    icon: MessageCircle,
    details: ["Context-aware", "Conversational"],
  },
  {
    number: "05",
    title: "Discover Insights",
    description: "Get verified answers with source citations and page numbers.",
    icon: Lightbulb,
    details: ["Synthesized answers", "Exact citations"],
  },
];

export default function DocumentOnboarding() {
  return (
    <section className="relative flex h-full min-h-0 w-full items-center justify-center overflow-y-auto px-4 py-12 hide-scrollbar text-zinc-100 sm:px-6 lg:px-8">
      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 -top-40 h-96 w-96 -translate-x-1/2 rounded-full bg-zinc-800/20 blur-[120px]" />
        <div className="absolute -right-20 -bottom-40 h-96 w-96 rounded-full bg-zinc-700/10 blur-[120px]" />
      </div>

      <div className="relative z-10 w-full max-w-6xl space-y-12">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center space-y-3">
          <Badge
            variant="outline"
            className="inline-flex items-center gap-1.5 rounded-full border-zinc-800 bg-zinc-900 px-3 py-1 text-xs text-zinc-300"
          >
            <Sparkles size={13} className="text-zinc-400" />
            <span>Quick Start</span>
          </Badge>

          <h1 className="text-3xl font-bold tracking-tight text-zinc-100 sm:text-4xl lg:text-5xl">
            Turn Your Documents into{" "}
            <span className="bg-gradient-to-r from-zinc-100 via-zinc-300 to-zinc-500 bg-clip-text text-transparent">
              Actionable Insights
            </span>
          </h1>

          <p className="text-sm leading-relaxed text-zinc-400 sm:text-base">
            Upload your files, let the distributed pipeline index them, and start
            querying your personal knowledge base.
          </p>
        </div>

        {/* Steps Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((step) => {
            const Icon = step.icon;

            return (
              <Card
                key={step.number}
                className="group relative border-zinc-800/80 bg-zinc-900/40 backdrop-blur transition-all duration-200 hover:border-zinc-700 hover:bg-zinc-900/70"
              >
                <CardContent className="p-4 space-y-3 text-center flex flex-col items-center">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full border border-zinc-700 bg-zinc-800 text-[11px] font-mono font-bold text-zinc-300">
                    {step.number}
                  </div>

                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-800/80 text-zinc-200 transition-transform group-hover:scale-105 group-hover:text-zinc-100">
                    <Icon size={20} />
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-sm font-semibold text-zinc-200">
                      {step.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-zinc-400">
                      {step.description}
                    </p>
                  </div>

                  <div className="mt-auto w-full pt-3 border-t border-zinc-800/60 flex flex-wrap justify-center gap-1">
                    {step.details.map((detail) => (
                      <span
                        key={detail}
                        className="rounded-md border border-zinc-800 bg-zinc-950 px-2 py-0.5 text-[10px] text-zinc-400 font-mono"
                      >
                        {detail}
                      </span>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Bottom Flow Indicators */}
        <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-zinc-500">
          <div className="flex items-center gap-1.5">
            <FileText size={15} />
            <span className="text-zinc-400">Upload PDF / TXT</span>
          </div>

          <ArrowRight size={13} className="text-zinc-700" />

          <div className="flex items-center gap-1.5">
            <Brain size={15} />
            <span className="text-zinc-400">Embed & Store</span>
          </div>

          <ArrowRight size={13} className="text-zinc-700" />

          <div className="flex items-center gap-1.5 text-zinc-200 font-medium">
            <Search size={15} />
            <span>Retrieve & Answer</span>
          </div>
        </div>
      </div>
    </section>
  );
}
