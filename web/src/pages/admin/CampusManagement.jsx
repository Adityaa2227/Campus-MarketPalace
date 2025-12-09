import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, CheckCircle, AlertTriangle, X, Settings } from 'lucide-react';

export default function CampusManagement() {
  const [campuses, setCampuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCampus, setEditingCampus] = useState(null);
  
  const [formData, setFormData] = useState({ name: '', domain: '', isActive: true });

  useEffect(() => {
    fetchCampuses();
  }, []);

  const fetchCampuses = async () => {
      try {
          const res = await axios.get('/admin/campus');
          setCampuses(res.data);
      } catch(e) { console.error(e); }
      finally { setLoading(false); }
  };

  const handleEditClick = (campus) => {
      setEditingCampus(campus);
      setFormData({ 
          name: campus.name, 
          domain: campus.domain, 
          isActive: campus.isActive 
      });
      setShowModal(true);
  };

  const handleAddNew = () => {
      setEditingCampus(null);
      setFormData({ name: '', domain: '', isActive: true });
      setShowModal(true);
  };

  const handleSubmit = async (e) => {
      e.preventDefault();
      try {
          if (editingCampus) {
              await axios.patch(`/admin/campus/${editingCampus._id}`, formData);
          } else {
              await axios.post('/admin/campus', formData);
          }
          setShowModal(false);
          setEditingCampus(null);
          setFormData({ name: '', domain: '', isActive: true });
          fetchCampuses();
      } catch(e) {
          toast.error(e.response?.data?.msg || 'Error saving campus');
      }
  };

  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-white">Campus Management</h1>
          <button 
             onClick={handleAddNew}
             className="px-4 py-2 bg-cyan-600 rounded-lg text-white font-bold flex items-center gap-2 hover:bg-cyan-500 transition"
          >
             <Plus className="w-4 h-4"/> Add Campus
          </button>
       </div>

       {loading ? <div className="text-white">Loading...</div> : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {campuses.map(campus => (
             <div key={campus._id} className="glass-card p-6 relative overflow-hidden group">
                 <div className={`absolute top-0 right-0 p-2 text-xs font-bold ${campus.isActive ? 'text-green-500' : 'text-yellow-500'}`}>
                    {campus.isActive ? 'Active' : 'Inactive'}
                 </div>
                 <h3 className="text-xl font-bold text-white mb-1">{campus.name}</h3>
                 <p className="text-gray-500 text-sm font-mono mb-6">@{campus.domain}</p>

                 <div className="flex justify-between items-end">
                    <div>
                        <p className="text-2xl font-bold text-cyan-400">{campus.totalUsers || 0}</p>
                        <p className="text-[10px] text-gray-500 uppercase tracking-wider">Total Users</p>
                        
                        {campus.activeCount > 0 && (
                            <p className="text-xs text-green-400 font-bold mt-1 animate-pulse">
                                {campus.activeCount} Online Now
                            </p>
                        )}
                    </div>
                    <button 
                        onClick={() => handleEditClick(campus)}
                        className="text-sm bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded text-white transition flex items-center gap-2"
                    >
                        <Settings className="w-3 h-3" /> Configure
                    </button>
                 </div>
             </div>
          ))}
       </div>
       )}

       {/* Add/Edit Modal */}
       {showModal && (
           <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
               <div className="glass-card w-full max-w-md p-6 relative">
                   <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white"><X/></button>
                   <h2 className="text-xl font-bold text-white mb-6">
                       {editingCampus ? 'Configure Campus' : 'Add New Campus'}
                   </h2>
                   
                   <form onSubmit={handleSubmit} className="space-y-4">
                       <div>
                           <label className="text-sm text-gray-400">Campus Name</label>
                           <input required className="w-full bg-black/50 border border-white/10 rounded p-2 text-white" 
                             placeholder="e.g. Harvard University"
                             value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                           />
                       </div>
                       <div>
                           <label className="text-sm text-gray-400">Email Domain</label>
                           <input required className="w-full bg-black/50 border border-white/10 rounded p-2 text-white font-mono" 
                             placeholder="e.g. harvard.edu"
                             value={formData.domain} onChange={e => setFormData({...formData, domain: e.target.value})}
                           />
                           <p className="text-xs text-gray-500 mt-1">Users must typically have this email domain to join.</p>
                       </div>

                       {editingCampus && (
                           <div className="flex items-center gap-3 bg-white/5 p-3 rounded">
                               <input 
                                   type="checkbox" 
                                   id="isActive"
                                   checked={formData.isActive} 
                                   onChange={e => setFormData({...formData, isActive: e.target.checked})}
                                   className="w-5 h-5 accent-cyan-500"
                               />
                               <label htmlFor="isActive" className="text-white text-sm font-medium cursor-pointer">
                                   Campus Active Status
                               </label>
                           </div>
                       )}
                       
                       <button type="submit" className="w-full py-3 bg-cyan-600 rounded-lg text-white font-bold hover:bg-cyan-500 transition">
                           {editingCampus ? 'Save Changes' : 'Add Campus'}
                       </button>
                   </form>
               </div>
           </div>
       )}
    </div>
  );
}
