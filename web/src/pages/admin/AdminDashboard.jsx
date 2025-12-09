import { useState, useEffect } from 'react';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { Users, ShoppingBag, AlertTriangle, CheckCircle, TrendingUp, Activity } from 'lucide-react';
import io from 'socket.io-client';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeListings: 0,
    completedDeals: 0, 
    reports: 0,
    activityData: []
  });
  
  const [activeUserStats, setActiveUserStats] = useState({
      totalActiveUsers: 0,
      campusWise: []
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
    fetchActiveUsers();
    
    // Socket Listener for Real-time Active Updates
    const socket = io('http://localhost:5000');
    socket.on('active_users_updated', (data) => {
        fetchActiveUsers(); 
    });
    
    return () => socket.disconnect();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await axios.get('/admin/stats');
      setStats(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchActiveUsers = async () => {
      try {
          const res = await axios.get('/admin/analytics/active');
          setActiveUserStats(res.data);
      } catch(e) {
          console.error(e);
      }
  };

  if(loading) return <div className="p-10 text-white text-center">Loading Admin Data...</div>;

  return (
    <div className="space-y-8">
       <h1 className="text-3xl font-bold text-white mb-6">Admin Control Panel</h1>

       {/* Real-Time Active Users Section */}
       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
           <div className="glass-card p-6 relative overflow-hidden flex flex-col justify-center items-center text-center animate-in fade-in zoom-in">
               <div className="absolute top-2 right-2">
                   <div className="relative">
                      <span className="w-3 h-3 bg-green-500 rounded-full animate-ping absolute"></span>
                      <span className="w-3 h-3 bg-green-500 rounded-full relative z-10 block"></span>
                   </div>
               </div>
               <Activity className="w-12 h-12 text-cyan-400 mb-2" />
               <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500 drop-shadow-[0_0_10px_rgba(34,211,238,0.5)]">
                   {activeUserStats.totalActiveUsers}
               </h2>
               <p className="text-gray-400 text-sm font-bold uppercase tracking-wider mt-1">Active Users Now</p>
           </div>
           
           <div className="glass-card p-4 lg:col-span-2 flex flex-col">
               <h3 className="text-white font-bold mb-4 flex items-center gap-2 text-sm uppercase text-gray-400">
                  <span className="w-2 h-2 bg-cyan-400 rounded-full"></span>
                  Campus Engagement
               </h3>
               <div className="flex-1 min-h-[150px]">
                   <ResponsiveContainer width="100%" height="100%">
                       <BarChart data={activeUserStats.campusWise}>
                          <XAxis dataKey="campusName" stroke="#555" tick={{fill: '#666', fontSize: 10}} interval={0} />
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#18181B', border: '1px solid #333' }}
                            itemStyle={{ color: '#fff' }}
                            cursor={{fill: 'rgba(255,255,255,0.05)'}}
                          />
                          <Bar dataKey="activeCount" radius={[4, 4, 0, 0]}>
                            {activeUserStats.campusWise.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={['#06b6d4', '#8b5cf6', '#ec4899'][index % 3]} />
                            ))}
                          </Bar>
                       </BarChart>
                   </ResponsiveContainer>
               </div>
           </div>
       </div>
       
       {/* Stats Grid */}
       <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <StatCard 
             title="Total Users" 
             value={stats.totalUsers} 
             icon={<Users className="w-6 h-6 text-cyan-400" />} 
             change="+12% this week"
          />
          <StatCard 
             title="Active Listings" 
             value={stats.activeListings} 
             icon={<ShoppingBag className="w-6 h-6 text-purple-400" />} 
             change="+5% this week"
          />
          <StatCard 
             title="Completed Deals" 
             value={stats.completedDeals} 
             icon={<CheckCircle className="w-6 h-6 text-green-400" />} 
             change="+8% this week"
          />
          <StatCard 
             title="Open Reports" 
             value={stats.reports} 
             icon={<AlertTriangle className="w-6 h-6 text-red-400" />} 
             isWarning
          />
       </div>

       {/* Charts Row */}
       <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* User Activity Graph */}
          <div className="glass-card p-6">
             <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
               <TrendingUp className="w-5 h-5 text-cyan-400" />
               Weekly Activity
             </h3>
             <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                   <LineChart data={stats.activityData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                      <XAxis dataKey="name" stroke="#888" tick={{fill: '#888'}} />
                      <YAxis stroke="#888" tick={{fill: '#888'}} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#18181B', border: '1px solid #333', borderRadius: '8px' }}
                        itemStyle={{ color: '#fff' }}
                     />
                      <Line type="monotone" dataKey="active" stroke="#06b6d4" strokeWidth={3} dot={{r: 4, fill: '#06b6d4'}} activeDot={{r: 6}} />
                   </LineChart>
                </ResponsiveContainer>
             </div>
          </div>
          
       </div>
    </div>
  );
}

function StatCard({ title, value, icon, change, isWarning }) {
  return (
    <div className={`glass-card p-6 relative overflow-hidden group ${isWarning ? 'border-red-500/20 bg-red-500/5' : ''}`}>
       <div className="flex justify-between items-start mb-4">
          <div>
             <p className="text-gray-400 text-sm font-medium uppercase tracking-wider">{title}</p>
             <h3 className="text-3xl font-bold text-white mt-1 group-hover:scale-105 transition origin-left">{value}</h3>
          </div>
          <div className={`p-3 rounded-xl bg-white/5 ${isWarning ? 'text-red-400' : 'text-gray-300'}`}>
             {icon}
          </div>
       </div>
       {change && (
         <p className="text-xs text-green-400 font-medium bg-green-500/10 inline-block px-2 py-1 rounded">
           {change}
         </p>
       )}
    </div>
  );
}
