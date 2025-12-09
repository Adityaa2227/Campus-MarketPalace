import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';
import NotificationDrawer from './NotificationDrawer';
import { Bell } from 'lucide-react';

export default function Layout() {
  const { user, notifications, unreadCount, markAsRead, markAllAsRead } = useAuth();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navItems = [
    { name: 'Home', path: '/home', icon: '🏠' },
    { name: 'Offers', path: '/offers', icon: '🔥' },
    { name: 'Demands', path: '/demands', icon: '📢' },
    { name: 'Chat', path: '/chat', icon: '💬' },
    { name: 'Profile', path: '/profile', icon: '👤' },
  ];

  return (
    <div className="min-h-screen text-white relative">
      {/* Animated Background */}
      <div className="bg-gradient-animate"></div>
      <div className="blob bg-purple-900/30 w-96 h-96 rounded-full top-0 left-0"></div>
      <div className="blob bg-cyan-900/20 w-80 h-80 rounded-full bottom-0 right-0 animation-delay-2000"></div>

      {/* Desktop Navigation */}
      <nav className="fixed top-0 w-full z-50 glass border-b-0 border-white/5 px-6 py-3 hidden md:flex items-center justify-between">
         <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-tr from-cyan-400 to-purple-600 rounded-lg flex items-center justify-center font-bold text-white">C</div>
            <span className="font-bold text-xl tracking-tight">Campus<span className="text-cyan-400">Market</span></span>
         </div>

         <div className="flex items-center gap-6">
            {navItems.map(item => (
              <Link 
                key={item.name} 
                to={item.path}
                className={`text-sm font-medium transition-colors hover:text-cyan-400 ${location.pathname === item.path ? 'text-cyan-400' : 'text-gray-400'}`}
              >
                {item.name}
              </Link>
            ))}
         </div>

         <div className="flex items-center gap-4">
             {/* Notification Bell */}
             <button 
               onClick={() => setDrawerOpen(true)}
               className="relative p-2 hover:bg-white/10 rounded-full transition-colors"
             >
                <div className="text-xl">🔔</div>
                {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 rounded-full text-[10px] font-bold flex items-center justify-center border border-[#0E0E10] animate-bounce">
                        {unreadCount}
                    </span>
                )}
             </button>

             {user && (
               <div className="flex items-center gap-3 bg-white/5 px-3 py-1.5 rounded-full border border-white/10">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-r from-purple-500 to-cyan-500 flex items-center justify-center text-[10px] font-bold">
                    {user.displayName?.[0]}
                  </div>
                  <span className="text-xs font-medium text-gray-300">{user.campusId}</span>
               </div>
             )}
         </div>
      </nav>

      {/* Mobile Top Bar */}
      <nav className="fixed top-0 w-full z-50 glass md:hidden px-4 py-3 flex justify-between items-center bg-[#0E0E10]/80">
         <span className="font-bold text-lg">Campus<span className="text-cyan-400">Market</span></span>
         <Link to="/profile" className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center border border-white/20">
           {user?.displayName?.[0]}
         </Link>
      </nav>

      {/* Main Content Area */}
      <main className="pt-20 pb-24 md:pb-8 px-4 max-w-7xl mx-auto min-h-screen">
         <Outlet />
      </main>

      {/* Mobile Bottom Navigation (Floating Glass Pill) */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 md:hidden w-[90%] max-w-sm">
         <div className="glass rounded-full px-6 py-3 flex justify-between items-center shadow-2xl bg-[#18181B]/90 backdrop-blur-xl border border-white/10">
            {navItems.map(item => (
              <Link 
                key={item.name}
                to={item.path}
                className={`flex flex-col items-center gap-1 transition-all duration-300 ${location.pathname === item.path ? 'text-cyan-400 -translate-y-1' : 'text-gray-500'}`}
              >
                 <span className="text-xl filter drop-shadow-md">{item.icon}</span>
                 {location.pathname === item.path && <div className="w-1 h-1 bg-cyan-400 rounded-full shadow-[0_0_8px_#00D1FF]"></div>}
              </Link>
            ))}
            
            {/* Mobile Notification Trigger */}
            <button 
                onClick={() => setDrawerOpen(true)}
                className="flex flex-col items-center gap-1 text-gray-500 relative"
            >
                 <span className="text-xl">🔔</span>
                 {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border border-[#18181B]"></span>
                 )}
            </button>
         </div>
      </div>

      <NotificationDrawer 
         isOpen={drawerOpen} 
         onClose={() => setDrawerOpen(false)}
         notifications={notifications}
         markAsRead={markAsRead}
         markAllAsRead={markAllAsRead}
      />
    </div>
  );
}
