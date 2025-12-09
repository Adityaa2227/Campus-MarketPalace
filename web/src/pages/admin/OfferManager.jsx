import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Trash2, Edit2, X, Upload, Check } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function OfferManager() {
  const [offers, setOffers] = useState([]);
  const [campuses, setCampuses] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [showModal, setShowModal] = useState(false);
  const [editingOffer, setEditingOffer] = useState(null); // ID of offer being edited

  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  
  const defaultForm = { title: '', brand: '', code: '', expiryDate: '', description: '', logo: '', image: '', targetCampuses: ['all'] };
  const [formData, setFormData] = useState(defaultForm);

  useEffect(() => {
    fetchOffers();
    fetchCampuses();
  }, []);

  const fetchOffers = async () => {
    try {
        const res = await axios.get('/admin/offers');
        setOffers(res.data);
    } catch(err) { console.error(err); } 
    finally { setLoading(false); }
  };

  const fetchCampuses = async () => {
      try {
          const res = await axios.get('/admin/campus');
          setCampuses(res.data);
      } catch(err) { console.error(err); }
  };

  const handleEditClick = (offer) => {
      setEditingOffer(offer._id);
      setFormData({
          title: offer.title,
          brand: offer.brand,
          code: offer.code,
          expiryDate: format(new Date(offer.expiryDate), 'yyyy-MM-dd'),
          description: offer.description || '',
          logo: offer.logo || '',
          image: offer.image || '',
          targetCampuses: offer.targetCampuses || ['all']
      });
      setShowModal(true);
  };

  const handleAddNew = () => {
      setEditingOffer(null);
      setFormData(defaultForm);
      setShowModal(true);
  };

  const handleFileUpload = async (e, field) => {
     const file = e.target.files[0];
     if(!file) return;
     
     const data = new FormData();
     data.append('image', file);
     
     if(field === 'logo') setUploadingLogo(true);
     else setUploadingImage(true);

     try {
         const res = await axios.post('/upload', data);
         setFormData(prev => ({ ...prev, [field]: res.data.url }));
     } catch(err) {
         toast.error('Upload failed');
     } finally {
         if(field === 'logo') setUploadingLogo(false);
         else setUploadingImage(false);
     }
  };

  const toggleCampus = (domain) => {
      setFormData(prev => {
          if (domain === 'all') {
              return { ...prev, targetCampuses: prev.targetCampuses.includes('all') ? [] : ['all'] };
          }
          
          let newTargets = prev.targetCampuses.filter(t => t !== 'all');
          if (newTargets.includes(domain)) {
              newTargets = newTargets.filter(t => t !== domain);
          } else {
              newTargets = [...newTargets, domain];
          }
          
          if(newTargets.length === 0) newTargets = ['all'];
          return { ...prev, targetCampuses: newTargets };
      });
  };

  const handleDelete = async (id) => {
      if(!confirm('Delete this offer?')) return;
      try {
          await axios.delete(`/admin/offers/${id}`);
          setOffers(offers.filter(o => o._id !== id));
      } catch(e) { toast.error('Failed to delete'); }
  };

  const handleSubmit = async (e) => {
      e.preventDefault();
      try {
          if (editingOffer) {
              await axios.patch(`/admin/offers/${editingOffer}`, formData);
          } else {
              await axios.post('/admin/offers', formData);
          }
          setShowModal(false);
          setEditingOffer(null);
          setFormData(defaultForm);
          fetchOffers();
      } catch(e) {
          toast.error(e.response?.data?.msg || 'Error saving offer');
      }
  };

  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-white">Offer Management</h1>
          <button 
            onClick={handleAddNew}
            className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg text-white font-bold flex items-center gap-2 shadow-lg hover:shadow-purple-500/20 transition"
          >
             <Plus className="w-4 h-4"/> New Offer
          </button>
       </div>

       {loading ? <div className="text-white">Loading...</div> : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {offers.map(offer => (
             <div key={offer._id} className="glass-card p-6 relative group flex flex-col h-full">
                 <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                        {offer.logo && <img src={offer.logo} className="w-10 h-10 rounded-full object-cover bg-white" />}
                        <h3 className="font-bold text-lg text-white">{offer.brand}</h3>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded ${new Date(offer.expiryDate) > new Date() ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                        {new Date(offer.expiryDate) > new Date() ? 'Active' : 'Expired'}
                    </span>
                 </div>
                 
                 {offer.image && (
                     <div className="w-full aspect-square mb-4 rounded-lg overflow-hidden border border-white/10">
                         <img src={offer.image} className="w-full h-full object-cover" />
                     </div>
                 )}

                 <p className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 mb-2 truncate">
                    {offer.title}
                 </p>

                 {/* Target Info */}
                 <p className="text-xs text-gray-500 mb-4">
                    Target: {offer.targetCampuses.includes('all') ? 'All Campuses' : offer.targetCampuses.join(', ')}
                 </p>
                 
                 <div className="bg-black/30 p-3 rounded border border-dashed border-white/10 flex justify-between items-center mb-4 mt-auto">
                    <span className="font-mono text-gray-400 text-sm">CODE:</span>
                    <span className="font-mono text-white font-bold tracking-widest">{offer.code}</span>
                 </div>

                 <div className="flex justify-between items-center pt-4 border-t border-white/5">
                    <span className="text-xs text-gray-500">Expires: {format(new Date(offer.expiryDate), 'MMM dd, yyyy')}</span>
                    <div className="flex gap-2">
                        <button 
                            onClick={() => handleEditClick(offer)}
                            className="p-2 hover:bg-white/10 rounded text-cyan-400 transition"
                        >
                            <Edit2 className="w-4 h-4"/>
                        </button>
                        <button 
                            onClick={() => handleDelete(offer._id)}
                            className="p-2 hover:bg-white/10 rounded text-red-400 transition"
                        >
                            <Trash2 className="w-4 h-4"/>
                        </button>
                    </div>
                 </div>
             </div>
          ))}
       </div>
       )}

       {/* Create/Edit Modal */}
       {showModal && (
           <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
               <div className="glass-card w-full max-w-md p-6 relative max-h-[90vh] overflow-y-auto">
                   <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white"><X/></button>
                   <h2 className="text-xl font-bold text-white mb-6">
                       {editingOffer ? 'Edit Offer' : 'Create New Offer'}
                   </h2>
                   
                   <form onSubmit={handleSubmit} className="space-y-4">
                       
                       <div className="grid grid-cols-2 gap-4">
                           {/* Brand Logo Upload */}
                           <div>
                               <label className="block text-sm text-gray-400 mb-1">Brand Logo (Icon)</label>
                               <div className="w-full h-20 rounded-xl bg-white/5 border border-dashed border-white/20 flex items-center justify-center overflow-hidden relative group">
                                   {formData.logo ? <img src={formData.logo} className="w-full h-full object-cover" /> : <Plus className="text-gray-500"/>}
                                   <input type="file" onChange={(e) => handleFileUpload(e, 'logo')} className="absolute inset-0 opacity-0 cursor-pointer"/>
                               </div>
                               {uploadingLogo && <p className="text-xs text-cyan-400 mt-1">Uploading...</p>}
                           </div>
                           
                           {/* Offer Banner Upload (New) */}
                           <div>
                               <label className="block text-sm text-gray-400 mb-1">Banner (Optional)</label>
                               <div className="w-full h-48 rounded-xl bg-white/5 border border-dashed border-white/20 flex items-center justify-center overflow-hidden relative group">
                                   {formData.image ? <img src={formData.image} className="w-full h-full object-cover" /> : <Plus className="text-gray-500"/>}
                                   <input type="file" onChange={(e) => handleFileUpload(e, 'image')} className="absolute inset-0 opacity-0 cursor-pointer"/>
                               </div>
                               {uploadingImage && <p className="text-xs text-cyan-400 mt-1">Uploading...</p>}
                           </div>
                       </div>

                       <div>
                           <label className="text-sm text-gray-400">Brand Name</label>
                           <input required className="w-full bg-black/50 border border-white/10 rounded p-2 text-white" 
                             value={formData.brand} onChange={e => setFormData({...formData, brand: e.target.value})}
                           />
                       </div>
                       <div>
                           <label className="text-sm text-gray-400">Offer Title</label>
                           <input required className="w-full bg-black/50 border border-white/10 rounded p-2 text-white" 
                             value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})}
                           />
                       </div>

                       {/* Campus Checkboxes */}
                       <div>
                           <label className="text-sm text-gray-400 mb-2 block">Target Campuses</label>
                           <div className="grid grid-cols-1 gap-2 max-h-32 overflow-y-auto bg-black/30 p-2 rounded border border-white/10">
                               <label className="flex items-center gap-2 cursor-pointer hover:bg-white/5 p-1 rounded">
                                   <div className={`w-4 h-4 rounded border border-gray-500 flex items-center justify-center ${formData.targetCampuses.includes('all') ? 'bg-cyan-500 border-cyan-500' : ''}`}>
                                       {formData.targetCampuses.includes('all') && <Check className="w-3 h-3 text-black" />}
                                   </div>
                                   <input type="checkbox" className="hidden" checked={formData.targetCampuses.includes('all')} onChange={() => toggleCampus('all')}/>
                                   <span className="text-sm text-gray-300">All Campuses</span>
                               </label>
                               
                               {campuses.map(c => (
                                   <label key={c._id} className="flex items-center gap-2 cursor-pointer hover:bg-white/5 p-1 rounded">
                                       <div className={`w-4 h-4 rounded border border-gray-500 flex items-center justify-center ${formData.targetCampuses.includes(c.domain) ? 'bg-cyan-500 border-cyan-500' : ''}`}>
                                           {formData.targetCampuses.includes(c.domain) && <Check className="w-3 h-3 text-black" />}
                                       </div>
                                       <input type="checkbox" className="hidden" checked={formData.targetCampuses.includes(c.domain)} onChange={() => toggleCampus(c.domain)}/>
                                       <span className="text-sm text-gray-300">{c.name} ({c.domain})</span>
                                   </label>
                               ))}
                           </div>
                       </div>

                       <div className="grid grid-cols-2 gap-4">
                           <div>
                               <label className="text-sm text-gray-400">Promo Code</label>
                               <input required className="w-full bg-black/50 border border-white/10 rounded p-2 text-white font-mono uppercase" 
                                 value={formData.code} onChange={e => setFormData({...formData, code: e.target.value})}
                               />
                           </div>
                           <div>
                               <label className="text-sm text-gray-400">Expiry Date</label>
                               <input required type="date" className="w-full bg-black/50 border border-white/10 rounded p-2 text-white" 
                                 value={formData.expiryDate} onChange={e => setFormData({...formData, expiryDate: e.target.value})}
                               />
                           </div>
                       </div>
                       
                       <button type="submit" disabled={uploadingLogo || uploadingImage} className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg text-white font-bold hover:opacity-90 transition disabled:opacity-50">
                           {editingOffer ? 'Save Changes' : 'Create Offer'}
                       </button>
                   </form>
               </div>
           </div>
       )}
    </div>
  );
}
