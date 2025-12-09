import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import io from 'socket.io-client';
import { useAuth } from '../context/AuthContext';
import ChatList from '../components/chat/ChatList';
import ChatWindow from '../components/chat/ChatWindow';

export default function Chat() {
  const { user } = useAuth();
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const socketRef = useRef();

  // 1. Initial Socket Connection
  useEffect(() => {
    socketRef.current = io('http://localhost:5000');
    
    // Listen for incoming messages
    socketRef.current.on('receive_message', (message) => {
      // Append to active chat if open
      // We use functional state update to access latest state if needed, or just depend on 'activeChat' logic
      // Ideally, we need to know the activeChat ID inside this closure.
      // Easiest is to check against ref or rely on component re-render listener effect, 
      // OR just update messages if chatId matches.
      
      setMessages((prev) => {
        // Only append if it belongs to current chat
        // BUT we don't have activeChat in this scope if we defined effect once.
        // We will move this listener to the activeChat effect? 
        // No, global listener is better for Notifications. 
        // Let's rely on checking `message.chatId` against a ref or re-binding.
        // Simple approach: Global listener updates the chat list previews, 
        // and specific listener updates message list? 
        return prev; // See next effect
      });
      
      fetchChats(); // Always refresh list order/preview
    });

    return () => socketRef.current.disconnect();
  }, []);

  // 2. Active Chat & Message Listener
  useEffect(() => {
    if (!activeChat) return;

    fetchMessages(activeChat._id);
    socketRef.current.emit('join_room', activeChat._id);
    
    // Mark as read immediately when entering
    markChatRead(activeChat._id);

    const handleMessage = (message) => {
      if (message.chatId === activeChat._id) {
        setMessages(prev => [...prev, message]);
        // Also mark as read in background/debounced in real app, here explicit
        markChatRead(activeChat._id);
      }
    };

    socketRef.current.on('receive_message', handleMessage);
    // Listen for new_message event which is the standardized event name now
    socketRef.current.on('new_message', handleMessage);

    return () => {
      socketRef.current.off('receive_message', handleMessage);
      socketRef.current.off('new_message', handleMessage);
    };
  }, [activeChat]);

  // Global Chat List Listener
  useEffect(() => {
     if(!socketRef.current) return;
     
     const handleListUpdate = (data) => {
         // data: { chatId, lastMessage }
         setChats(prev => prev.map(c => {
             if(c._id === data.chatId) {
                 return { 
                     ...c, 
                     lastMessage: data.lastMessage, 
                     lastMessageTime: new Date().toISOString(),
                     unreadCount: (activeChat?._id === data.chatId) ? 0 : (c.unreadCount + 1)
                 };
             }
             return c;
         }).sort((a,b) => new Date(b.lastMessageTime) - new Date(a.lastMessageTime)));
     };

     socketRef.current.on('chat_list_update', handleListUpdate);
     
     // Also listen for new_message globally to update list if not in active chat?
     // Actually chat_list_update from server is better optimization.
     
     return () => {
         socketRef.current?.off('chat_list_update', handleListUpdate);
     }
  }, [activeChat]);

  const markChatRead = async (chatId) => {
      try {
          await axios.patch(`/chats/${chatId}/read`);
          // clear unread locally
          setChats(prev => prev.map(c => c._id === chatId ? { ...c, unreadCount: 0 } : c));
      } catch(e) { console.error(e); }
  };

  // 3. Fetch Initial Chats
  useEffect(() => {
    fetchChats();
  }, []);

  const fetchChats = async () => {
    try {
      const res = await axios.get('/chats');
      setChats(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchMessages = async (chatId) => {
    try {
      const res = await axios.get(`/chats/${chatId}/messages`);
      setMessages(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const sendMessage = async (text, type = 'text', offerAmount = null, attachment = null) => {
    if (!activeChat) return;

    try {
      const payload = { text, type, offerAmount, attachment };
      const res = await axios.post(`/chats/${activeChat._id}/messages`, payload);
      const savedMsg = res.data;
      
      // Emit to server
      socketRef.current.emit('send_message', {
        roomId: activeChat._id,
        message: savedMsg
      });

      // Optimistic update handled via socket "receive_message" usually,
      // but to be safe/fast for sender:
      // setMessages(prev => [...prev, savedMsg]); 
      // (Depends on if server echoes back to sender. If so, don't duplicate.)
      
    } catch (err) {
      console.error('Failed to send', err);
    }
  };

  return (
    <div className="h-[calc(100vh-100px)] flex overflow-hidden glass rounded-3xl border-white/5 shadow-2xl">
       {/* Sidebar */}
       <div className={`${activeChat ? 'hidden md:flex' : 'flex'} w-full md:w-1/3 md:min-w-[320px] flex-shrink-0 flex-col h-full border-r border-white/5`}>
          <ChatList 
            chats={chats} 
            activeChat={activeChat} 
            onSelectChat={setActiveChat} 
            user={user} 
          />
       </div>

       {/* Main Window */}
       <div className={`${!activeChat ? 'hidden md:flex' : 'flex'} w-full md:w-2/3 flex-col h-full bg-black/20 backdrop-blur-sm`}>
          {activeChat && (
             <button onClick={() => setActiveChat(null)} className="md:hidden p-4 text-cyan-400 font-bold flex items-center gap-2 bg-[#18181B] border-b border-white/10">
               ← Back to Chats
             </button>
          )}
          <ChatWindow 
            activeChat={activeChat} 
            messages={messages} 
            user={user} 
            onSendMessage={sendMessage}
          />
       </div>
    </div>
  );
}
