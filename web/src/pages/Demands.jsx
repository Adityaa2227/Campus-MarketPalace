import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

export default function Demands() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [demands, setDemands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [showCreateModal, setShowCreateModal] = useState(false);
  
  // New Demand Form State
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    budget: '',
    category: 'Electronics'
  });

  const categories = ["All", "Electronics", "Books", "Room Essentials", "Cycles", "Fashion", "Sports", "Others"];

  useEffect(() => {
    fetchDemands();
  }, []);

  const fetchDemands = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/demands');
      setDemands(res.data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load demands");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if(!formData.title || !formData.budget) return toast.error("Please fill required fields");

    try {
      await axios.post('/demands', formData);
      toast.success("Demand posted successfully!");
      setShowCreateModal(false);
      setFormData({ title: '', description: '', budget: '', category: 'Electronics' });
      fetchDemands();
    } catch (err) {
        toast.error("Failed to post demand");
    }
  };

  const handleChat = async (demand) => {
      if(user.id === demand.user._id) return toast.error("You can't chat with yourself");
      try {
          await axios.post('/chats', { peerId: demand.user._id });
          navigate('/chat');
      } catch(err) {
          toast.error("Failed to start chat");
      }
  };

  const handleIHaveThis = async (demand) => {
      if(user.id === demand.user._id) return toast.error("You can't respond to your own demand");
      
      try {
          // 1. Create chat
          const res = await axios.post('/chats', { peerId: demand.user._id });
          const chat = res.data;
          
          // 2. Send auto-message
          await axios.post(`/chats/${chat._id}/messages`, {
              text: `Hey, I saw your demand for "${demand.title}" and I have it available!`,
              type: 'text'
          });

          navigate('/chat');
      } catch(err) {
          toast.error("Failed to start chat");
      }
  };

  const handleDelete = async (demandId) => {
      if(!confirm("Are you sure you want to delete this demand?")) return;
      try {
          await axios.delete(`/demands/${demandId}`);
          toast.success("Demand deleted");
          setDemands(demands.filter(d => d._id !== demandId));
      } catch(err) {
          toast.error("Failed to delete demand");
      }
  };

  const filteredDemands = demands.filter(d => {
      const matchesSearch = d.title.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = category === 'All' || d.category === category;
      return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-6">
         <div>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-purple-400">
                Student Demands
            </h1>
            <p className="text-gray-400 mt-1">See what your campus needs right now.</p>
         </div>

         <div className="flex gap-3 w-full md:w-auto">
             <div className="relative flex-1 md:w-80">
                <input 
                  type="text" 
                  placeholder="Search demands..." 
                  className="w-full bg-[#18181B] border border-white/10 rounded-xl px-4 py-2 pl-10 focus:ring-1 focus:ring-cyan-500 transition-all text-white placeholder-gray-500"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
                <span className="absolute left-3 top-2.5 text-gray-500">🔍</span>
             </div>
             <button 
               onClick={() => setShowCreateModal(true)}
               className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-5 py-2 rounded-xl font-bold hover:shadow-[0_0_15px_rgba(6,182,212,0.5)] transition-all whitespace-nowrap flex items-center gap-2"
             >
                <span>＋ Post</span>
             </button>
         </div>
      </div>

      {/* Category Pills */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-all whitespace-nowrap ${
                    category === cat 
                    ? 'bg-cyan-500/10 border-cyan-500 text-cyan-400' 
                    : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
                }`}
              >
                  {cat}
              </button>
          ))}
      </div>

      {/* Grid */}
      {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1,2,3,4,5,6].map(i => (
                  <div key={i} className="h-48 bg-white/5 animate-pulse rounded-2xl"></div>
              ))}
          </div>
      ) : filteredDemands.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
             {filteredDemands.map(demand => (
                 <div key={demand._id} className="glass-card p-6 flex flex-col group hover:border-cyan-500/30 transition-all duration-300 relative overflow-hidden">
                     <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                        <span className="text-6xl">📢</span>
                     </div>

                     <div className="flex justify-between items-start mb-4 relative z-10">
                        <div className="flex items-center gap-3">
                           {demand.user?.profileImage ? (
                               <img src={demand.user.profileImage} className="w-10 h-10 rounded-full border border-white/10" />
                           ) : (
                               <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center font-bold text-white">
                                   {demand.user?.displayName?.[0]}
                               </div>
                           )}
                           <div className="flex flex-col">
                               <h3 className="font-bold text-white leading-tight">{demand.title}</h3>
                               <p className="text-xs text-gray-400 flex items-center gap-1">
                                   {demand.user?.displayName} • {formatDistanceToNow(new Date(demand.createdAt))} ago
                               </p>
                           </div>
                        </div>

                        {/* Delete Button for Owner */}
                        {user.id === demand.user?._id && (
                            <button 
                              onClick={() => handleDelete(demand._id)}
                              className="text-red-400 hover:text-red-300 p-2 hover:bg-red-500/10 rounded-lg transition"
                              title="Delete Demand"
                            >
                               <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                 <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                               </svg>
                            </button>
                        )}
                     </div>

                     <div className="mb-4 relative z-10">
                         <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-white/5 text-gray-400 mb-2 border border-white/10">
                             {demand.category}
                         </span>
                         <p className="text-gray-300 text-sm line-clamp-3">{demand.description}</p>
                     </div>

                     <div className="mt-auto flex items-center justify-between border-t border-white/5 pt-4 relative z-10">
                        <div className="text-cyan-400 font-bold">
                            Budget: <span className="text-lg">₹{demand.budget}</span>
                        </div>
                        {user.id !== demand.user?._id && (
                            <div className="flex gap-2">
                                <button 
                                  onClick={() => handleChat(demand)}
                                  className="p-2 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white rounded-lg border border-white/10 transition-all"
                                  title="Chat with user"
                                >
                                    💬
                                </button>
                                <button 
                                  onClick={() => handleIHaveThis(demand)}
                                  className="px-4 py-2 bg-white/5 hover:bg-cyan-500 text-white text-sm font-medium rounded-lg border border-white/10 hover:border-cyan-500/50 transition-all flex items-center gap-2"
                                >
                                    <span>I Have This</span>
                                    <span>→</span>
                                </button>
                            </div>
                        )}
                     </div>
                 </div>
             ))}
          </div>
      ) : (
          <div className="text-center py-20 bg-white/5 rounded-2xl border border-dashed border-white/10">
              <div className="text-4xl mb-4">👻</div>
              <h3 className="text-xl font-bold text-white">No demands found</h3>
              <p className="text-gray-400">Be the first to ask for something!</p>
          </div>
      )}

      {/* Create Modal */}
      {showCreateModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
              <div className="bg-[#18181B] border border-white/10 w-full max-w-md rounded-2xl p-6 shadow-2xl scale-100 animate-in zoom-in-95 duration-200">
                  <div className="flex justify-between items-center mb-6">
                      <h2 className="text-xl font-bold text-white">Post a Demand</h2>
                      <button onClick={() => setShowCreateModal(false)} className="text-gray-400 hover:text-white">✕</button>
                  </div>
                  
                  <form onSubmit={handleCreate} className="space-y-4">
                      <div>
                          <label className="text-sm text-gray-400 block mb-1">Items Needed</label>
                          <input 
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-cyan-500 transition-colors"
                            placeholder="e.g. Scientific Calculator"
                            value={formData.title}
                            onChange={e => setFormData({...formData, title: e.target.value})}
                          />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="text-sm text-gray-400 block mb-1">Budget (₹)</label>
                            <input 
                                type="number"
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-cyan-500 transition-colors"
                                placeholder="500"
                                value={formData.budget}
                                onChange={e => setFormData({...formData, budget: e.target.value})}
                            />
                          </div>
                          <div>
                            <label className="text-sm text-gray-400 block mb-1">Category</label>
                            <select 
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-cyan-500 transition-colors appearance-none"
                                value={formData.category}
                                onChange={e => setFormData({...formData, category: e.target.value})}
                            >
                                {categories.filter(c => c !== 'All').map(c => <option key={c} value={c} className="bg-gray-800">{c}</option>)}
                            </select>
                          </div>
                      </div>

                      <div>
                          <label className="text-sm text-gray-400 block mb-1">Description</label>
                          <textarea 
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-cyan-500 transition-colors h-24 resize-none"
                            placeholder="Details about what you are looking for..."
                            value={formData.description}
                            onChange={e => setFormData({...formData, description: e.target.value})}
                          />
                      </div>

                      <button type="submit" className="w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold rounded-xl hover:shadow-lg hover:brightness-110 transition-all">
                          Post Demand
                      </button>
                  </form>
              </div>
          </div>
      )}

    </div>
  );
}
