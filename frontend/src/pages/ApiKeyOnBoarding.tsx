import {
  KeyRound,
  Sparkles,
  Brain,
  Settings2,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  MessageCircle,
  ExternalLink,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface ApiKeyOnboardingProps {
  onConfigure?: () => void;
}

const steps = [
  {
    number: "01",
    title: "Obtain Your API Keys",
    description:
      "Create API keys for Gemini and Groq from their respective developer dashboards.",
    icon: KeyRound,
  },
  {
    number: "02",
    title: "Configure in Sidebar",
    description:
      "Open the API configuration panel located on the left sidebar and paste your keys.",
    icon: Settings2,
  },
  {
    number: "03",
    title: "Start Chatting",
    description:
      "Once your keys are saved, upload your PDF or TXT documents and explore insights.",
    icon: MessageCircle,
  },
];

const services = [
  {
    name: "Gemini",
    description: "Embeddings & Semantic Context",
    icon: Brain,
    url: "https://aistudio.google.com/app/apikey",
  },
  {
    name: "Groq",
    description: "Ultra-fast LLM Inference",
    icon: Sparkles,
    url: "https://console.groq.com/keys",
  },
];

export default function ApiKeyOnboarding({
  onConfigure,
}: ApiKeyOnboardingProps) {
  return (
    <main className="flex h-full flex-1 items-center justify-center overflow-y-auto px-4 py-12 hide-scrollbar text-zinc-100 sm:px-6 lg:px-8">
      <div className="w-full max-w-4xl space-y-10">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-700/60 bg-zinc-900 text-zinc-200 shadow-sm">
            <KeyRound size={22} />
          </div>

          <Badge variant="outline" className="border-zinc-800 bg-zinc-900 text-xs font-mono text-zinc-400">
            Setup Required
          </Badge>

          <h1 className="text-3xl font-bold tracking-tight text-zinc-100 sm:text-4xl">
            Configure Your AI Workspace
          </h1>

          <p className="text-sm leading-relaxed text-zinc-400 sm:text-base">
            To query documents with dedicated rate limits, configure your own API keys.
            Keys are encrypted and used solely for your requests.
          </p>
        </div>

        {/* Required Services */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Required Providers
            </h2>
            <Badge variant="secondary" className="border border-zinc-800 bg-zinc-900 text-[10px] text-zinc-500 font-mono">
              2 Services
            </Badge>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {services.map((service) => {
              const Icon = service.icon;

              return (
                <Card
                  key={service.name}
                  className="group relative border-zinc-800/80 bg-zinc-900/50 backdrop-blur transition-all duration-200 hover:border-zinc-700 hover:bg-zinc-900/80"
                >
                  <CardHeader className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-zinc-700 bg-zinc-800 text-zinc-200">
                          <Icon size={18} />
                        </div>
                        <div>
                          <CardTitle className="text-sm font-semibold text-zinc-100">
                            {service.name}
                          </CardTitle>
                          <CardDescription className="text-xs text-zinc-400">
                            {service.description}
                          </CardDescription>
                        </div>
                      </div>

                      <Button asChild variant="ghost" size="icon" className="h-8 w-8 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800">
                        <a
                          href={service.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={`Create ${service.name} key`}
                        >
                          <ExternalLink size={14} />
                        </a>
                      </Button>
                    </div>

                    <div className="mt-4 flex items-center gap-1.5 text-[11px] text-zinc-500 font-mono">
                      <KeyRound size={12} />
                      <span>Click arrow ↗ to generate key</span>
                    </div>
                  </CardHeader>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Steps */}
        <div className="grid gap-4 md:grid-cols-3">
          {steps.map((step) => {
            const Icon = step.icon;

            return (
              <Card
                key={step.number}
                className="relative border-zinc-800/80 bg-zinc-900/40 backdrop-blur"
              >
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-zinc-500">
                      {step.number}
                    </span>
                    <div className="flex h-8 w-8 items-center justify-center rounded-md border border-zinc-700/60 bg-zinc-800 text-zinc-300">
                      <Icon size={16} />
                    </div>
                  </div>

                  <h3 className="text-sm font-semibold text-zinc-200">
                    {step.title}
                  </h3>

                  <p className="text-xs leading-relaxed text-zinc-400">
                    {step.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Configure Banner CTA */}
        <div
          onClick={onConfigure}
          className="group flex cursor-pointer items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 transition-all hover:border-zinc-700 hover:bg-zinc-900"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-zinc-700 bg-zinc-800 text-zinc-200">
              <Settings2 size={19} />
            </div>

            <div>
              <p className="text-sm font-semibold text-zinc-200">
                Ready to configure your keys?
              </p>
              <p className="text-xs text-zinc-400">
                Use the API Configuration form in the left sidebar to save your keys.
              </p>
            </div>
          </div>

          <ArrowRight
            size={18}
            className="text-zinc-400 transition-transform group-hover:translate-x-1 group-hover:text-zinc-100"
          />
        </div>

        {/* Security & Lifecycle Hint */}
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <ShieldCheck size={14} className="text-zinc-400" />
            <span>Encrypted transmission via HTTPS to backend orchestrator</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-zinc-500">
            <span className="text-zinc-300">Create keys</span>
            <ArrowRight size={12} className="text-zinc-600" />
            <span className="text-zinc-300">Configure</span>
            <ArrowRight size={12} className="text-zinc-600" />
            <span className="text-zinc-300">Upload documents</span>
            <ArrowRight size={12} className="text-zinc-600" />
            <span className="text-zinc-300">Chat with AI</span>
            <CheckCircle2 size={14} className="text-emerald-400" />
          </div>
        </div>
      </div>
    </main>
  );
}
