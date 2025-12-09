import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';
import { Bell, Send, Trash2, Eye, Users } from 'lucide-react';

export default function NotificationManager() {
  const [notifications, setNotifications] = useState([]);
  const [campuses, setCampuses] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [formData, setFormData] = useState({
      title: '',
      message: '',
      campusScope: ['all'],
      type: 'announcement',
      priority: 'normal'
  });

  const [prevewMode, setPreviewMode] = useState(false);

  useEffect(() => {
    fetchNotifications();
    fetchCampuses();
  }, []);

  const fetchNotifications = async () => {
    try {
        const res = await axios.get('/notifications/admin');
        setNotifications(res.data);
    } catch(err) {
        toast.error('Failed to fetch notifications');
    } finally {
        setLoading(false);
    }
  };

  const fetchCampuses = async () => {
      try {
          const res = await axios.get('/admin/campus');
          setCampuses(res.data);
      } catch(err) {
          console.error("Failed to fetch campuses");
      }
  };

  const handleSubmit = async (e) => {
      e.preventDefault();
      try {
          await axios.post('/notifications/admin', formData);
          toast.success('Notification Sent Successfully! 🚀');
          setFormData({ title: '', message: '', campusScope: ['all'], type: 'announcement', priority: 'normal' });
          fetchNotifications();
      } catch(err) {
          toast.error('Failed to send notification');
      }
  };

  const handleDelete = async (id) => {
      // Direct delete without confirm or use custom toast confirm if preferred, but user said 'not working' 
      // often due to native confirm issues or blocking.
      try {
          await axios.delete(`/notifications/admin/${id}`);
          toast.success('Deleted');
          setNotifications(notifications.filter(n => n._id !== id));
      } catch(err) {
          toast.error('Failed to delete');
      }
  };

  const toggleCampus = (campusId) => {
      setFormData(prev => {
          const current = prev.campusScope;
          if (campusId === 'all') {
              // If 'all' is clicked, clear others? Or just toggle 'all'?
              // Let's say 'all' overrides everything.
              return { ...prev, campusScope: ['all'] };
          }

          let newScope;
          if (current.includes('all')) {
              // If switching from 'all' to specific, clear 'all' first
              newScope = [campusId];
          } else {
              if (current.includes(campusId)) {
                  newScope = current.filter(id => id !== campusId);
              } else {
                  newScope = [...current, campusId];
              }
          }
          
          // If nothing selected, default to all?? Or empty? User choice. Let's keep empty possible but warn?
          if (newScope.length === 0) newScope = ['all']; 

          return { ...prev, campusScope: newScope };
      });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
        <div>
            <h1 className="text-3xl font-bold text-white mb-2">📢 Announcements</h1>
            <p className="text-gray-400">Broadcast updates to all students instantly.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Create Form */}
            <div className="bg-[#18181B] border border-white/10 rounded-2xl p-6 shadow-xl">
                <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                    <Send size={20} className="text-cyan-400" />
                    Send New
                </h2>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="text-sm text-gray-400 block mb-1">Title</label>
                        <input 
                           required
                           className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-cyan-500 transition-colors"
                           value={formData.title}
                           onChange={e => setFormData({...formData, title: e.target.value})}
                           placeholder="e.g. Server Maintenance"
                        />
                    </div>

                    <div>
                        <label className="text-sm text-gray-400 block mb-1">Message</label>
                        <textarea 
                           required
                           className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-cyan-500 transition-colors h-32 resize-none"
                           value={formData.message}
                           onChange={e => setFormData({...formData, message: e.target.value})}
                           placeholder="Type your announcement here..."
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm text-gray-400 block mb-2">Target Scope</label>
                            <div className="flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    onClick={() => toggleCampus('all')}
                                    className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors ${formData.campusScope.includes('all') ? 'bg-cyan-500 border-cyan-500 text-white' : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'}`}
                                >
                                    All Campuses 🌍
                                </button>
                                {campuses.map(campus => (
                                    <button
                                        key={campus._id}
                                        type="button"
                                        onClick={() => toggleCampus(campus._id)}
                                        className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors ${formData.campusScope.includes(campus._id) ? 'bg-cyan-500 border-cyan-500 text-white' : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'}`}
                                    >
                                        {campus.name}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div>
                            <label className="text-sm text-gray-400 block mb-1">Priority</label>
                            <div className="flex bg-white/5 rounded-lg p-1 border border-white/10">
                                <button
                                  type="button"
                                  onClick={() => setFormData({...formData, priority: 'normal'})}
                                  className={`flex-1 py-1 text-sm rounded transition-all ${formData.priority === 'normal' ? 'bg-cyan-500 text-white' : 'text-gray-400 hover:text-white'}`}
                                >
                                    Normal
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setFormData({...formData, priority: 'high'})}
                                  className={`flex-1 py-1 text-sm rounded transition-all ${formData.priority === 'high' ? 'bg-red-500 text-white' : 'text-gray-400 hover:text-white'}`}
                                >
                                    High
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Preview Toggle */}
                    <div className="flex items-center gap-2 cursor-pointer" onClick={() => setPreviewMode(!prevewMode)}>
                        <div className={`w-10 h-6 rounded-full p-1 transition-colors ${prevewMode ? 'bg-cyan-500' : 'bg-gray-700'}`}>
                            <div className={`w-4 h-4 rounded-full bg-white shadow transition-transform ${prevewMode ? 'translate-x-4' : ''}`}></div>
                        </div>
                        <span className="text-sm text-gray-400">Show Preview</span>
                    </div>

                    {prevewMode && (
                        <div className={`mt-4 p-4 rounded-xl border backdrop-blur-sm relative overflow-hidden transition-all ${
                            formData.priority === 'high' 
                            ? 'bg-red-500/10 border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.2)]' 
                            : 'bg-white/5 border-white/10 bg-cyan-900/10 border-cyan-500/30'
                        }`}>
                             <div className="flex justify-between items-start mb-2">
                                 <h4 className={`font-bold flex items-center gap-2 ${formData.priority === 'high' ? 'text-red-400' : 'text-white'}`}>
                                    {formData.priority === 'high' && <span>⚠️</span>}
                                    {formData.title || 'Notification Title'}
                                 </h4>
                                 <span className="text-[10px] text-gray-500">Just now</span>
                             </div>
                             <p className="text-sm text-gray-300 whitespace-pre-wrap">{formData.message || 'Message content will appear here...'}</p>
                        </div>
                    )}

                    <button 
                      type="submit"
                      className="w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold rounded-xl hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] transition-all flex items-center justify-center gap-2 mt-4"
                    >
                        <Send size={18} />
                        Broadcast Notification
                    </button>
                </form>
            </div>

            {/* List & Analytics */}
            <div className="space-y-6">
                 {/* Quick Stats Mockup */}
                 <div className="grid grid-cols-2 gap-4">
                     <div className="bg-[#18181B] border border-white/10 p-4 rounded-xl">
                        <p className="text-gray-400 text-xs uppercase">Total Sent</p>
                        <h3 className="text-2xl font-bold text-white">{notifications.length}</h3>
                     </div>
                     <div className="bg-[#18181B] border border-white/10 p-4 rounded-xl">
                        <p className="text-gray-400 text-xs uppercase">Total Views</p>
                        <h3 className="text-2xl font-bold text-cyan-400">
                            {notifications.reduce((acc, curr) => acc + (curr.viewCount || 0), 0)}
                        </h3>
                     </div>
                 </div>

                 <div className="bg-[#18181B] border border-white/10 rounded-2xl overflow-hidden shadow-xl max-h-[600px] overflow-y-auto">
                     <div className="p-4 border-b border-white/10 sticky top-0 bg-[#18181B] z-10">
                        <h3 className="font-bold text-white">History</h3>
                     </div>
                     <div className="divide-y divide-white/5">
                        {loading ? (
                            <p className="p-8 text-center text-gray-500">Loading...</p>
                        ) : notifications.length === 0 ? (
                            <p className="p-8 text-center text-gray-500">No notifications sent yet.</p>
                        ) : (
                            notifications.map(notif => (
                                <div key={notif._id} className="p-4 hover:bg-white/5 transition-colors group">
                                     <div className="flex justify-between items-start mb-2">
                                         <div>
                                             <h4 className="font-bold text-white text-sm">{notif.title}</h4>
                                             <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded border ${notif.priority === 'high' ? 'border-red-500 text-red-400 bg-red-500/10' : 'border-gray-600 text-gray-400'}`}>
                                                 {notif.priority}
                                             </span>
                                             <span className="text-[10px] text-gray-500 ml-2">
                                                 {formatDistanceToNow(new Date(notif.createdAt))} ago
                                             </span>
                                         </div>
                                         <button onClick={() => handleDelete(notif._id)} className="text-gray-600 hover:text-red-400 transition-colors">
                                             <Trash2 size={16} />
                                         </button>
                                     </div>
                                     <p className="text-gray-400 text-sm line-clamp-2 mb-3">{notif.message}</p>
                                     
                                     <div className="flex items-center justify-between text-xs text-gray-500">
                                         <span className="flex items-center gap-1">
                                             <Users size={12} />
                                             Scope: {Array.isArray(notif.campusScope) 
                                                ? (notif.campusScope.includes('all') ? 'All Campuses' : `${notif.campusScope.length} Campuses`) 
                                                : notif.campusScope}
                                         </span>
                                         <span className="flex items-center gap-1 text-cyan-500">
                                             <Eye size={12} />
                                             {notif.viewCount} read
                                         </span>
                                     </div>
                                </div>
                            ))
                        )}
                     </div>
                 </div>
            </div>
        </div>
    </div>
  );
}
