import { Link } from "react-router-dom";
import { BrainCircuit, Sparkles } from "lucide-react";
import { useUser } from "../../context/Global";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function Navbar() {
  const { IsLogin } = useUser();

  return (
    <header className="fixed left-0 right-0 top-0 z-50 border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-2.5 font-semibold text-zinc-100 transition-opacity hover:opacity-90"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-700/60 bg-zinc-900 text-zinc-100 shadow-sm">
            <BrainCircuit size={19} className="text-zinc-100" />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-base font-semibold tracking-tight text-zinc-100">
              RAG<span className="text-zinc-400 font-normal">Flow</span>
            </span>
            <Badge variant="outline" className="hidden sm:inline-flex border-zinc-800 bg-zinc-900 text-[10px] text-zinc-400 font-mono">
              v1.0
            </Badge>
          </div>
        </Link>

        <nav className="flex items-center gap-2">
          {!IsLogin && (
            <div className="flex items-center gap-1.5">
              <Button asChild variant="ghost" size="sm" className="text-zinc-300 hover:text-zinc-100 hover:bg-zinc-850">
                <Link to="/login">Login</Link>
              </Button>
              <Button asChild variant="ghost" size="sm" className="text-zinc-300 hover:text-zinc-100 hover:bg-zinc-850">
                <Link to="/signup">Signup</Link>
              </Button>
            </div>
          )}

          <Button asChild size="sm" className="gap-1.5 font-medium shadow-sm">
            <Link to="/analyze">
              <Sparkles size={14} />
              <span>Analyze</span>
            </Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}
