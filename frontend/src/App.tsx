import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Landing from "./pages/landing";
import Login from "./pages/Login";
import Analyze from "./pages/Analyze";
import Navbar from "./components/layout/Navbar";
import Signup from "./pages/signup";
import { UserContext } from "./context/Global";
import { useEffect, useState } from "react";
import { localUsre } from "./utils/const";
import { supabase } from "./utils/supabase";
import type {
  Conversation,
  FetchConversationOptions,
  PaginationConversationOptions,
  User,
} from "./types";
import NotFound from "./pages/NotFound";
import { TooltipProvider } from "@/components/ui/tooltip";

const PAGE_SIZE = 2;

function App() {
  const [IsLogin, setIsLogin] = useState<boolean>(false);
  const [user, setuser] = useState<User>({ email: "", id: 0, name: "" });
  const [GetUserSignal, setGetUserSignal] = useState<boolean>(false);
  const [AnalyzerPageVisible, setAnalyzerPageVisible] = useState<boolean>(false);
  const [ConversationHistory, setConversationHistory] = useState<Conversation[]>([]);
  const [ActiveConversation, setActiveConversation] = useState<Conversation>({
    id: "",
    doc_name: "",
  });
  const [ConversationHistorySignal, setConversationHistorySignal] =
    useState<boolean>(false);
  const [DocumentModelOpen, setDocumentModelOpen] = useState<boolean>(false);
  const [ConversationHistoryPagination, setConversationHistoryPagination] =
    useState<PaginationConversationOptions>({ page: 1, total_page: 1 });

  async function handleShowMoreConversationHistory() {
    try {
      if (
        Number(ConversationHistoryPagination.page) >
        Number(ConversationHistoryPagination.total_page)
      ) {
        toast.warn("You have reached the end of history");
        return;
      }
      await getConversationHistory({
        page: Number(ConversationHistoryPagination.page),
        pageSize: PAGE_SIZE,
        user_id: user.id,
      });
    } catch (error) {
      console.log(error);
    }
  }

  async function getConversationHistory({
    page = 1,
    pageSize = PAGE_SIZE,
    user_id,
  }: FetchConversationOptions = {}) {
    try {
      setConversationHistorySignal(true);
      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;

      console.log("get-conversation-history", user);
      const { data, error, count } = await supabase
        .from("conversation_history")
        .select("*", { count: "exact" })
        .eq("user_id", user_id)
        .order("created_at", { ascending: false })
        .range(from, to);

      if (error) {
        console.error("Error fetching conversation history:", error);
        throw error;
      }

      if (page === 1) {
        setConversationHistory(data || []);
      } else if (page <= Number(count)) {
        setConversationHistory([...ConversationHistory, ...(data || [])]);
      }

      setConversationHistoryPagination({
        page: page + 1,
        total_page: count ? Math.ceil(count / pageSize) : 0,
      });
    } catch (error) {
      console.log(error);
      throw new Error("Something went wrong in getConversationHistory");
    } finally {
      setConversationHistorySignal(false);
    }
  }

  async function GetUser(email: string) {
    try {
      const { data, error }: { data: any; error: any } = await supabase
        .from("users")
        .select(
          "id,email,name,count,GROQ_API_KEY,GEMINI_API_KEY,PINECONE_API_KEY,api_configured"
        )
        .eq("email", email);

      console.log(data);
      if (data?.length === 0) {
        toast.error("You have not created an account. Please create an account first");
      } else if (error) {
        console.log(error);
        toast.error("Sign in failed");
      } else {
        if (data[0].email) {
          console.log(data[0]);
          setuser(data[0]);
        }
      }
    } catch (error) {
      console.log(error);
    }
  }

  useEffect(() => {
    if (localStorage.getItem(localUsre)) {
      GetUser(String(localStorage.getItem(localUsre)));
      setIsLogin(true);
    }
  }, [IsLogin]);

  useEffect(() => {
    if (localStorage.getItem(localUsre) && user.id !== 0) {
      getConversationHistory({ page: 1, pageSize: PAGE_SIZE, user_id: user.id });
    }
  }, [user]);

  return (
    <UserContext.Provider
      value={{
        IsLogin,
        setIsLogin,
        user,
        setuser,
        GetUserSignal,
        setGetUserSignal,
        AnalyzerPageVisible,
        setAnalyzerPageVisible,
        ConversationHistory,
        setConversationHistory,
        ActiveConversation,
        setActiveConversation,
        DocumentModelOpen,
        setDocumentModelOpen,
      }}
    >
      <TooltipProvider delayDuration={150}>
        <BrowserRouter>
          {AnalyzerPageVisible === false && <Navbar />}

          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route
              path="/analyze"
              element={
                <Analyze
                  ConversationHistorySignal={ConversationHistorySignal}
                  handleShowMoreConversationHistory={
                    handleShowMoreConversationHistory
                  }
                />
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
        <ToastContainer theme="dark" position="bottom-right" />
      </TooltipProvider>
    </UserContext.Provider>
  );
}

export default App;
