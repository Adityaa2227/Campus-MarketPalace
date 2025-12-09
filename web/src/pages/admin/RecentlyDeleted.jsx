import { useState, useEffect } from 'react';
import axios from 'axios';
import { Trash2, RotateCcw, AlertOctagon, User, ShoppingBag, Tag } from 'lucide-react';
import { format } from 'date-fns';

export default function RecentlyDeleted() {
  const [data, setData] = useState({ users: [], listings: [], offers: [] });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('users');

  useEffect(() => {
    fetchTrash();
  }, []);

  const fetchTrash = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/admin/trash');
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async (type, id) => {
      if(!confirm('Restore this item?')) return;
      try {
          await axios.post('/admin/restore', { type, id });
          // Optimistic update
          setData(prev => ({
              ...prev,
              [type + 's']: prev[type + 's'].filter(item => item._id !== id)
          }));
      } catch(e) {
          toast.error('Failed to restore');
      }
  };

  const tabs = [
      { id: 'users', label: 'Users', icon: <User size={18} /> },
      { id: 'listings', label: 'Listings', icon: <ShoppingBag size={18} /> },
      { id: 'offers', label: 'Offers', icon: <Tag size={18} /> },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white flex items-center gap-2">
         <Trash2 className="text-red-500" /> Recently Deleted
      </h1>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-white/10 pb-1">
          {tabs.map(tab => (
              <button 
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`pb-3 px-4 flex items-center gap-2 text-sm font-bold transition-all relative ${
                    activeTab === tab.id ? 'text-red-400' : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                  {tab.icon} {tab.label} ({data[tab.id]?.length || 0})
                  {activeTab === tab.id && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-red-400 shadow-[0_0_8px_rgba(248,113,113,0.5)]"></span>}
              </button>
          ))}
      </div>

      {loading ? <div className="text-white p-10 text-center">Loading Trash...</div> : (
          <div className="glass-card overflow-hidden">
              <table className="w-full text-left border-collapse">
                  <thead className="bg-white/5 text-gray-400 text-xs uppercase">
                      <tr>
                          <th className="p-4">Item</th>
                          <th className="p-4">Deleted At</th>
                          <th className="p-4 text-right">Action</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-sm text-gray-300">
                      {data[activeTab]?.length === 0 ? (
                          <tr><td colSpan="3" className="p-8 text-center text-gray-500">No deleted items found</td></tr>
                      ) : (
                          data[activeTab].map(item => (
                              <tr key={item._id} className="hover:bg-white/5 transition">
                                  <td className="p-4">
                                      <div className="font-bold text-white">
                                          {item.displayName || item.title || item.brand + ' - ' + item.code}
                                      </div>
                                      <div className="text-xs text-gray-500">
                                          {item.email || item.category || 'Offer'}
                                      </div>
                                  </td>
                                  <td className="p-4 font-mono text-xs text-red-400">
                                      {item.deletedAt ? format(new Date(item.deletedAt), 'MMM dd, HH:mm') : 'Unknown'}
                                  </td>
                                  <td className="p-4 text-right">
                                      <button 
                                        onClick={() => handleRestore(activeTab.slice(0, -1), item._id)} // 'users' -> 'user'
                                        className="px-3 py-1 bg-green-500/10 text-green-400 rounded hover:bg-green-500 hover:text-white transition text-xs font-bold border border-green-500/20 flex items-center gap-1 ml-auto"
                                      >
                                          <RotateCcw size={14} /> Restore
                                      </button>
                                  </td>
                              </tr>
                          ))
                      )}
                  </tbody>
              </table>
          </div>
      )}
    </div>
  );
}
