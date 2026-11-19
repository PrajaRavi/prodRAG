import { ArrowRight, BrainCircuit, Database, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { useUser } from "../context/Global";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function Landing() {
  const { setAnalyzerPageVisible } = useUser();

  useEffect(() => {
    setAnalyzerPageVisible(false);
  }, [setAnalyzerPageVisible]);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 antialiased selection:bg-zinc-800 selection:text-zinc-100">
      <main className="relative overflow-hidden pt-16">
        {/* Subtle Zinc Gradient Glow */}
        <div className="pointer-events-none absolute left-1/2 top-0 h-120 w-160 -translate-x-1/2 rounded-full bg-zinc-800/20 blur-3xl" />
        <div className="pointer-events-none absolute right-1/4 top-1/3 h-80 w-80 rounded-full bg-zinc-700/10 blur-3xl" />

        <section className="relative mx-auto flex min-h-[calc(100vh-64px)] max-w-6xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6 lg:px-8">
          <Badge
            variant="outline"
            className="mb-8 inline-flex items-center gap-2 rounded-full border-zinc-800 bg-zinc-900/80 px-4 py-1.5 text-xs text-zinc-300 shadow-sm backdrop-blur"
          >
            <BrainCircuit size={14} className="text-zinc-400" />
            <span>Production RAG Workspace</span>
          </Badge>

          <h1 className="max-w-4xl text-4xl font-bold tracking-tight text-zinc-100 sm:text-6xl lg:text-7xl">
            Chat with your{" "}
            <span className="bg-gradient-to-r from-zinc-100 via-zinc-300 to-zinc-500 bg-clip-text text-transparent">
              documents
            </span>
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-7 text-zinc-400 sm:text-lg">
            Upload your knowledge, retrieve relevant information and interact
            with your documents through an intelligent, production-ready RAG pipeline.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Button asChild size="lg" className="gap-2 px-6 shadow-md transition-all">
              <Link to="/analyze">
                <span>Start analyzing</span>
                <ArrowRight size={16} />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="border-zinc-800 bg-zinc-900/60 text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100">
              <Link to="/login">
                <span>Sign In</span>
              </Link>
            </Button>
          </div>

          <div className="mt-24 grid w-full max-w-4xl gap-4 sm:grid-cols-3 text-left">
            {[
              {
                icon: Database,
                title: "Vector Search",
                description: "Semantic document retrieval powered by high-dimensional vector embeddings.",
                badge: "Pinecone",
              },
              {
                icon: BrainCircuit,
                title: "AI Answers",
                description: "Context-aware responses generated with state-of-the-art LLMs and reasoning models.",
                badge: "Gemini & Groq",
              },
              {
                icon: ShieldCheck,
                title: "Isolated Data",
                description: "Conversation-level index partitioning ensuring clean and secure multi-document separation.",
                badge: "Partitioned",
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <Card
                  key={item.title}
                  className="group relative overflow-hidden border-zinc-800/80 bg-zinc-900/40 backdrop-blur transition-all duration-300 hover:border-zinc-700 hover:bg-zinc-900/70 hover:shadow-lg hover:shadow-zinc-950/50"
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-700/60 bg-zinc-800/60 text-zinc-200 transition-colors group-hover:border-zinc-600 group-hover:text-zinc-100">
                        <Icon size={20} />
                      </div>
                      <Badge variant="secondary" className="border border-zinc-800 bg-zinc-800/50 text-[10px] text-zinc-400 font-mono">
                        {item.badge}
                      </Badge>
                    </div>
                    <CardTitle className="mt-4 text-base font-semibold text-zinc-100">
                      {item.title}
                    </CardTitle>
                    <CardDescription className="text-xs leading-relaxed text-zinc-400">
                      {item.description}
                    </CardDescription>
                  </CardHeader>
                </Card>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
