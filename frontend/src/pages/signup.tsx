import { useState, type FormEvent } from "react";
import { BrainCircuit, ArrowRight, Loader2 } from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { supabase } from "../utils/supabase";
import { localUsre } from "../utils/const";
import { useUser } from "../context/Global";

export default function Signup() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const { setIsLogin } = useUser();
  const [Flag, setFlag] = useState(false);
  const [password, setpassword] = useState("");

  const handleLogin = async (e: FormEvent) => {
    try {
      e.preventDefault();
      if (!name.trim() || !email.trim()) return;

      setFlag(true);

      const { data, error } = await supabase
        .from("users")
        .insert({ name: name, email: email, password: password });

      console.log(data);
      if (error) {
        if (error.code === "23505") {
          navigate("/login");
          toast.error("This user already exists in the database. Please login");
        } else {
          toast.error(error?.message);
        }
      } else {
        localStorage.setItem(localUsre, email);
        setIsLogin(true);
        toast.success("Signed up successfully!");
        setName("");
        setEmail("");
        setpassword("");
        navigate("/analyze");
      }
    } catch (err: any) {
      console.log(err);
    } finally {
      setFlag(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-zinc-950 px-4 py-12 selection:bg-zinc-800 selection:text-zinc-100 sm:px-6">
      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/3 top-1/4 h-80 w-80 rounded-full bg-zinc-800/20 blur-3xl" />
        <div className="absolute bottom-1/4 right-1/3 h-80 w-80 rounded-full bg-zinc-700/10 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        <Card className="border-zinc-800/90 bg-zinc-900/60 shadow-2xl backdrop-blur-xl">
          <CardHeader className="space-y-3 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-700/60 bg-zinc-800/80 text-zinc-100 shadow-sm">
              <BrainCircuit size={24} />
            </div>
            <div>
              <CardTitle className="text-2xl font-bold tracking-tight text-zinc-100">
                Create an account
              </CardTitle>
              <CardDescription className="mt-1 text-sm text-zinc-400">
                Get started with your personalized RAG workspace
              </CardDescription>
            </div>
          </CardHeader>

          <form onSubmit={handleLogin}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-xs font-medium text-zinc-300">
                  Full Name
                </Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="border-zinc-800 bg-zinc-950/70 text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-600 focus-visible:ring-zinc-700"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-xs font-medium text-zinc-300">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="border-zinc-800 bg-zinc-950/70 text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-600 focus-visible:ring-zinc-700"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-xs font-medium text-zinc-300">
                  Password
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setpassword(e.target.value)}
                  className="border-zinc-800 bg-zinc-950/70 text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-600 focus-visible:ring-zinc-700"
                  required
                />
              </div>
            </CardContent>

            <CardFooter className="flex flex-col gap-4 pt-2">
              <Button
                type="submit"
                disabled={!name.trim() || !email.trim() || Flag}
                className="w-full gap-2 shadow-sm"
              >
                {Flag ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Creating account...</span>
                  </>
                ) : (
                  <>
                    <span>Continue</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </Button>

              <p className="text-center text-xs text-zinc-500">
                Already have an account?{" "}
                <Link to="/login" className="font-medium text-zinc-300 hover:text-zinc-100 underline underline-offset-4">
                  Sign in
                </Link>
              </p>
            </CardFooter>
          </form>
        </Card>
      </div>
    </main>
  );
}
