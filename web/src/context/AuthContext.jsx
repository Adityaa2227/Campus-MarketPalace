import { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';
import jwt_decode from 'jwt-decode';
import io from 'socket.io-client';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Configure Axios default
  axios.defaults.baseURL = 'http://localhost:5000/api';

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const decoded = jwt_decode(token);
        // Check expiry
        if (decoded.exp * 1000 < Date.now()) {
          logout();
        } else {
          setUser(decoded.user);
          axios.defaults.headers.common['x-auth-token'] = token;
        }
      } catch (e) {
        logout();
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const res = await axios.post('/auth/login', { email, password });
      const { token, user } = res.data;
      localStorage.setItem('token', token);
      axios.defaults.headers.common['x-auth-token'] = token;
      setUser(user);
      return { success: true };
    } catch (err) {
      return { success: false, msg: err.response?.data?.msg || 'Login failed' };
    }
  };

  const register = async (email, password, displayName) => {
    try {
      const res = await axios.post('/auth/register', { email, password, displayName });
      const { token, user } = res.data;
      localStorage.setItem('token', token);
      axios.defaults.headers.common['x-auth-token'] = token;
      setUser(user);
      return { success: true };
    } catch (err) {
      return { success: false, msg: err.response?.data?.msg || 'Register failed' };
    }
  };

  const googleLogin = async (credential) => {
    try {
      const res = await axios.post('/auth/google', { token: credential });
      const { token, user } = res.data;
      localStorage.setItem('token', token);
      axios.defaults.headers.common['x-auth-token'] = token;
      setUser(user);
      return { success: true };
    } catch (err) {
      return { success: false, msg: err.response?.data?.msg || 'Google Login failed' };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['x-auth-token'];
    setUser(null);
    setNotifications([]);
    setUnreadCount(0);
    if(socket) socket.disconnect();
  };

  // Notification Logic
  useEffect(() => {
      if(user) {
          // 1. Connect Socket
          const newSocket = io('http://localhost:5000');
          setSocket(newSocket);

          newSocket.on('connect', () => {
              // Join campus room if exists? Not implemented in backend yet fully, but global works
              if(user.campusId) newSocket.emit('join_room', user.campusId);
          });

          newSocket.on('new_notification', (notification) => {
              // Filter logic if backend broadcasts all (as per my implementation plan)
              // Filter logic if backend broadcasts all
              const scope = notification.campusScope || [];
              if(scope.includes('all') || scope.includes(user.campusId)) {
                  toast.custom((t) => (
                    <div className={`${t.visible ? 'animate-enter' : 'animate-leave'} max-w-md w-full bg-[#18181B] shadow-lg rounded-lg pointer-events-auto flex ring-1 ring-black ring-opacity-5 border ${notification.priority === 'high' ? 'border-red-500 shadow-[0_0_10px_rgba(239,68,68,0.3)]' : 'border-cyan-500/50'}`}>
                      <div className="flex-1 w-0 p-4">
                        <div className="flex items-start">
                          <div className="flex-shrink-0 pt-0.5">
                             <span className="text-2xl">{notification.priority === 'high' ? '🚨' : '📢'}</span>
                          </div>
                          <div className="ml-3 flex-1">
                            <p className={`text-sm font-bold ${notification.priority === 'high' ? 'text-red-400' : 'text-white'}`}>
                              {notification.title}
                            </p>
                            <p className="mt-1 text-sm text-gray-400">
                              {notification.message}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                 ), { duration: 5000 });

                 setNotifications(prev => [notification, ...prev]);
                 setUnreadCount(prev => prev + 1);
              }
          });

          // 2. Fetch Initial Notifications
          fetchNotifications();
          
          // 3. Register Active & Heartbeat
          // Handle both id (JWT) and _id (DB) just in case
          const userId = user.id || user._id;
          newSocket.emit('register_active', { userId, campusId: user.campusId });
          
          const heartbeatInterval = setInterval(() => {
              newSocket.emit('heartbeat', { userId, campusId: user.campusId });
          }, 30000); // 30s heartbeat

          return () => {
              clearInterval(heartbeatInterval);
              newSocket.close();
          };
      }
  }, [user]);

  const fetchNotifications = async () => {
      try {
          const res = await axios.get('/notifications/me');
          const notifs = res.data.map(n => ({
              ...n,
              isRead: n.readBy.includes(user?._id)
          }));
          setNotifications(notifs);
          setUnreadCount(notifs.filter(n => !n.isRead).length);
      } catch(err) {
          console.error("Failed to fetch notifications");
      }
  };

  const markAsRead = async (id) => {
      try {
          await axios.patch(`/notifications/${id}/read`);
          setNotifications(prev => prev.map(n => 
              n._id === id ? { ...n, isRead: true } : n
          ));
          setUnreadCount(prev => Math.max(0, prev - 1));
      } catch(err) {
          console.error("Failed to mark read");
      }
  };

  const markAllAsRead = async () => {
      try {
          await axios.patch('/notifications/read-all');
          setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
          setUnreadCount(0);
          toast.success("All marked as read");
      } catch(err) {
          console.error("Failed to mark all read");
      }
  };

  return (
    <AuthContext.Provider value={{ user, login, register, googleLogin, logout, loading, updateUser: setUser, notifications, unreadCount, markAsRead, markAllAsRead }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
