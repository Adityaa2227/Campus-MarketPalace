import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, logout, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState('listings'); // 'listings', 'demands'
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ listings: 0, sales: 0, demands: 0 });
  const [editName, setEditName] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchItems();
    fetchStats();
    if(user) setEditName(user.displayName);
  }, [activeTab, user]);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const endpoint = activeTab === 'demands' ? '/demands/user' : '/listings/user';
      const res = await axios.get(endpoint);
      setItems(res.data);
    } catch(err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await axios.get('/auth/stats');
      setStats(res.data);
    } catch(err) {
      console.error(err);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if(!file) return;

    const formData = new FormData();
    formData.append('image', file);

    setUploading(true);
    try {
      const res = await axios.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      const imageUrl = res.data.url;
      
      const updateRes = await axios.put('/auth/profile', { profileImage: imageUrl });
      updateUser(updateRes.data); 
      toast.success('Profile image updated');
    } catch(err) {
      toast.error('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleUpdateProfile = async () => {
     try {
       const updateRes = await axios.put('/auth/profile', { displayName: editName });
       updateUser(updateRes.data);
       setIsEditing(false);
     } catch (err) {
       console.error(err);
     }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      
      {/* Profile Card */}
      <div className="glass-card p-8 flex flex-col md:flex-row items-center md:items-start gap-8 relative overflow-hidden">
        {/* Background Glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl -z-10 transform translate-x-1/2 -translate-y-1/2"></div>

        {/* Avatar Section */}
        <div className="group relative">
           <div className={`w-32 h-32 rounded-full p-1 bg-gradient-to-tr from-cyan-400 to-purple-500 shadow-[0_0_20px_rgba(0,209,255,0.3)]`}>
             <div className="w-full h-full rounded-full bg-[#18181B] overflow-hidden flex items-center justify-center relative">
               {user.profileImage ? (
                 <img src={user.profileImage} className="w-full h-full object-cover" />
               ) : (
                 <span className="text-4xl font-bold text-white">{user.displayName?.[0]}</span>
               )}
               {uploading && <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-xs text-white">Uploading...</div>}
             </div>
           </div>
           
           <label className="absolute bottom-0 right-0 w-8 h-8 bg-white text-black rounded-full flex items-center justify-center shadow-lg cursor-pointer hover:bg-cyan-400 hover:text-white transition-all transform hover:scale-110">
             <input type="file" className="hidden" onChange={handleImageUpload} />
             <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
               <path d="M2.695 14.763l-1.262 3.154a.5.5 0 00.65.65l3.155-1.262a4 4 0 001.343-.885L17.5 5.5a2.121 2.121 0 00-3-3L3.58 13.42a4 4 0 00-.885 1.343z" />
             </svg>
           </label>
        </div>

        {/* Info Section */}
        <div className="flex-1 text-center md:text-left space-y-2">
           <div className="flex flex-col md:flex-row items-center gap-3">
             {isEditing ? (
                <div className="flex items-center gap-2">
                   <input 
                     className="bg-white/10 border border-white/20 rounded px-2 py-1 text-white focus:ring-1 focus:ring-cyan-500"
                     value={editName}
                     onChange={(e) => setEditName(e.target.value)}
                   />
                   <button onClick={handleUpdateProfile} className="text-cyan-400 hover:text-cyan-300">
                      Save
                   </button>
                </div>
             ) : (
                <h1 className="text-3xl font-bold text-white flex items-center gap-2">
                   {user.displayName}
                   <button onClick={() => setIsEditing(true)} className="text-gray-500 hover:text-white transition">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                       <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" />
                     </svg>
                   </button>
                </h1>
             )}
             <span className="glass px-2 py-0.5 rounded text-xs font-mono text-cyan-400 border border-cyan-500/20 shadow-[0_0_10px_rgba(0,209,255,0.1)]">
                {user.campusId}
             </span>
             <span className="flex items-center gap-1 bg-green-500/10 text-green-400 px-2 py-0.5 rounded text-xs font-bold border border-green-500/20">
               <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3">
                 <path fillRule="evenodd" d="M16.403 12.652a3 3 0 000-5.304 3 3 0 00-3.75-3.651 3 3 0 00-4.988 0 3 3 0 00-3.75 3.651 3 3 0 000 5.304 3 3 0 003.75 3.651 3 3 0 004.988 0 3 3 0 003.75-3.651zM10 8a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
               </svg>
               Verified
             </span>
           </div>
           
           <p className="text-gray-400 text-sm max-w-sm mx-auto md:mx-0">
             Member since {new Date().getFullYear()}. Trusted seller on Campus Market.
           </p>

           <div className="flex gap-4 pt-4 justify-center md:justify-start">
              <button 
                onClick={logout}
                className="px-4 py-2 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500 hover:text-white transition border border-red-500/20 text-sm font-medium"
              >
                Sign Out
              </button>
              <button className="px-4 py-2 glass rounded-lg hover:bg-white/10 text-gray-300 transition text-sm font-medium">
                Share Profile
              </button>
           </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
         <div className="glass-card p-4 text-center">
            <h3 className="text-3xl font-bold text-white mb-1">{stats.listings}</h3>
            <p className="text-xs text-gray-400 uppercase tracking-widest">Active Listings</p>
         </div>
         <div className="glass-card p-4 text-center">
            <h3 className="text-3xl font-bold text-cyan-400 mb-1">{stats.sales}</h3>
            <p className="text-xs text-gray-400 uppercase tracking-widest">Sales Done</p>
         </div>
         <div className="glass-card p-4 text-center">
            <h3 className="text-3xl font-bold text-purple-400 mb-1">{stats.demands}</h3>
            <p className="text-xs text-gray-400 uppercase tracking-widest">Demands Posted</p>
         </div>
         <div className="glass-card p-4 text-center">
            <h3 className="text-3xl font-bold text-yellow-400 mb-1 flex items-center justify-center gap-1">
              4.8 <span className="text-xl">★</span>
            </h3>
            <p className="text-xs text-gray-400 uppercase tracking-widest">Rating</p>
         </div>
      </div>

      {/* My Items Tabs */}
      <div className="space-y-6">
         <div className="flex gap-6 border-b border-white/10 pb-2">
            <button 
              onClick={() => setActiveTab('listings')}
              className={`text-lg font-medium transition-all relative pb-2 ${activeTab === 'listings' ? 'text-white' : 'text-gray-500'}`}
            >
              My Listings
              {activeTab === 'listings' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-cyan-400 shadow-[0_0_10px_#00D1FF]"></span>}
            </button>
            <button 
              onClick={() => setActiveTab('demands')}
              className={`text-lg font-medium transition-all relative pb-2 ${activeTab === 'demands' ? 'text-white' : 'text-gray-500'}`}
            >
              My Demands
              {activeTab === 'demands' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-cyan-400 shadow-[0_0_10px_#00D1FF]"></span>}
            </button>
         </div>

         {loading ? (
            <div className="text-center py-10 text-gray-500">Loading items...</div>
         ) : items.length === 0 ? (
            <div className="text-center py-12 bg-white/5 rounded-2xl border border-dashed border-white/10">
               <p className="text-gray-400">You haven't posted any {activeTab} yet.</p>
            </div>
         ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
               {items.map(item => (
                 <div key={item._id} className="glass-card p-4 group flex flex-col">
                    {activeTab === 'listings' && (
                       <div className="h-40 bg-black/20 rounded-lg mb-4 overflow-hidden relative">
                         {item.images?.[0] && <img src={item.images[0]} className="w-full h-full object-cover group-hover:scale-105 transition duration-500"/>}
                         <div className="absolute top-2 right-2 bg-black/60 backdrop-blur text-white text-xs px-2 py-1 rounded">
                            {item.isRent ? 'For Rent' : 'For Sale'}
                         </div>
                       </div>
                    )}
                    <div className="flex justify-between items-start mb-2">
                       <h3 className="font-bold text-white max-w-[70%] truncate">{item.title}</h3>
                       <span className="text-cyan-400 font-bold">
                         ₹{item.price || item.budget}
                       </span>
                    </div>
                    {activeTab === 'listings' && (
                       <div className="text-xs text-gray-500 mb-4 flex items-center gap-4">
                          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500"></span> Active</span>
                          <span>{item.views} views</span>
                       </div>
                    )}
                    <div className="mt-auto flex gap-2">
                       <button className="flex-1 py-2 bg-white/5 hover:bg-white/10 rounded text-sm text-gray-300 transition border border-white/5">Edit</button>
                       <button className="flex-1 py-2 bg-red-500/10 hover:bg-red-500 hover:text-white rounded text-sm text-red-400 transition border border-red-500/10">Delete</button>
                    </div>
                 </div>
               ))}
            </div>
         )}
      </div>

    </div>
  );
}
