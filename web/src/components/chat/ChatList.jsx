import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';

export default function ChatList({ chats, activeChat, onSelectChat, user }) {
  const [search, setSearch] = useState('');

  const filteredChats = chats.filter(chat => {
    const peer = chat.participants.find(p => p._id !== user.id) || {};
    return peer.displayName?.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="w-full h-full glass border-r-0 border-white/5 flex flex-col bg-[#18181B]/50 backdrop-blur-xl">
      {/* Header */}
      <div className="p-4 border-b border-white/5 flex justify-between items-center bg-transparent">
         <h2 className="font-bold text-xl text-white">Messages</h2>
         <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center text-white font-bold border border-white/10 text-xs">
           {user.displayName?.[0] || 'U'}
         </div>
      </div>

      {/* Search */}
      <div className="p-4">
        <div className="relative group">
           <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-lg opacity-30 group-hover:opacity-75 transition duration-500 blur"></div>
           <input 
             className="relative w-full pl-9 pr-4 py-2 bg-[#0E0E10] border-none rounded-lg text-sm focus:ring-1 focus:ring-cyan-500/50 text-white placeholder-gray-500 transition-all"
             placeholder="Search chats..."
             value={search}
             onChange={e => setSearch(e.target.value)}
           />
           <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 text-gray-400 absolute left-3 top-3.5 z-10">
             <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
           </svg>
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto space-y-1 p-2">
        {filteredChats.length === 0 ? (
           <div className="text-center text-gray-500 text-sm mt-10">No chats found</div>
        ) : (
           filteredChats.map(chat => {
             const peer = chat.participants.find(p => p._id !== user.id) || {};
             const isActive = activeChat?._id === chat._id;
             
             return (
               <div 
                 key={chat._id} 
                 onClick={() => onSelectChat(chat)}
                 className={`p-3 rounded-xl cursor-pointer transition-all duration-200 flex items-center gap-3 border ${
                   isActive 
                   ? 'bg-white/10 border-cyan-500/30 shadow-[0_0_10px_rgba(0,209,255,0.1)]' 
                   : 'hover:bg-white/5 border-transparent'
                 }`}
               >
                 <div className="relative">
                   <div className="w-12 h-12 rounded-full p-[2px] bg-gradient-to-tr from-cyan-500/50 to-purple-500/50">
                     <div className="w-full h-full rounded-full bg-[#18181B] flex items-center justify-center overflow-hidden">
                       {peer.profileImage ? (
                          <img src={peer.profileImage} className="w-full h-full object-cover" />
                       ) : (
                          <span className="text-white font-bold">{peer.displayName?.[0] || 'U'}</span>
                       )}
                     </div>
                   </div>
                   {/* Online dot placeholder */}
                   <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-[#18181B] rounded-full shadow-[0_0_5px_#22c55e]"></div>
                 </div>

                 <div className="flex-1 min-w-0">
                   <div className="flex justify-between items-baseline mb-1">
                      <h3 className={`font-semibold truncate ${isActive ? 'text-cyan-400' : 'text-gray-200'}`}>
                        {peer.displayName || 'Unknown User'}
                      </h3>
                      <span className="text-[10px] text-gray-500 font-medium">
                        {chat.lastMessageTime && formatDistanceToNow(new Date(chat.lastMessageTime), { addSuffix: false })}
                      </span>
                   </div>
                   <div className="flex justify-between items-center">
                      <p className={`text-sm truncate pr-2 ${isActive ? 'text-gray-300' : 'text-gray-500'}`}>
                        {chat.lastMessage || 'Start a conversation'}
                      </p>
                      
                      {/* Unread Badge */}
                      {chat.unreadCount > 0 && (
                        <span className="w-5 h-5 bg-cyan-500 text-black text-[10px] rounded-full flex items-center justify-center font-bold shadow-lg shadow-cyan-500/50 animate-bounce">
                            {chat.unreadCount}
                        </span>
                      )}
                   </div>
                 </div>
               </div>
             );
           })
        )}
      </div>
    </div>
  );
}
