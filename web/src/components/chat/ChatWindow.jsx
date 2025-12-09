import { useRef, useEffect, useState } from 'react';
import { format, isToday, isYesterday } from 'date-fns';
import { MoreVertical, Flag, Ban, Paperclip, ExternalLink } from 'lucide-react';
import ChatInput from './ChatInput';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function ChatWindow({ activeChat, messages, user, onSendMessage }) {
  const [showMenu, setShowMenu] = useState(false);
  
  // Close menu on click outside
  useEffect(() => {
     const clickHandler = () => setShowMenu(false);
     window.addEventListener('click', clickHandler);
     return () => window.removeEventListener('click', clickHandler);
  }, []);

  const handleBlock = async () => {
      if(!confirm('Block this user? They wont be able to message you.')) return;
      try {
          // Assuming peer is the other participant
          const peer = activeChat.participants.find(p => p._id !== user.id);
          await axios.post(`/users/${peer._id}/block`);
          toast.success('User blocked');
      } catch(e) { toast.error('Failed to block'); }
  };

  const handleReport = async () => {
      const reason = prompt("Enter report reason:");
      if(!reason) return;
      try {
          const peer = activeChat.participants.find(p => p._id !== user.id);
          await axios.post(`/users/${peer._id}/report`, { reason, description: 'Reported from chat' });
          toast.success('Report submitted');
      } catch(e) { toast.error('Failed to report'); }
  };

  const menuRef = useRef(null);

  // ... existing logic ...
  // ... (keep handleRespondOffer, scrollRef, useEffect, groupMessagesByDate, getDayLabel) ...

  const handleRespondOffer = async (msgId, status) => {
     try {
       await axios.post(`/chats/${activeChat._id}/messages/${msgId}/respond`, { status });
       window.location.reload(); 
     } catch(err) {
       toast.error('Action failed');
     }
  };
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const groupMessagesByDate = (msgs) => {
    if (!Array.isArray(msgs)) return {};
    const groups = {};
    msgs.forEach(msg => {
      try {
        const date = new Date(msg.createdAt || msg.timestamp).toDateString(); 
        if (date === 'Invalid Date') return;
        if (!groups[date]) groups[date] = [];
        groups[date].push(msg);
      } catch (e) {}
    });
    return groups;
  };

  const getDayLabel = (dateStr) => {
      const date = new Date(dateStr);
      if (isToday(date)) return 'Today';
      if (isYesterday(date)) return 'Yesterday';
      return format(date, 'MMMM d, yyyy');
  };
  
  const messageGroups = groupMessagesByDate(messages);
  const peer = activeChat ? activeChat.participants?.find(p => p._id !== user.id) || {} : {};

  if (!activeChat) return <div className="flex-1 flex items-center justify-center text-gray-500">Select a chat</div>;

  return (
    <div className="flex-1 flex flex-col bg-transparent h-full relative">
      {/* Header */}
      <div className="p-4 border-b border-white/5 flex justify-between items-center z-10 bg-[#18181B]/80 backdrop-blur-md">
         <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-cyan-500 to-purple-600 p-[2px]">
                 <img src={peer.profileImage || `https://ui-avatars.com/api/?name=${peer.displayName}`} className="w-full h-full rounded-full object-cover bg-black" />
             </div>
             <div>
                <h3 className="font-bold text-gray-100 flex items-center gap-2">
                    {peer.displayName}
                    {/* Online Dot Placeholder for future socket implementation */}
                    {/* <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span> */}
                </h3>
                {activeChat.listingId && <span className="text-xs text-gray-400">Regarding Item</span>}
             </div>
         </div>
         
         <div className="relative" ref={menuRef} onClick={e => e.stopPropagation()}>
             <button onClick={() => setShowMenu(!showMenu)} className="p-2 hover:bg-white/10 rounded-full transition">
                 <MoreVertical size={20} className="text-gray-400" />
             </button>
             {showMenu && (
                 <div className="absolute right-0 top-10 w-48 bg-[#18181B] border border-white/10 rounded-xl shadow-2xl py-1 z-50 overflow-hidden">
                     <button onClick={handleReport} className="w-full text-left px-4 py-3 text-sm text-gray-300 hover:bg-white/5 hover:text-white flex items-center gap-2">
                         <Flag size={14} /> Report User
                     </button>
                     <button onClick={handleBlock} className="w-full text-left px-4 py-3 text-sm text-red-400 hover:bg-white/5 hover:text-red-300 flex items-center gap-2">
                         <Ban size={14} /> Block User
                     </button>
                 </div>
             )}
         </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
         {Object.keys(messageGroups).map(date => (
            <div key={date}>
               <div className="flex justify-center mb-6">
                  <span className="bg-white/5 text-gray-400 text-[10px] font-bold px-3 py-1 rounded-full uppercase">{getDayLabel(date)}</span>
               </div>
               <div className="space-y-3">
                  {messageGroups[date].map((msg, i) => {
                     const isMe = msg.sender === user.id || msg.sender?._id === user.id;
                     const isOffer = msg.type === 'offer';
                     const isListing = msg.type === 'listing';
                     
                     return (
                        <div key={i} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[75%] flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                            
                            {/* Card Bubbles */}
                            {isOffer ? (
                               <div className={`p-4 rounded-xl border ${isMe ? 'bg-cyan-900/20 border-cyan-500/50' : 'bg-gray-800/50 border-white/10'}`}>
                                  <p className="text-sm text-gray-400 mb-1">Make an Offer</p>
                                  <p className="text-2xl font-bold text-white mb-3">₹{msg.offerAmount}</p>
                                  
                                  {/* Status Logic */}
                                  {msg.offerStatus === 'pending' ? (
                                     !isMe ? (
                                       <div className="flex gap-2 mt-2">
                                          <button onClick={() => handleRespondOffer(msg._id, 'accepted')} className="px-3 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600 transition">Accept</button>
                                          <button onClick={() => handleRespondOffer(msg._id, 'rejected')} className="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600 transition">Reject</button>
                                       </div>
                                     ) : (
                                       <span className="text-xs text-yellow-500 bg-yellow-500/10 px-2 py-1 rounded border border-yellow-500/20">Pending Response</span>
                                     )
                                  ) : (
                                     <span className={`text-xs px-2 py-1 rounded font-bold border ${msg.offerStatus === 'accepted' ? 'text-green-400 bg-green-500/10 border-green-500/20' : 'text-red-400 bg-red-500/10 border-red-500/20'}`}>
                                        Offer {msg.offerStatus.charAt(0).toUpperCase() + msg.offerStatus.slice(1)}
                                     </span>
                                  )}
                               </div>
                            ) : isListing ? (
                               <div className="bg-[#18181B] border border-white/10 rounded-xl overflow-hidden max-w-[250px] shadow-lg">
                                  {msg.attachment?.image && (
                                      <div className="h-32 w-full overflow-hidden">
                                          <img src={msg.attachment.image} className="w-full h-full object-cover" />
                                      </div>
                                  )}
                                  <div className="p-3">
                                      <h4 className="font-bold text-white text-sm truncate">{msg.attachment?.title || 'Listing'}</h4>
                                      <p className="text-cyan-400 font-mono text-sm mb-2">₹{msg.attachment?.price || '0'}</p>
                                      
                                      <a href={`/product/${msg.attachment?.listingId}`} target="_blank" className="block w-full text-center py-1.5 bg-white/10 hover:bg-white/20 text-xs font-bold rounded transition text-white">
                                          View Listing <ExternalLink size={10} className="inline ml-1 mb-0.5"/>
                                      </a>
                                  </div>
                               </div>
                            ) : (
                               /* Standard Text Bubble */
                               <div className={`px-4 py-2.5 rounded-2xl text-sm ${isMe ? 'bg-cyan-600 text-white rounded-br-none' : 'bg-white/10 text-gray-200 rounded-bl-none'}`}>
                                  {msg.text}
                               </div>
                            )}

                            <div className="flex items-center gap-1 mt-1 px-1">
                                <span className="text-[10px] text-gray-500">
                                   {format(new Date(msg.createdAt || msg.timestamp), 'h:mm a')}
                                </span>
                                {isMe && (
                                    <span className="text-[10px] text-cyan-500">
                                        {msg.readBy?.length > 1 ? '✓✓' : '✓'}
                                    </span>
                                )}
                            </div>
                          </div>
                        </div>
                     );
                  })}
               </div>
            </div>
         ))}
         <div ref={scrollRef} />
      </div>

      <ChatInput onSend={onSendMessage} />
    </div>
  );
}
