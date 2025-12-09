import { formatDistanceToNow } from 'date-fns';
import { X, Check, Bell, CheckCircle } from 'lucide-react';
import axios from 'axios';

export default function NotificationDrawer({ isOpen, onClose, notifications, markAsRead, markAllAsRead }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-in fade-in duration-300"
        onClick={onClose}
      ></div>

      {/* Drawer */}
      <div className="relative w-full max-w-md bg-[#18181B] h-full shadow-2xl border-l border-white/10 flex flex-col animate-in slide-in-from-right duration-300">
        <div className="p-4 border-b border-white/10 flex justify-between items-center bg-white/5">
          <div className="flex items-center gap-3">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Bell size={20} className="text-cyan-400" />
                Notifications
              </h2>
              {notifications.some(n => !n.isRead) && (
                  <button 
                    onClick={markAllAsRead}
                    className="text-[10px] uppercase font-bold text-cyan-400 hover:text-cyan-300 border border-cyan-500/30 bg-cyan-500/10 px-2 py-1 rounded flex items-center gap-1 transition-all hover:bg-cyan-500/20"
                  >
                      <CheckCircle size={12} />
                      Mark All Read
                  </button>
              )}
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <X size={20} className="text-gray-400" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {notifications.length === 0 ? (
             <div className="flex flex-col items-center justify-center h-64 text-center">
                <Bell size={48} className="text-gray-600 mb-4" />
                <p className="text-gray-500">No notifications yet.</p>
             </div>
          ) : (
             notifications.map(notif => (
               <div 
                 key={notif._id} 
                 className={`p-4 rounded-xl border transition-all ${
                    notif.isRead 
                    ? 'bg-transparent border-white/5 opacity-70' 
                    : notif.priority === 'high'
                        ? 'bg-red-500/10 border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.2)]'
                        : 'bg-white/5 border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.1)]'
                 }`}
               >
                 <div className="flex justify-between items-start mb-2">
                    <h3 className={`font-bold text-sm flex items-center gap-2 ${notif.isRead ? 'text-gray-400' : notif.priority === 'high' ? 'text-red-400' : 'text-white'}`}>
                        {notif.priority === 'high' && <span className="text-lg">⚠️</span>}
                        {notif.title}
                    </h3>
                    {!notif.isRead && (
                        <span className={`w-2 h-2 rounded-full ${notif.priority === 'high' ? 'bg-red-500' : 'bg-cyan-500'}`}></span>
                    )}
                 </div>
                 
                 <p className="text-gray-300 text-sm mb-3 whitespace-pre-wrap">{notif.message}</p>
                 
                 <div className="flex justify-between items-center">
                    <span className="text-[10px] text-gray-500">
                        {formatDistanceToNow(new Date(notif.createdAt))} ago
                    </span>
                    {!notif.isRead && (
                        <button 
                          onClick={() => markAsRead(notif._id)}
                          className="flex items-center gap-1 text-[10px] uppercase font-bold text-cyan-400 hover:text-cyan-300 transition-colors"
                        >
                            <Check size={12} />
                            Mark Rendered
                        </button>
                    )}
                 </div>
               </div>
             ))
          )}
        </div>
      </div>
    </div>
  );
}
