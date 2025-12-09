import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, AlertTriangle, ShieldCheck, ShoppingBag, Trash2, Bell, Activity } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function AdminLayout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();

  const menuItems = [
    { label: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/admin' },
    { label: 'Users', icon: <Users size={20} />, path: '/admin/users' },
    { label: 'Listings', icon: <ShoppingBag size={20} />, path: '/admin/listings' },
    { label: 'Demands', icon: <AlertTriangle size={20} />, path: '/admin/demands' },
    { label: 'Notifications', icon: <Bell size={20} />, path: '/admin/notifications' },
    { label: 'Reports', icon: <AlertTriangle size={20} />, path: '/admin/reports' },
    { label: 'Campuses', icon: <ShieldCheck size={20} />, path: '/admin/campus' }, 
    { label: 'Offers', icon: <AlertTriangle size={20} />, path: '/admin/offers' },
    { label: 'Active Users', icon: <Activity size={20} />, path: '/admin/active-users' },
    { label: 'Trash', icon: <Trash2 size={20} />, path: '/admin/trash' }, // Temp icon
  ];

  return (
    <div className="min-h-screen bg-[#0E0E10] flex text-white font-sans">
       {/* Sidebar */}
       <aside className="w-64 bg-[#18181B] border-r border-white/10 flex flex-col fixed h-full z-50">
          <div className="p-6 border-b border-white/10">
             <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-purple-600">
               CM Admin
             </h1>
             <p className="text-xs text-gray-500 mt-1 uppercase tracking-widest">Control Panel</p>
          </div>
          
          <nav className="flex-1 p-4 space-y-2">
             {menuItems.map(item => {
                const isActive = location.pathname === item.path;
                return (
                  <Link 
                    key={item.path} 
                    to={item.path}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                       isActive 
                       ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-[0_0_15px_rgba(0,209,255,0.1)]' 
                       : 'text-gray-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    {item.icon}
                    <span className="font-medium">{item.label}</span>
                  </Link>
                );
             })}
          </nav>

          <div className="p-4 border-t border-white/10">
             <div className="flex items-center gap-3 px-2 mb-4">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-500 to-cyan-500 p-[2px]">
                   <img src={user.profileImage || `https://ui-avatars.com/api/?name=${user.displayName}`} className="w-full h-full rounded-full bg-black object-cover" />
                </div>
                <div>
                   <p className="text-sm font-bold text-white">{user.displayName}</p>
                   <p className="text-[10px] text-cyan-400 uppercase font-bold border border-cyan-500/30 px-1 rounded inline-block bg-cyan-500/10">{user.role}</p>
                </div>
             </div>
             <button onClick={logout} className="w-full py-2 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500 hover:text-white transition text-sm font-bold border border-red-500/20">
               Logout
             </button>
          </div>
       </aside>

       {/* Main Content */}
       <main className="flex-1 ml-64 p-8">
          <div className="max-w-7xl mx-auto">
             {children}
          </div>
       </main>
    </div>
  );
}
