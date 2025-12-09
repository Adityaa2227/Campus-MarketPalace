import { useState, useEffect } from 'react';
import axios from 'axios';
import io from 'socket.io-client';
import { Users, Search, Activity, Wifi } from 'lucide-react';

export default function ActiveUsers() {
  const [activeUserStats, setActiveUserStats] = useState({
      totalActiveUsers: 0,
      campusWise: []
  });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchActiveUsers();
    
    const socket = io('http://localhost:5000');
    socket.on('active_users_updated', () => {
        fetchActiveUsers(); 
    });
    
    return () => socket.disconnect();
  }, []);

  const fetchActiveUsers = async () => {
      try {
          const res = await axios.get('/admin/analytics/active');
          setActiveUserStats(res.data);
      } catch(e) {
          console.error(e);
      } finally {
          setLoading(false);
      }
  };

  if(loading) return <div className="p-10 text-white text-center">Loading Active Users...</div>;

  // Filter Logic
  const filteredCampuses = activeUserStats.campusWise.map(campus => {
      if(!search) return campus;
      
      const filteredUsers = campus.users?.filter(u => 
          u.displayName.toLowerCase().includes(search.toLowerCase()) || 
          u.email.toLowerCase().includes(search.toLowerCase())
      );
      
      return {
          ...campus,
          users: filteredUsers,
          count: filteredUsers?.length || 0 // Update count visually for filtered view? Or keep original? User asked for filtering. 
          // Let's show filtered users. If users array is empty after filter, maybe hide campus?
      };
  }).filter(c => c.users && c.users.length > 0);

  return (
    <div className="space-y-6">
       <div className="flex justify-between items-end border-b border-white/10 pb-6">
           <div>
               <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                   <Wifi className="text-green-400 animate-pulse" />
                   Real-Time Active Users
               </h1>
               <p className="text-gray-400 mt-2">Monitor who is currently online across all campuses.</p>
           </div>
           <div className="text-right">
               <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-green-400">
                   {activeUserStats.totalActiveUsers}
               </h2>
               <p className="text-sm font-bold text-gray-500 uppercase">Total Online</p>
           </div>
       </div>

       {/* Search */}
       <div className="relative max-w-md">
           <Search className="absolute left-3 top-3 text-gray-500 w-5 h-5" />
           <input 
             className="w-full bg-[#18181B] border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-white focus:ring-1 focus:ring-cyan-500 transition placeholder-gray-600"
             placeholder="Search by name or email..."
             value={search}
             onChange={e => setSearch(e.target.value)}
           />
       </div>

       {/* List */}
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCampuses.length === 0 ? (
                <div className="col-span-full text-center py-20 text-gray-500">
                    No active users found matching your search.
                </div>
            ) : (
                filteredCampuses.map(campus => (
                    <div key={campus.campusId} className="glass-card p-6 flex flex-col h-full animate-in fade-in zoom-in duration-300">
                        <div className="flex justify-between items-center mb-4 border-b border-white/5 pb-3">
                            <h3 className="font-bold text-white flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
                                {campus.campusName}
                            </h3>
                            <span className="text-xs font-bold bg-white/5 px-2 py-1 rounded text-cyan-400 border border-white/5">
                                {campus.count} Active
                            </span>
                        </div>
                        
                        <div className="space-y-3 flex-1 overflow-y-auto custom-scrollbar max-h-[400px]">
                            {campus.users?.map(u => (
                                <div key={u._id} className="group flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition border border-transparent hover:border-white/5">
                                    <div className="relative">
                                        <img src={u.profileImage || `https://ui-avatars.com/api/?name=${u.displayName}`} className="w-10 h-10 rounded-full bg-black/50 object-cover" />
                                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-[#18181B] rounded-full"></div>
                                    </div>
                                    <div className="overflow-hidden min-w-0 flex-1">
                                        <p className="text-gray-200 text-sm font-bold truncate group-hover:text-cyan-400 transition">{u.displayName}</p>
                                        <p className="text-gray-500 text-xs truncate">{u.email}</p>
                                    </div>
                                    {u.role !== 'user' && (
                                        <span className={`text-[10px] px-1.5 py-0.5 rounded border ml-1 font-bold ${
                                            u.role === 'admin' || u.role === 'super-admin' 
                                            ? 'text-purple-400 bg-purple-500/10 border-purple-500/20' 
                                            : 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20'
                                        }`}>
                                            {u.role === 'super-admin' ? 'S.ADMIN' : u.role.toUpperCase()}
                                        </span>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                ))
            )}
       </div>
    </div>
  );
}
