import { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Shield, ShieldOff, RefreshCcw, Edit2, ShoppingBag, X, Upload, Trash2, UserPlus } from 'lucide-react';
import { format } from 'date-fns';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function UserManagement() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Modal States
  const [editingUser, setEditingUser] = useState(null);
  const [listingUser, setListingUser] = useState(null);
  const [showAddUser, setShowAddUser] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Forms
  const [editForm, setEditForm] = useState({ displayName: '', email: '', profileImage: '' });
  const [listingForm, setListingForm] = useState({ 
      title: '', description: '', price: '', category: 'Others', isRent: false, rentPeriod: 'Day', images: [] 
  });
  const [addUserForm, setAddUserForm] = useState({ 
      displayName: '', email: '', password: '', role: 'admin', campusId: 'Global' 
  });
  
  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
        fetchUsers();
    }, 500);
    return () => clearTimeout(timer);
  }, [search, roleFilter, page]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
       const res = await axios.get(`/admin/users`, {
           params: { search, role: roleFilter, page }
       });
       setUsers(res.data.users);
       setTotalPages(res.data.totalPages);
    } catch(err) {
       console.error(err);
    } finally {
       setLoading(false);
    }
  };

  const handleBan = async (userId) => {
     if(!confirm('Are you sure you want to change ban status?')) return;
     try {
        const res = await axios.patch(`/admin/users/${userId}/ban`);
        setUsers(users.map(u => u._id === userId ? { ...u, isBanned: res.data.isBanned } : u));
     } catch(err) {
        toast.error(err.response?.data?.msg || 'Failed');
     }
  };

  const handleRoleChange = async (userId, newRole) => {
     if(!confirm(`Promote/Demote user to ${newRole}?`)) return;
     try {
        const res = await axios.patch(`/admin/users/${userId}/role`, { role: newRole });
        setUsers(users.map(u => u._id === userId ? { ...u, role: res.data.role } : u));
     } catch(err) {
         toast.error('Failed to change role');
     }
  };

  const handleResetProfile = async (userId) => {
     if(!confirm('Reset Name & Avatar? This cannot be undone.')) return;
     try {
         await axios.patch(`/admin/users/${userId}/reset`);
         fetchUsers(); 
     } catch(e) { toast.error('Failed'); }
  };

  // Handler Definitions
  const openListingModal = (user) => {
      setListingUser(user);
      setListingForm({ title: '', description: '', price: '', category: 'Others', isRent: false, rentPeriod: 'Day', images: [] });
  };

  const openEditModal = (user) => {
      setEditingUser(user);
      setEditForm({ 
          displayName: user.displayName, 
          email: user.email, 
          profileImage: user.profileImage || '' 
      });
  };

  const handleDeleteUser = async (userId) => {
      if(!confirm('Are you sure you want to permanently delete this user? ALL their data will be removed.')) return;
      try {
          await axios.delete(`/admin/users/${userId}`);
          setUsers(users.filter(u => u._id !== userId));
          toast.success('User deleted');
      } catch(err) {
          toast.error(err.response?.data?.msg || 'Failed to delete user');
      }
  };

  const handleAddUserSubmit = (e) => {
      e.preventDefault();
      // Implement specific logic or show toast 'Not implemented' if purely UI for now
      // Assuming a register endpoint exists or creating one
      toast.error('Add Admin feature not fully connected to backend yet.');
  };

  const handleEditSubmit = async (e) => {
      e.preventDefault();
      if(!editingUser) return;
      try {
          const res = await axios.patch(`/admin/users/${editingUser._id}`, editForm);
          setUsers(users.map(u => u._id === editingUser._id ? res.data : u));
          setEditingUser(null);
          toast.success('User updated');
      } catch(err) {
          toast.error('Failed to update user');
      }
  };

  const handleAvatarUpload = async (e) => {
      const file = e.target.files[0];
      if(!file) return;
      
      const formData = new FormData();
      formData.append('image', file);
      setUploading(true);
      try {
          const res = await axios.post('/upload', formData);
          setEditForm(prev => ({ ...prev, profileImage: res.data.url }));
      } catch(err) {
          toast.error('Upload failed');
      } finally {
          setUploading(false);
      }
  };

  const handleListingImageUpload = async (e) => {
      const file = e.target.files[0];
      if(!file) return;
      
      const formData = new FormData();
      formData.append('image', file);
      setUploading(true);
      try {
          const res = await axios.post('/upload', formData);
          setListingForm(prev => ({ ...prev, images: [...prev.images, res.data.url] }));
      } catch(err) {
          toast.error('Upload failed');
      } finally {
          setUploading(false);
      }
  };

  const handleListingSubmit = async (e) => {
      e.preventDefault();
      if(!listingUser) return;
      try {
          await axios.post(`/admin/users/${listingUser._id}/listings`, listingForm);
          toast.success('Listing created successfully');
          setListingUser(null);
      } catch(err) {
          toast.error('Failed to create listing');
      }
  };

  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-white">User Administration</h1>
          <button 
             onClick={() => setShowAddUser(true)}
             className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-lg text-white font-bold text-sm shadow-lg hover:shadow-cyan-500/20 flex items-center gap-2"
          >
             <UserPlus className="w-4 h-4" /> Add Admin
          </button>
       </div>

       {/* Filters */}
       <div className="glass-card p-4 flex gap-4">
          <div className="flex-1 relative">
             <Search className="absolute left-3 top-3 text-gray-500 w-4 h-4" />
             <input 
               className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-white focus:outline-none focus:border-cyan-500/50"
               placeholder="Search users..."
               value={search}
               onChange={e => setSearch(e.target.value)}
             />
          </div>
          <select 
             className="bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none"
             value={roleFilter}
             onChange={e => setRoleFilter(e.target.value)}
          >
             <option value="all">All Roles</option>
             <option value="user">Students</option>
             <option value="moderator">Moderators</option>
             <option value="admin">Admins</option>
          </select>
       </div>

       {/* Table */}
       <div className="glass-card overflow-hidden">
          <table className="w-full text-left border-collapse">
             <thead>
                <tr className="border-b border-white/10 text-gray-400 text-xs uppercase tracking-wider">
                   <th className="p-4">User</th>
                   <th className="p-4">Campus</th>
                   <th className="p-4">Role</th>
                   <th className="p-4">Status</th>
                   <th className="p-4">Joined</th>
                   <th className="p-4 text-right">Actions</th>
                </tr>
             </thead>
             <tbody className="divide-y divide-white/5 text-sm text-gray-300">
                {loading ? (
                   <tr><td colSpan="6" className="p-8 text-center">Loading...</td></tr>
                ) : users.length === 0 ? (
                   <tr><td colSpan="6" className="p-8 text-center">No users found</td></tr>
                ) : (
                   users.map(user => (
                      <tr key={user._id} className="hover:bg-white/5 transition">
                         <td className="p-4">
                            <div className="flex items-center gap-3">
                               <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-500 to-purple-500 p-[1px]">
                                  <img src={user.profileImage || `https://ui-avatars.com/api/?name=${user.displayName}`} className="w-full h-full rounded-full object-cover bg-black" />
                               </div>
                               <div>
                                  <p className="text-white font-bold">{user.displayName}</p>
                                  <p className="text-xs text-gray-500">{user.email}</p>
                               </div>
                            </div>
                         </td>
                         <td className="p-4">{user.campusId}</td>
                         <td className="p-4">
                            <select 
                                 className={`bg-transparent border-none text-xs font-bold uppercase cursor-pointer ${
                                    user.role === 'admin' ? 'text-purple-400' :
                                    user.role === 'moderator' ? 'text-blue-400' : 'text-gray-400'
                                 }`}
                                 value={user.role}
                                 onChange={(e) => handleRoleChange(user._id, e.target.value)}
                               >
                                  <option value="user" className="bg-black text-gray-400">USER</option>
                                  <option value="moderator" className="bg-black text-blue-400">MODERATOR</option>
                                  <option value="admin" className="bg-black text-purple-400">ADMIN</option>
                             </select>
                         </td>
                         <td className="p-4">
                            {user.isBanned ? (
                               <span className="text-red-400 font-bold flex items-center gap-1"><ShieldOff className="w-3 h-3"/> Banned</span>
                            ) : (
                               <span className="text-green-400 font-bold flex items-center gap-1"><Shield className="w-3 h-3"/> Active</span>
                            )}
                         </td>
                         <td className="p-4 font-mono text-xs">{format(new Date(user.createdAt), 'MMM d, yyyy')}</td>
                         <td className="p-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                               <button 
                                 title="Post Listing"
                                 onClick={() => openListingModal(user)} 
                                 className="p-2 hover:bg-white/10 rounded text-cyan-400 transition"
                               >
                                  <ShoppingBag className="w-4 h-4" />
                               </button>
                               <button 
                                 title="Edit Details"
                                 onClick={() => openEditModal(user)} 
                                 className="p-2 hover:bg-white/10 rounded text-blue-400 transition"
                               >
                                  <Edit2 className="w-4 h-4" />
                               </button>
                               <button 
                                 title="Reset Profile"
                                 onClick={() => handleResetProfile(user._id)} 
                                 className="p-2 hover:bg-white/10 rounded text-yellow-400 transition"
                               >
                                  <RefreshCcw className="w-4 h-4" />
                               </button>
                               <button 
                                 title={user.isBanned ? "Unban" : "Ban"}
                                 onClick={() => handleBan(user._id)} 
                                 className={`p-2 hover:bg-white/10 rounded transition ${user.isBanned ? 'text-green-400' : 'text-red-400'}`}
                               >
                                  {user.isBanned ? <Shield className="w-4 h-4" /> : <ShieldOff className="w-4 h-4" />}
                               </button>
                               
                               {/* Only Super Admin can Delete */}
                               {currentUser?.role === 'super-admin' && (
                                   <button 
                                     title="Delete User"
                                     onClick={() => handleDeleteUser(user._id)} 
                                     className="p-2 hover:bg-white/10 rounded text-red-500 transition hover:bg-red-500/10"
                                   >
                                      <Trash2 className="w-4 h-4" />
                                   </button>
                               )}
                            </div>
                         </td>
                      </tr>
                   ))
                )}
             </tbody>
          </table>
       </div>

       {/* Pagination */}
       <div className="flex justify-between items-center text-sm text-gray-500">
          <p>Showing Page {page} of {totalPages}</p>
          <div className="flex gap-2">
             <button disabled={page <= 1} onClick={() => setPage(p => p-1)} className="px-3 py-1 bg-white/5 rounded hover:bg-white/10 disabled:opacity-50">Prev</button>
             <button disabled={page >= totalPages} onClick={() => setPage(p => p+1)} className="px-3 py-1 bg-white/5 rounded hover:bg-white/10 disabled:opacity-50">Next</button>
          </div>
       </div>

       {/* ADD USER MODAL */}
       {showAddUser && (
           <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
               <div className="glass-card w-full max-w-sm p-6 relative">
                   <button onClick={() => setShowAddUser(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white"><X/></button>
                   <h2 className="text-xl font-bold text-white mb-6">Create New User</h2>
                   
                   <form onSubmit={handleAddUserSubmit} className="space-y-4">
                       <div>
                           <label className="text-sm text-gray-400">Display Name</label>
                           <input required className="w-full bg-black/50 border border-white/10 rounded p-2 text-white"
                              value={addUserForm.displayName} onChange={e => setAddUserForm({...addUserForm, displayName: e.target.value})}
                           />
                       </div>
                       <div>
                           <label className="text-sm text-gray-400">Email Address</label>
                           <input required type="email" className="w-full bg-black/50 border border-white/10 rounded p-2 text-white"
                              value={addUserForm.email} onChange={e => setAddUserForm({...addUserForm, email: e.target.value})}
                           />
                       </div>
                       <div>
                           <label className="text-sm text-gray-400">Password</label>
                           <input required type="password" className="w-full bg-black/50 border border-white/10 rounded p-2 text-white"
                              value={addUserForm.password} onChange={e => setAddUserForm({...addUserForm, password: e.target.value})}
                           />
                       </div>
                       
                       <div className="grid grid-cols-2 gap-4">
                         <div>
                             <label className="text-sm text-gray-400">Role</label>
                             <select className="w-full bg-black/50 border border-white/10 rounded p-2 text-white"
                                value={addUserForm.role} onChange={e => setAddUserForm({...addUserForm, role: e.target.value})}
                             >
                                 <option value="user">User</option>
                                 <option value="moderator">Moderator</option>
                                 <option value="admin">Admin</option>
                             </select>
                         </div>
                         <div>
                             <label className="text-sm text-gray-400">Campus ID</label>
                             <select className="w-full bg-black/50 border border-white/10 rounded p-2 text-white"
                                value={addUserForm.campusId} onChange={e => setAddUserForm({...addUserForm, campusId: e.target.value})}
                             >
                                 <option value="Global">Global</option>
                                 {/* Ideally fetch campuses here */}
                                 <option value="all">All</option>
                             </select>
                         </div>
                       </div>
                       
                       <button className="w-full py-2 bg-gradient-to-r from-purple-600 to-cyan-600 rounded-lg text-white font-bold">Create User</button>
                   </form>
               </div>
           </div>
       )}

       {/* EDIT USER MODAL */}
       {editingUser && (
           <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
               <div className="glass-card w-full max-w-sm p-6 relative">
                   <button onClick={() => setEditingUser(null)} className="absolute top-4 right-4 text-gray-400 hover:text-white"><X/></button>
                   <h2 className="text-xl font-bold text-white mb-6">Edit User Details</h2>
                   <form onSubmit={handleEditSubmit} className="space-y-4">
                       <div className="flex justify-center mb-4">
                           <div className="w-20 h-20 rounded-full bg-white/5 overflow-hidden relative group border border-white/20">
                               <img src={editForm.profileImage || `https://ui-avatars.com/api/?name=${editForm.displayName}`} className="w-full h-full object-cover"/>
                               <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer">
                                   <Upload className="w-6 h-6 text-white"/>
                                   <input type="file" onChange={handleAvatarUpload} className="absolute inset-0 opacity-0 cursor-pointer"/>
                               </div>
                           </div>
                       </div>
                       {uploading && <p className="text-center text-xs text-cyan-400">Uploading...</p>}
                       
                       <div>
                           <label className="text-sm text-gray-400">Display Name</label>
                           <input className="w-full bg-black/50 border border-white/10 rounded p-2 text-white"
                              value={editForm.displayName} onChange={e => setEditForm({...editForm, displayName: e.target.value})}
                           />
                       </div>
                       <div>
                           <label className="text-sm text-gray-400">Email Address</label>
                           <input className="w-full bg-black/50 border border-white/10 rounded p-2 text-white"
                              value={editForm.email} onChange={e => setEditForm({...editForm, email: e.target.value})}
                           />
                       </div>
                       <button className="w-full py-2 bg-blue-600 rounded-lg text-white font-bold hover:bg-blue-500">Save Changes</button>
                   </form>
               </div>
           </div>
       )}

       {/* POST LISTING MODAL */}
       {listingUser && (
           <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
               <div className="glass-card w-full max-w-lg p-6 relative max-h-[90vh] overflow-y-auto">
                   <button onClick={() => setListingUser(null)} className="absolute top-4 right-4 text-gray-400 hover:text-white"><X/></button>
                   <h2 className="text-xl font-bold text-white mb-2">Post Item for User</h2>
                   <p className="text-sm text-gray-400 mb-6">Posting as <span className="text-cyan-400 font-bold">{listingUser.displayName}</span></p>
                   
                   <form onSubmit={handleListingSubmit} className="space-y-4">
                       <div>
                           <label className="text-sm text-gray-400">Title</label>
                           <input required className="w-full bg-black/50 border border-white/10 rounded p-2 text-white"
                              value={listingForm.title} onChange={e => setListingForm({...listingForm, title: e.target.value})}
                           />
                       </div>
                       <div>
                           <label className="text-sm text-gray-400">Price (₹)</label>
                           <input required type="number" className="w-full bg-black/50 border border-white/10 rounded p-2 text-white"
                              value={listingForm.price} onChange={e => setListingForm({...listingForm, price: e.target.value})}
                           />
                       </div>
                       
                       <div className="grid grid-cols-2 gap-4">
                           <div>
                               <label className="text-sm text-gray-400">Category</label>
                               <select className="w-full bg-black/50 border border-white/10 rounded p-2 text-white"
                                  value={listingForm.category} onChange={e => setListingForm({...listingForm, category: e.target.value})}
                               >
                                   {["Electronics", "Books", "Room Essentials", "Cycles", "Fashion", "Sports", "Others"].map(c => <option key={c} value={c}>{c}</option>)}
                               </select>
                           </div>
                           <div className="flex items-center gap-2 pt-6">
                               <input type="checkbox" checked={listingForm.isRent} onChange={e => setListingForm({...listingForm, isRent: e.target.checked})} className="w-4 h-4"/>
                               <span className="text-white text-sm">For Rent?</span>
                           </div>
                       </div>

                       <div>
                           <label className="text-sm text-gray-400">Description</label>
                           <textarea required className="w-full bg-black/50 border border-white/10 rounded p-2 text-white h-24"
                              value={listingForm.description} onChange={e => setListingForm({...listingForm, description: e.target.value})}
                           />
                       </div>

                       <div>
                           <label className="text-sm text-gray-400 mb-2 block">Images</label>
                           <div className="flex gap-2 overflow-x-auto">
                               {listingForm.images.map((img, i) => (
                                   <img key={i} src={img} className="w-16 h-16 rounded object-cover border border-white/20" />
                               ))}
                               <label className="w-16 h-16 rounded bg-white/5 border border-dashed border-white/20 flex items-center justify-center cursor-pointer hover:bg-white/10 transition">
                                   <PlusIcon className="w-6 h-6 text-gray-500"/>
                                   <input type="file" onChange={handleListingImageUpload} className="hidden" />
                               </label>
                           </div>
                           {uploading && <p className="text-xs text-cyan-400 mt-1">Uploading...</p>}
                       </div>

                       <button className="w-full py-3 bg-cyan-600 rounded-lg text-white font-bold hover:bg-cyan-500 mt-4">Create Listing</button>
                   </form>
               </div>
           </div>
       )}
    </div>
  );
}

// Simple Plus Icon component for local use to avoid import error
function PlusIcon({ className }) {
    return <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
}
