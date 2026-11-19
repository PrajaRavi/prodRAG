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

export default function Login() {
  const navigate = useNavigate();
  const [password, setpassword] = useState("");
  const { setIsLogin } = useUser();
  const [email, setEmail] = useState("");
  const [Flag, setFlag] = useState(false);

  const handleLogin = async (e: FormEvent) => {
    try {
      e.preventDefault();
      if (!password.trim() || !email.trim()) return;

      setFlag(true);

      const { data, error }: { data: any; error: any } = await supabase
        .from("users")
        .select("*")
        .eq("email", email);

      console.log(data);

      if (data?.length === 0) {
        toast.error("You have not created an account. Please create an account first");
        navigate("/signup");
      } else if (error) {
        console.log(error);
        toast.error("Sign in failed");
      } else {
        if (data[0].email) {
          if (data[0].password === password) {
            localStorage.setItem(localUsre, email);
            setIsLogin(true);
            navigate("/analyze");
          } else {
            toast.warn("Invalid credentials");
          }
        }
      }
      console.log(error);
    } catch (err) {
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
                Welcome back
              </CardTitle>
              <CardDescription className="mt-1 text-sm text-zinc-400">
                Enter your credentials to access your RAG workspace
              </CardDescription>
            </div>
          </CardHeader>

          <form onSubmit={handleLogin}>
            <CardContent className="space-y-4">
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
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-xs font-medium text-zinc-300">
                    Password
                  </Label>
                </div>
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
                disabled={!password.trim() || !email.trim() || Flag}
                className="w-full gap-2 shadow-sm"
              >
                {Flag ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <span>Continue</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </Button>

              <p className="text-center text-xs text-zinc-500">
                Don&apos;t have an account?{" "}
                <Link to="/signup" className="font-medium text-zinc-300 hover:text-zinc-100 underline underline-offset-4">
                  Create an account
                </Link>
              </p>
            </CardFooter>
          </form>
        </Card>
      </div>
    </main>
  );
}
