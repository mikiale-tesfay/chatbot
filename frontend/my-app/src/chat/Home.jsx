import { useState, useEffect, useRef } from "react";

import { Send, MessageCircle, Plus, Trash2, Bot, Loader2, X, PlusCircle, Voicemail, AudioLines } from "lucide-react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { API } from "../api/Axios";
import { useAuth } from "../contexts/AuthContext";
import ProfileSection from "../components/ProfilePopup";

// const API_URL = "http://localhost:5000/api";

function HomePage() {
  const { user } = useAuth();
  const { logout } = useAuth();

  const [chats, setChats] = useState([]);
  const [currentChat, setCurrentChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // CALLBACK
  const fetchChats = async () => {
    try {
      const response = await API.get(`/chat/history`);
      setChats(response.data.chats || []);
    } catch (error) {
      console.error("Error fetching chats:", error);
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    fetchChats();
  }, []);

  const loadChat = async (chatId) => {
    try {
      const response = await API.get(`/chat/${chatId}`);
      setCurrentChat(response.data);
      setMessages(response.data.messages);
      // Auto-close sidebar on mobile devices once a chat is selected
      if (window.innerWidth < 640) {
        setSidebarOpen(false);
      }
    } catch (error) {
      console.error("Error loading chat:", error);
    }
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = inputMessage;
    setInputMessage("");
    setIsLoading(true);

    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        content: userMessage,
        timestamp: new Date(),
      },
    ]);

    try {
      const response = await API.post(`/chat/message`, {
        message: userMessage,
        chatId: currentChat?._id,
      });

      setMessages(response.data.messages);
      setCurrentChat({ _id: response.data.chatId, messages: response.data.messages });
      fetchChats();
    } catch (error) {
      console.error("Error sending message:", error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, I encountered an error. Please try again.",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // 1. Check if cookie exists
  // console.log("COOKIE: ", document.cookie); // See what cookies you have

  const newChat = () => {
    setCurrentChat(null);
    setMessages([]);
    if (window.innerWidth < 640) {
      setSidebarOpen(false);
    }
  };

  const deleteChat = async (chatId, e) => {
    e.stopPropagation();
    try {
      await API.delete(`/chat/${chatId}`);
      fetchChats();
      if (currentChat?._id === chatId) {
        newChat();
      }
    } catch (error) {
      console.error("Error deleting chat:", error);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="flex h-screen bg-white overflow-hidden relative">
      {/* Mobile Backdrop Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/10 z-20 sm:hidden transition-opacity duration-300" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <div
        className={`bg-white border-r overflow-hidden border-gray-200 flex flex-col h-full transition-all duration-300 ease-in-out shrink-0 whitespace-nowrap
          fixed inset-y-0 left-0 z-30 sm:relative sm:z-auto
          ${sidebarOpen ? "max-w-100 w-full sm:max-w-64 translate-x-0" : "w-0 -translate-x-full sm:translate-x-0  border-r-0"}`}
      >
        <div className="p-4 relative border-b border-gray-200  items-center justify-between gap-2">
          <h2 className="font-bold text-lg">Bot Logo</h2>

          <X className="absolute top-5 right-5 " onClick={() => setSidebarOpen(false)} />
        </div>

        <div className="px-3">
          <button
            onClick={newChat}
            className="flex border border-gray-400 items-center justify-center gap-0 shadow-xl px-3 py-2 max-w-70 w-full rounded-full my-4 mt-6 mx-auto hover:scale-95 active:scale-95  transition-all duration-300"
          >
            <Plus size={18} />
            New Chat
          </button>
        </div>

        <div className="flex-1 flex flex-col gap-px overflow-y-auto">
          {chats?.map((chat, i) => (
            <div
              key={chat._id}
              onClick={() => loadChat(chat._id)}
              className={`${i === 0 && "border-t"} flex items-center justify-between p-3 active:bg-gray-50 hover:bg-gray-50 cursor-pointer border-b border-gray-200 ${
                currentChat?._id === chat._id ? "bg-gray-100 hover:bg-gray-200 border-none" : ""
              }`}
            >
              <div className="flex transition-all duration-300 active:scale-95  items-center gap-2 flex-1 min-w-0">
                <MessageCircle size={16} className="text-gray-500 shrink-0" />
                <span className="text truncate">{chat.messages[0]?.content.substring(0, 30) || "New Chat"}</span>
              </div>
              <button onClick={(e) => deleteChat(chat._id, e)} className="text-gray-400 hover:text-red-500 active:text-red-500 transition-colors">
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Header */}
        <div className="flex items-center px-3 gap-3 shrink-0 justify-between sticky top-0">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className={`${sidebarOpen && "opacity-0"} p-2 hover:bg-gray-100 rounded-lg transition-colors`}
          >
            <div className="flex gap-1 flex-col">
              <span className="w-7 h-0.5 bg-black"></span>
              <span className="w-7 h-0.5 bg-black"></span>
              <span className="w-5 h-0.5 bg-black"></span>
            </div>
          </button>

          <div className="">
            <ProfileSection />
          </div>
          {/* <div>
            {user?.name} <button onClick={logout}>Logout</button>
            <Link to={"/auth"}>Login</Link>
            <Link to={"/"}>Home</Link>
          </div> */}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto bg-gray-50/50 pt-5">
          <div className="max-w-3xl mx-auto space-y-4">
            {messages?.length === 0 && (
              <div className="text-center text-gray-500 mt-20">
                <Bot size={100} className="mx-auto mb-4 text-blue-700" />
                <h2 className="text-2xl font-semibold mb-2 text-black">Hi, How is it going {user?.name.split(" ")[0]} 🙂!</h2>
                <p>Ask me anything, and I'll do my best to help you.</p>

                <div className="mt-8 w-[80vw] mx-auto max-w-3xl flex gap-2 flex-wrap items-center justify-center">
                  <button className="border px-4 rounded-full border-gray-200 bg-white active:bg-gray-100 hover:bg-gray-100 text-gray-800 py-px">
                    Generate image
                  </button>

                  <button className="border px-4 rounded-full border-gray-200 bg-white active:bg-gray-100 hover:bg-gray-100 text-gray-800 py-px">
                    Help me plan my day !
                  </button>

                  <button className="border px-4 rounded-full border-gray-200 bg-white active:bg-gray-100 hover:bg-gray-100 text-gray-800 py-px">
                    Generate code
                  </button>

                  <button className="border px-4 rounded-full border-gray-200 bg-white active:bg-gray-100 hover:bg-gray-100 text-gray-800 py-px">
                    Dive into coding
                  </button>

                  <button className="border px-4 rounded-full border-gray-200 bg-white active:bg-gray-100 hover:bg-gray-100 text-gray-800 py-px">
                    Tell me a joke
                  </button>
                </div>
              </div>
            )}

            {messages?.map((message, index) => {
              const isUser = message.role === "user";
              return (
                <div key={index} className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`ai-response rounded-xl transition-all
                      ${isUser ? "group bg-gray-100 px-4 py-2.5  max-w-[85%] sm:max-w-[70%]" : "bg-white p-5 max-w-full border-none"}`}
                  >
                    {/* Markdown Renderer with proper text wraps */}
                    <div className="prose prose-[28px] max-w-none wrap-break-word overflow-x-auto leading-9">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
                    </div>
                    {/* <span className="text-[10px] block opacity-0 group-hover:opacity-70 text-right mt-1">
                      {new Date(message.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span> */}
                  </div>
                </div>
              );
            })}

            {isLoading && (
              <div className="flex gap-3 justify-start">
                <div className="shrink-0">
                  <div className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center">
                    <Bot size={16} className="text-white" />
                  </div>
                </div>
                <div className="bg-white rounded-lg px-4 py-2 border border-gray-200 shadow-sm flex items-center gap-2">
                  <Loader2 size={18} className="animate-spin text-blue-500" />
                  <span className="text-xs text-gray-500">Thinking...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="bg-gray-50 p-4 shrink-0">
          <div className="max-w-3xl mx-auto ">
            <div className="flex gap-1 items-center relative bg-white shadow-md border-gray-300 rounded-full p-1 px-4 focus-within:ring-2 focus-within:ring-gray-500/20 focus-within:border-black transition-all ">
              <textarea
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Type your message here..."
                className="flex-1 resize-none border-0 bg-transparent pl-8 p-2.5 focus:outline-none focus:ring-0 text-[15px]"
                rows="1"
                style={{ minHeight: "40px", maxHeight: "140px" }}
              />
              <button
                onClick={sendMessage}
                disabled={isLoading || !inputMessage.trim()}
                className="w-10 mt-1 h-10 rounded-full text-blue-500 bg-blue-200 flex items-center justify-center border border-blue-100 hover:bg-blue-100 active:bg-blue-100 transition-all disabled:opacity-40 disabled:bg-blue-100 disabled:cursor-not-allowed shrink-0 mb-0.5 mr-0.5"
              >
                <Send size={22} />
              </button>

              <div className="hover:bg-gray-200 active:bg-gray-200 rounded-full absolute left-3 top-2.75  p-1">
                <PlusCircle className="text-gray-700 rounded-full" />
              </div>

              <div className="hover:bg-gray-200 active:bg-gray-200 rounded-full  p-2">
                <AudioLines className="text-gray-700 rounded-full" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HomePage;
