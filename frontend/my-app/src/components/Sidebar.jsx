import { Image, MessageCircle, Plus, Trash2, Clock, Search, SidebarIcon } from "lucide-react";
import { useState } from "react";

const Sidebar = ({ chats, sidebarOpen, setSidebarOpen, newChat, loadChat, deleteChat, currentChat }) => {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredChats = chats?.filter((chat) => chat.messages[0]?.content.toLowerCase().includes(searchQuery.toLowerCase())) || [];

  return (
    <>
      {/* Mobile Overlay */}
      {sidebarOpen && <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-20 sm:hidden" onClick={() => setSidebarOpen(false)} />}

      <div
        className={`overflow-hidden flex shadow-xl flex-col h-screen bg-[#f9fcfe] backdrop-blur-sm border-r border-gray-300 transition-all duration-300 ease-in-out shrink-0
        fixed inset-y-0 left-0 z-50 sm:relative sm:z-auto
        ${sidebarOpen ? "w-full sm:w-72 translate-x-0 shadow-2xl p-1 sm:shadow-none" : "w-0 -translate-x-full sm:translate-x-0"}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-2 pt-4 border-b border-gray-200 min-h-16">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5">
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/8/81/Wikimedia-logo.svg?utm_source=na.wikipedia.org&utm_campaign=index&utm_content=original"
                alt=""
              />
            </div>
            <span className="font-bold text-lg bg-linear-to-r from-yellow-900 to-yellow-800 bg-clip-text text-transparent">Replica</span>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="p-2 hover:bg-gray-100 rounded-xl transition-all duration-200">
            <SidebarIcon size={18} className="text-gray-500" />
          </button>
        </div>

        {/* Quick Actions */}
        <div className="px-3 pt-3 mb-3 pb-3 border-b border-gray-200">
          <div className="flex flex-col gap-2">
            <h2 className="flex-1 flex items-center gap-1.5">
              <Image size={16} />
              <span>Projects</span>
            </h2>

            <h2 className="flex-1 flex items-center gap-1.5">
              <Clock size={16} />
              <span>Explore More</span>
            </h2>
            <h2 className="flex-1 flex items-center gap-1.5">
              <Image size={16} />
              <span>Projects</span>
            </h2>

            <h2 className="flex-1 flex items-center gap-1.5">
              <Clock size={16} />
              <span>Explore More</span>
            </h2>
          </div>
        </div>

        {/* Search */}
        <div className="px-3 pt-3">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search chats..."
              className="w-full pl-9 pr-3 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all duration-200"
            />
          </div>
        </div>

        {/* Chat List */}
        <div className="flex-1 overflow-y-auto px-2 py-3">
          {filteredChats.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-gray-400">
              <MessageCircle size={32} className="mb-2 opacity-30" />
              <p className="text-sm">No chats found</p>
              <button onClick={newChat} className="mt-2 text-sm text-green-500 hover:text-green-600 font-medium">
                Start a new conversation →
              </button>
            </div>
          ) : (
            <div className="space-y-0.5">
              {filteredChats.map((chat) => {
                const firstMessage = chat.messages[0]?.content || "New Chat";
                const preview = firstMessage.length > 35 ? firstMessage.substring(0, 35) + "..." : firstMessage;
                const isActive = currentChat?._id === chat._id;

                return (
                  <div
                    key={chat._id}
                    onClick={() => loadChat(chat._id)}
                    className={`group relative flex items-center justify-between px-3 py-1.5 rounded-full cursor-pointer ${
                      isActive ? "bg-linear-to-r from-blue-50 to-purple-50 border border-blue-200/50" : "hover:bg-blue-50"
                    }`}
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className={`p-1.5 rounded-lg ${isActive ? "bg-blue-100 text-blue-600" : "bg-gray-100 text-gray-500"}`}>
                        <MessageCircle size={14} />
                      </div>
                      <span className={`text-sm truncate ${isActive ? "text-gray-900 font-medium" : "text-gray-600"}`}>{preview}</span>
                    </div>
                    <button
                      onClick={(e) => deleteChat(chat._id, e)}
                      className={`p-1.5 cursor-pointer rounded-lg transition-all duration-200 ${
                        isActive
                          ? "opacity-100 text-gray-400 hover:text-red-500 hover:bg-red-50"
                          : "opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 hover:bg-red-50"
                      }`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-100/50 px-3 py-3">
          {/* New Chat Button */}
          <div className="px-3 pb-2 pt-8">
            <button
              onClick={newChat}
              className="flex items-center justify-center gap-2 w-full bg-linear-to-br from-green-700 to-green-800 text-white font-medium px-4 py-2 rounded-full shadow-lg  hover:scale-[1.02] active:scale-95 transition-all duration-200"
            >
              <Plus size={18} />
              <span>New Chat</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
