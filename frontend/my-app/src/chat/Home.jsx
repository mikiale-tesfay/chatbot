import { useState, useEffect, useRef } from "react";
import { Send, Bot, Loader2, AudioLines, SidebarIcon, Plus, Globe, BotIcon, X } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { API } from "../api/Axios";
import { useAuth } from "../contexts/AuthContext";
import ProfileSection from "../components/ProfilePopup";
import Sidebar from "../components/Sidebar";
import { Link } from "react-router-dom";

function HomePage() {
  const { user } = useAuth();

  const [searchMode, setSearchMode] = useState(false);
  const [deepThink, setDeepThink] = useState(false);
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
      <div className="flex items-center justify-center h-screen bg-gray-50 relative">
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
        <div className="flex items-center px-3 py-3 gap-3 shrink-0 justify-between sticky top-0">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className={`${sidebarOpen && "opacity-0"} p-2 hover:bg-gray-100 rounded-lg transition-colors`}
          >
            <SidebarIcon size={20} />
          </button>
          <div className="">
            <ProfileSection />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto bg-gray-50/50 pt-5">
          <div className="max-w-3xl mx-auto space-y-4">
            {messages?.length === 0 && (
              <div className="text-center text-gray-500 mt-20">
                <div className="">
                  <h1 className="text-4xl font-bold text-gray-900 mb-2">Hi, {user?.name.split(" ")[0]} 👋</h1>
                  <p className="text-gray-500 text-lg">What can I help you with today?</p>
                </div>

                <div className="p-4 shrink-0">
                  <div className="max-w-3xl mx-auto">
                    <div className="flex flex-col gap-2 bg-white border border-blue-300 rounded-2xl shadow-s hover:shadow-md focus-within:shadow-lg focus-within:border-blue-400 transition-all duration-200 p-1.5">
                      <textarea
                        ref={textareaRef}
                        value={inputMessage}
                        onChange={handleInputChange}
                        onKeyDown={handleKeyPress}
                        placeholder="Ask me anything..."
                        className="flex-1 resize-none border-0 bg-transparent focus:outline-none focus:ring-0 text-[15px] py-2 px-2 leading-relaxed min-h-11 max-h-50"
                        rows="2"
                      />

                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <button
                            className={`${deepThink ? "bg-blue-100 text-blue-700 border-blue-500" : "border-blue-200"} border border-blue-200  rounded-xl flex gap-1 items-center px-3 py-1`}
                            onClick={() => setDeepThink(!deepThink)}
                          >
                            <BotIcon size={14} /> Deep Think
                          </button>

                          <button
                            className={`border ${searchMode ? "bg-blue-100 text-blue-700 border-blue-500" : "border-blue-200"} rounded-xl flex gap-1 items-center px-3 py-1`}
                            onClick={() => setSearchMode(!searchMode)}
                          >
                            <Globe size={14} /> Search
                          </button>
                        </div>

                        <div className="flex items-center gap-1">
                          <button className="p-2 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all duration-200">
                            <Plus size={18} />
                          </button>
                          <button className="p-2 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all duration-200">
                            <AudioLines size={18} />
                          </button>
                          <button
                            onClick={sendMessage}
                            disabled={isLoading || !inputMessage.trim()}
                            className={`p-2.5 rounded-xl transition-all duration-200 ${
                              !inputMessage.trim() || isLoading
                                ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                                : "bg-blue-600 text-white hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-500/25 active:scale-95"
                            }`}
                          >
                            <Send size={18} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-center justify-center text-center">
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
        {messages?.length > 0 && (
          <div className="p-4 shrink-0">
            <div className="max-w-3xl mx-auto">
              <div className="flex flex-col gap-2 bg-white border border-blue-300 rounded-2xl shadow-s hover:shadow-md focus-within:shadow-lg focus-within:border-blue-400 transition-all duration-200 p-1.5">
                <textarea
                  ref={textareaRef}
                  value={inputMessage}
                  onChange={handleInputChange}
                  onKeyDown={handleKeyPress}
                  placeholder="Ask me anything..."
                  className="flex-1 resize-none border-0 bg-transparent focus:outline-none focus:ring-0 text-[15px] py-2 px-2 leading-relaxed min-h-11 max-h-50"
                  rows="1"
                />

                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <button
                      className={`${deepThink ? "bg-blue-100 text-blue-700 border-blue-500" : "border-blue-200"} border border-blue-200  rounded-xl flex gap-1 items-center px-3 py-1`}
                      onClick={() => setDeepThink(!deepThink)}
                    >
                      <BotIcon size={14} /> Deep Think
                    </button>

                    <button
                      className={`border ${searchMode ? "bg-blue-100 text-blue-700 border-blue-500" : "border-blue-200"} rounded-xl flex gap-1 items-center px-3 py-1`}
                      onClick={() => setSearchMode(!searchMode)}
                    >
                      <Globe size={14} /> Search
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <button className="p-2 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all duration-200">
                      <Plus size={18} />
                    </button>
                    <button className="p-2 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all duration-200">
                      <AudioLines size={18} />
                    </button>
                    <button
                      onClick={sendMessage}
                      disabled={isLoading || !inputMessage.trim()}
                      className={`p-2.5 rounded-xl transition-all duration-200 ${
                        !inputMessage.trim() || isLoading
                          ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                          : "bg-blue-600 text-white hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-500/25 active:scale-95"
                      }`}
                    >
                      <Send size={18} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default HomePage;
