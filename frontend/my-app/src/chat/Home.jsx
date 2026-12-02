import { useState, useEffect, useRef } from "react";
import { Bot, Loader2, SidebarIcon, X, ArrowUp, PenLine } from "lucide-react";
import { Copy, RotateCw, ThumbsUp, ThumbsDown, Volume2, Forward } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { API } from "../api/Axios";
import { useAuth } from "../contexts/AuthContext";
import Sidebar from "../components/Sidebar";
import { Link } from "react-router-dom";
import ProfilePopup from "../components/ProfilePopup";

function HomePage() {
  const { user } = useAuth();

  const [loginModalOpen, setLoginModalOpen] = useState(false);

  const [chats, setChats] = useState([]);
  const [currentChat, setCurrentChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchChats = async () => {
    setIsLoading(true);
    try {
      const response = await API.get(`/chat/history`);
      setChats(response.data.chats || []);
    } catch (error) {
      console.error("Error fetching chats:", error);
    } finally {
      setIsLoading(false);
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
      if (window.innerWidth < 640) {
        setSidebarOpen(false);
      }
    } catch (error) {
      console.error("Error loading chat:", error);
    }
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    if (!user) {
      setLoginModalOpen(true);
      return;
    }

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

  const handleInputChange = (e) => {
    setInputMessage(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 200) + "px";
    }
  };

  const suggestionPrompts = [
    { icon: "🎨", label: "Generate image" },
    { icon: "📋", label: "Help me plan my day" },
    { icon: "📝", label: "Summarize this text" },
    { icon: "💻", label: "Explain this code" },
    { icon: "😄", label: "Tell me a joke" },
  ];

  if (isLoading && messages.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500 mb-4"></div>
          <h1 className="text-2xl font-bold text-gray-900">Loading...</h1>
        </div>
      </div>
    );
  }

  if (loginModalOpen) {
    return (
      <div className="flex items-center justify-center bg-gray-50 relative h-screen">
        <div className="text-center bg-white p-8 rounded-lg shadow-md relative">
          <X onClick={() => setLoginModalOpen(false)} className="absolute top-4 right-4 cursor-pointer text-gray-500 hover:text-gray-700" />
          {/* SVG */}
          <div className="mb-4">
            <svg className="w-16 h-16 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
              />
            </svg>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 mb-3">Please Sign in to access the chat</h1>

          <Link to="/auth" className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded">
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-white overflow-hidden relative">
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/10 z-20 sm:hidden transition-opacity duration-75" onClick={() => setSidebarOpen(false)} />
      )}

      <Sidebar
        chats={chats}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        newChat={newChat}
        loadChat={loadChat}
        deleteChat={deleteChat}
        currentChat={currentChat}
      />

      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <div className="flex items-center px-3 py-3 gap-3 shrink-0 justify-between  top-0 bg-transparent">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className={`${sidebarOpen && "opacity-0"} p-2 hover:bg-gray-100 rounded-lg transition-colors`}
          >
            <SidebarIcon size={20} />
          </button>
          <div className="">
            <ProfilePopup />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 ">
          <div className="max-w-3xl mx-auto overflow-y-auto space-y-4 min-h-[calc(100vh-200px)]">
            {messages?.length === 0 && (
              <div className="mt-20">
                <p className="text-xl font-semibold font-sans">Hey {user?.name?.split(" ")[0]} 👋 </p>
                <p>welcome in! What"s on your mind?</p>

                <div className="flex flex-col items- justify-center text-center">
                  <div className="w-full max-w-2xl grid grid-cols-2 sm:grid-cols-3 gap-2 mt-8">
                    {suggestionPrompts.map((suggestion, idx) => (
                      <button
                        key={idx}
                        onClick={() => setInputMessage(suggestion.label)}
                        className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl hover:border-blue-400 hover:bg-blue-50/50 transition-all duration-200 hover:shadow-md text-sm text-gray-700"
                      >
                        <span>{suggestion.icon}</span>
                        <span className="truncate">{suggestion.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {messages?.map((message, index) => {
              const isUser = message.role === "user";
              return (
                <div>
                  <div key={index} className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`ai-response rounded-xl transition-all
                      ${isUser ? "group bg-gray-100 px-4 py-2.5  max-w-[85%] sm:max-w-[70%]" : "px-3 py-5 max-w-full border-none"}`}
                    >
                      <div className="prose prose-[28px] max-w-none wrap-break-word overflow-x-auto leading-9">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
                      </div>
                    </div>
                  </div>
                  {isUser ? (
                    <div className="flex items-center justify-end mt-2 mr-2 gap-6 text-gray-500">
                      <Copy className="h-4 w-4" />
                      <PenLine className="h-4 w-4" />
                    </div>
                  ) : (
                    <div className="flex items-center gap-6 text-gray-500 pl-3">
                      <Copy className="h-5 w-5" />
                      <RotateCw className="h-5 w-5" />
                      <ThumbsUp className="h-5 w-5" />
                      <ThumbsDown className="h-5 w-5" />
                      <Volume2 className="h-5 w-5" />
                      <Forward className="h-5 w-5" />
                    </div>
                  )}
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

        <div className="p-4 shrink-0">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center gap-2 bg-white border border-gray-300 rounded-2xl shadow-s focus-within:border-green-800 transition-all duration-200 p-3">
              <textarea
                ref={textareaRef}
                value={inputMessage}
                onChange={handleInputChange}
                onKeyDown={handleKeyPress}
                placeholder="What's on your mind?"
                className="flex-1 resize-none border-0 bg-transparent focus:outline-none focus:ring-0 text-[15px] py-2 px-2 leading-relaxed min-h-11 max-h-50 placeholder:text-lg"
                rows="1"
              />

              <button
                onClick={sendMessage}
                disabled={isLoading || !inputMessage.trim()}
                className={`p-2.5 rounded-xl transition-all duration-200 ${
                  !inputMessage.trim() || isLoading
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "bg-green-900 text-white hover:bg-green-800 hover:shadow-lg hover:shadow-blue-500/25 active:scale-95"
                }`}
              >
                <ArrowUp size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HomePage;
