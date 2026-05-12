import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { 
  Users, Package, Upload, PieChart as PieIcon, 
  BarChart as BarIcon, Trash, Plus, Search, 
  DollarSign, CheckCircle, ExternalLink, RefreshCw, X,
  Eye, EyeOff
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [uploads, setUploads] = useState([]);
  const [pricing, setPricing] = useState([]);
  const [activeTab, setActiveTab] = useState('stats');
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUpload, setSelectedUpload] = useState(null);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const { user, logout } = useAuth();

  const validatePassword = (pass) => {
    return {
      length: pass.length >= 6,
      upper: /[A-Z]/.test(pass),
      lower: /[a-z]/.test(pass),
      number: /[0-9]/.test(pass),
      symbol: /[!@#$%^&*(),.?":{}|<>]/.test(pass)
    };
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const statsData = await api.getAdminStats(user.id);
      setStats(statsData);

      if (activeTab === 'users') {
        const usersData = await api.getAdminUsers(user.id);
        setUsers(usersData);
      } else if (activeTab === 'uploads') {
        const uploadsData = await api.getAdminUploads(user.id);
        setUploads(uploadsData);
      } else if (activeTab === 'pricing') {
        const pricingData = await api.getPricing();
        setPricing(pricingData);
      }
    } catch (err) {
      console.error("Fetch failed", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const handleDeleteUser = async (userId) => {
    if (window.confirm('PERMANENTLY DELETE this user and all their data? This cannot be undone.')) {
      try {
        await api.deleteUser(user.id, userId);
        fetchData();
      } catch (err) {
        alert("Delete failed: " + err.message);
      }
    }
  };

  const handleDeleteUpload = async (uploadId) => {
    if (window.confirm('Delete this upload permanently from the system?')) {
      try {
        await api.deleteUpload(user.id, uploadId);
        setSelectedUpload(null);
        fetchData();
      } catch (err) {
        alert("Delete failed: " + err.message);
      }
    }
  };

  // Reset password removed for security

  const handleCreateUser = async (userData) => {
    try {
      await api.adminCreateUser(user.id, userData);
      alert("User created successfully!");
      setShowAddUserModal(false);
      fetchData();
    } catch (err) {
      alert("Creation failed: " + err.message);
    }
  };

  const handleUpdatePrice = async (packageName, newPrice, newFeatures) => {
    try {
      await api.updatePricing(user.id, {
        package_name: packageName,
        price: parseFloat(newPrice),
        features: newFeatures
      });
      alert(`Pricing for ${packageName} updated!`);
      fetchData();
    } catch (err) {
      alert("Update failed: " + err.message);
    }
  };

  if (loading && !stats) return <div className="min-h-screen flex items-center justify-center font-bold text-primary">Initializing Admin Portal...</div>;

  const COLORS = ['#16a34a', '#8b5cf6', '#f59e0b'];
  const subscriptionData = [
    { name: 'Gold', value: users.filter(u => u.package === 'gold').length || 1 },
    { name: 'Silver', value: users.filter(u => u.package === 'silver').length || 1 },
    { name: 'Free', value: users.filter(u => u.package === 'free').length || 1 },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'stats':
        return (
          <div className="space-y-8 animate-in fade-in duration-500">
            {/* Summary Widgets */}
            <div className="grid md:grid-cols-4 gap-6">
              {[
                { label: 'Total Users', val: stats.totalUsers, icon: Users, color: 'blue' },
                { label: 'Active Subs', val: stats.activeSubscriptions, icon: Package, color: 'green' },
                { label: 'Total Scans', val: stats.totalUploads, icon: Upload, color: 'orange' },
                { label: 'Est. Revenue', val: `$${stats.revenue.toFixed(2)}`, icon: DollarSign, color: 'emerald' },
              ].map((item, id) => (
                <div key={id} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-all">
                  <div className={`p-3 bg-${item.color}-50 text-${item.color}-600 rounded-2xl w-fit mb-4`}>
                    <item.icon size={24} />
                  </div>
                  <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">{item.label}</p>
                  <h2 className="text-3xl font-black mt-1 text-slate-800">{item.val}</h2>
                </div>
              ))}
            </div>

            {/* Charts */}
            <div className="grid lg:grid-cols-2 gap-8">
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                <h3 className="text-xl font-bold mb-6 flex items-center space-x-2">
                  <BarIcon size={20} className="text-primary" />
                  <span>Platform Usage (Last 7 Days)</span>
                </h3>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.analytics}>
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8'}} />
                      <Tooltip 
                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                      />
                      <Bar dataKey="uploads" fill="#16a34a" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                <h3 className="text-xl font-bold mb-6 flex items-center space-x-2">
                  <PieIcon size={20} className="text-primary" />
                  <span>Package Distribution</span>
                </h3>
                <div className="h-72 flex flex-col items-center justify-center">
                  <ResponsiveContainer width="100%" height="80%">
                    <PieChart>
                      <Pie
                        data={subscriptionData}
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={8}
                        dataKey="value"
                      >
                        {subscriptionData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex space-x-6 mt-4">
                    {subscriptionData.map((entry, idx) => (
                      <div key={idx} className="flex items-center space-x-2 text-xs font-bold text-gray-500 uppercase">
                        <div className="w-3 h-3 rounded-md" style={{backgroundColor: COLORS[idx]}}></div>
                        <span>{entry.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'users':
        return (
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden animate-in slide-in-from-bottom-4 duration-500">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold">Manage Users</h3>
                <p className="text-xs text-gray-400 mt-1">Found {users.length} active platform accounts</p>
              </div>
              <div className="flex space-x-3 items-center">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
                  <input 
                    type="text" 
                    placeholder="Search users..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary/20 w-48"
                  />
                </div>
                <button 
                  onClick={() => setShowAddUserModal(true)}
                  className="bg-primary text-white p-2 rounded-xl shadow-lg shadow-primary/20 hover:scale-105 transition-all"
                >
                  <Plus size={20} />
                </button>
              </div>
            </div>
            <table className="w-full text-left">
              <thead className="bg-gray-50 text-gray-400 text-[10px] font-black uppercase tracking-widest">
                <tr>
                  <th className="px-6 py-4">Full Identity</th>
                  <th className="px-6 py-4">Package</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Joined</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {users.filter(u => u.name.toLowerCase().includes(searchQuery.toLowerCase()) || u.email.toLowerCase().includes(searchQuery.toLowerCase())).map(u => (
                  <tr key={u.id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center font-black">
                          {u.name.charAt(0)}
                        </div>
                        <div>
                          <div className="font-bold text-slate-800">{u.name}</div>
                          <div className="text-xs text-gray-400">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase ${
                        u.package === 'gold' ? 'bg-yellow-100 text-yellow-700' : 
                        u.package === 'silver' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-500'
                      }`}>
                        {u.package}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <div className={`w-2 h-2 rounded-full ${u.payment_status === 'completed' ? 'bg-green-500' : 'bg-orange-400'}`}></div>
                        <span className="text-xs font-bold text-slate-600">{u.payment_status}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs text-gray-400">{new Date(u.created_at).toLocaleDateString()}</td>
                    <td className="px-6 py-4 opacity-0 group-hover:opacity-100 transition-opacity flex space-x-2">
                      <button 
                        onClick={() => handleDeleteUser(u.id)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                        title="Delete User"
                      >
                        <Trash size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      case 'uploads':
        return (
          <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
            <h3 className="text-2xl font-black text-slate-800">Global Upload Gallery</h3>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {uploads.map(up => (
                <div key={up.id} className="bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-all group">
                  <div className="relative h-48">
                    <img src={up.imageUrl} alt="Scan" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                    <div className="absolute top-2 right-2 px-3 py-1 bg-black/60 backdrop-blur-md rounded-full text-[10px] text-white font-bold">
                      {up.classification_result}
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-2">
                       <p className="text-xs font-bold text-primary">{up.user_name}</p>
                       <p className="text-[10px] text-gray-400">{new Date(up.created_at).toLocaleDateString()}</p>
                    </div>
                    <div className="flex space-x-2">
                       <button 
                         onClick={() => setSelectedUpload(up)}
                         className="flex-1 btn-primary py-2 text-xs flex items-center justify-center space-x-1"
                       >
                         <Search size={14} /> <span>Inspect</span>
                       </button>
                       <button 
                         onClick={() => handleDeleteUpload(up.id)}
                         className="p-2 border border-red-100 text-red-400 hover:bg-red-50 rounded-xl transition-colors"
                       >
                         <Trash size={16} />
                       </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'pricing':
        return (
          <div className="max-w-4xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-500">
            <h3 className="text-2xl font-black text-slate-800 text-center">Plan Management & Economics</h3>
            <div className="grid md:grid-cols-2 gap-8">
              {pricing.filter(p => p.package_name !== 'free').map(plan => (
                <PricingCard 
                  key={plan.package_name} 
                  plan={plan} 
                  onSave={handleUpdatePrice} 
                />
              ))}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-72 bg-slate-900 flex flex-col sticky top-0 h-screen shadow-2xl z-20">
        <div className="p-8">
          <div className="flex items-center space-x-3 text-white">
            <div className="bg-primary p-2 rounded-2xl">
              <RefreshCw className="h-6 w-6 text-white" />
            </div>
            <span className="text-2xl font-black tracking-tighter">ADMIN</span>
          </div>
        </div>
        
        <nav className="flex-1 p-6 space-y-3">
          {[
            { id: 'stats', label: 'Performance', icon: BarIcon },
            { id: 'users', label: 'Manage Users', icon: Users },
            { id: 'uploads', label: 'Upload Gallery', icon: Upload },
            { id: 'pricing', label: 'Pricing logic', icon: DollarSign },
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center space-x-4 px-6 py-4 rounded-2xl transition-all duration-300 ${
                activeTab === item.id 
                  ? 'bg-primary text-white shadow-lg shadow-primary/30 scale-[1.05]' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <item.icon size={20} />
              <span className="font-bold text-sm tracking-wide">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-6 border-t border-slate-800">
          <div className="bg-slate-800/50 p-4 rounded-2xl mb-6 flex items-center space-x-3">
             <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center font-black text-white">A</div>
             <div className="overflow-hidden">
                <p className="text-sm font-bold text-white truncate">{user.name}</p>
                <p className="text-[10px] text-slate-500 truncate">{user.email}</p>
             </div>
          </div>
          <button 
            onClick={logout}
            className="w-full flex items-center justify-center space-x-2 py-4 bg-red-400/10 text-red-400 rounded-2xl hover:bg-red-400 hover:text-white transition-all font-bold"
          >
            <RefreshCw size={18} />
            <span>Terminate Session</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-12 overflow-y-auto">
        <header className="flex justify-between items-center mb-12">
            <div>
               <p className="text-primary font-black uppercase tracking-[0.2em] text-[10px] mb-2">Internal Management</p>
               <h1 className="text-4xl font-black text-slate-900 tracking-tight capitalize">{activeTab} Control</h1>
            </div>
            <div className="flex space-x-4">
               <div className="bg-white px-6 py-3 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-3">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                  <span className="text-sm font-bold text-slate-600">Core Engine Online</span>
               </div>
            </div>
        </header>

        {renderContent()}
      </main>

      {/* Inspection Modal */}
      {selectedUpload && (
        <div className="fixed inset-0 z-[100] bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-5xl rounded-[3rem] shadow-2xl overflow-hidden flex flex-col md:flex-row h-[90vh] md:h-[80vh] animate-in zoom-in-95 duration-300">
            {/* Left: Image Container */}
            <div className="flex-1 bg-slate-100 relative group overflow-hidden flex items-center justify-center p-8">
              <img 
                src={selectedUpload.imageUrl} 
                alt="Enlarged Scan" 
                className="max-w-full max-h-full object-contain rounded-2xl shadow-lg border-4 border-white"
              />
              <div className="absolute top-6 left-6 flex space-x-2">
                <div className="px-4 py-2 bg-white/90 backdrop-blur rounded-2xl shadow-sm text-xs font-black text-slate-800 flex items-center space-x-2">
                  <div className={`w-2 h-2 rounded-full ${selectedUpload.classification_result === 'Healthy' ? 'bg-green-500' : 'bg-red-500'}`}></div>
                  <span>{selectedUpload.classification_result}</span>
                </div>
                <div className="px-4 py-2 bg-primary/90 backdrop-blur rounded-2xl shadow-sm text-xs font-black text-white">
                  {(selectedUpload.confidence_score * 100).toFixed(1)}% Confidence
                </div>
              </div>
            </div>

            {/* Right: Data Panel */}
            <div className="w-full md:w-[380px] p-10 flex flex-col bg-white border-l border-gray-100 overflow-y-auto">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h4 className="text-2xl font-black text-slate-800">Scan Details</h4>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Dataset Entry #{selectedUpload.id}</p>
                </div>
                <button 
                  onClick={() => setSelectedUpload(null)}
                  className="p-2 bg-gray-50 text-gray-400 hover:bg-red-50 hover:text-red-500 rounded-2xl transition-all"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-8 flex-1">
                <div className="space-y-4">
                  <DetailRow label="Submitting Farmer" value={selectedUpload.user_name} icon={Users} color="blue" />
                  <DetailRow label="Detected Disease" value={selectedUpload.classification_result} icon={RefreshCw} color="orange" />
                  <DetailRow label="Timestamp" value={new Date(selectedUpload.created_at).toLocaleString()} icon={BarIcon} color="emerald" />
                </div>

                {/* Treatment info if available */}
                {(selectedUpload.treatment_plan || selectedUpload.chemicals) && (
                  <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-[0.15em] mb-3">AI Treatment Plan (Gold)</p>
                    <p className="text-sm text-slate-600 leading-relaxed italic">"{selectedUpload.treatment_plan?.substring(0, 150)}..."</p>
                  </div>
                )}
              </div>

              <div className="pt-8 space-y-3 mt-auto">
                <a 
                  href={selectedUpload.imageUrl} 
                  download 
                  target="_blank" 
                  rel="noreferrer"
                  className="w-full btn-primary py-4 flex items-center justify-center space-x-2 shadow-lg shadow-primary/20"
                >
                  <Upload size={18} />
                  <span className="font-bold">Download for Dataset</span>
                </a>
                <button 
                  onClick={() => handleDeleteUpload(selectedUpload.id)}
                  className="w-full py-4 text-xs font-bold text-red-400 hover:text-red-600 transition-colors flex items-center justify-center space-x-2"
                >
                  <Trash size={14} />
                  <span>Delete Permanently</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add User Modal */}
      {showAddUserModal && (
        <UserFormModal 
          onClose={() => setShowAddUserModal(false)} 
          onSubmit={handleCreateUser} 
        />
      )}

      {/* Reset Password Modal Removed */}
    </div>
  );
};

const DetailRow = ({ label, value, icon: Icon, color }) => (
  <div className="flex items-center space-x-4">
    <div className={`p-3 bg-${color}-50 text-${color}-600 rounded-2xl`}>
      <Icon size={18} />
    </div>
    <div>
      <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest">{label}</p>
      <p className="text-sm font-bold text-slate-800">{value}</p>
    </div>
  </div>
);

const PricingCard = ({ plan, onSave }) => {
    const [price, setPrice] = useState(plan.price);
    const [features, setFeatures] = useState(plan.features);
    const [newFeature, setNewFeature] = useState('');

    const addFeature = () => {
        if (!newFeature.trim()) return;
        setFeatures([...features, newFeature.trim()]);
        setNewFeature('');
    };

    const removeFeature = (idx) => {
        setFeatures(features.filter((_, i) => i !== idx));
    };

    return (
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 hover:shadow-xl transition-all">
            <div className="flex items-center justify-between mb-6">
                <h4 className="text-2xl font-black capitalize text-slate-800">{plan.package_name || plan.name} Plan</h4>
                <div className="p-3 bg-primary/10 rounded-2xl text-primary"><Package size={24} /></div>
            </div>
            
            <div className="space-y-6">
                <div>
                    <label className="text-xs font-black uppercase text-gray-400 tracking-widest mb-2 block">Monthly Cost (USD)</label>
                    <div className="relative">
                        <DollarSign className="absolute left-4 top-3.5 text-gray-400" size={18} />
                        <input 
                            type="number" 
                            step="0.01"
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl font-black text-slate-800"
                        />
                    </div>
                </div>

                <div>
                    <label className="text-xs font-black uppercase text-gray-400 tracking-widest mb-4 block">Feature Stack</label>
                    <div className="space-y-3 mb-4">
                        {features.map((f, i) => (
                            <div key={i} className="flex items-center justify-between bg-gray-50 p-3 rounded-xl border border-gray-100 group">
                                <span className="text-sm font-bold text-slate-600 flex items-center">
                                    <CheckCircle size={14} className="text-primary mr-2" /> {f}
                                </span>
                                <button onClick={() => removeFeature(i)} className="text-gray-300 hover:text-red-400 transition-colors">
                                    <X size={16} />
                                </button>
                            </div>
                        ))}
                    </div>
                    <div className="flex space-x-2">
                        <input 
                            type="text" 
                            value={newFeature}
                            onChange={(e) => setNewFeature(e.target.value)}
                            placeholder="Add feature..."
                            className="flex-1 px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-medium"
                        />
                        <button onClick={addFeature} className="p-3 bg-slate-900 text-white rounded-2xl hover:bg-primary transition-all">
                            <Plus size={20} />
                        </button>
                    </div>
                </div>

                <button 
                  onClick={() => onSave(plan.package_name || plan.name, price, features)}
                  className="w-full btn-primary py-4 font-black shadow-lg shadow-primary/20"
                >
                    Push Updates Globally
                </button>
            </div>
        </div>
    );
};

const UserFormModal = ({ onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', role: 'user', package: 'free'
  });

  const validatePassword = (pass) => {
    return {
      length: pass.length >= 6,
      upper: /[A-Z]/.test(pass),
      lower: /[a-z]/.test(pass),
      number: /[0-9]/.test(pass),
      symbol: /[!@#$%^&*(),.?":{}|<>]/.test(pass)
    };
  };

  const passValid = validatePassword(formData.password);
  const isPassFullyValid = Object.values(passValid).every(Boolean);

  return (
    <div className="fixed inset-0 z-[110] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl p-10 animate-in zoom-in-95 duration-300">
        <h4 className="text-2xl font-black mb-2 text-slate-900">Provision New User</h4>
        <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mb-8">Direct Platform Access</p>
        
        <div className="space-y-5">
          <div>
             <input 
               placeholder="Full Name"
               className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 font-bold"
               onChange={e => setFormData({...formData, name: e.target.value})}
             />
          </div>
          <div>
             <input 
               type="email"
               placeholder="Email Address"
               className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 font-bold"
               onChange={e => setFormData({...formData, email: e.target.value})}
             />
          </div>
          <div>
             <input 
               type="password"
               placeholder="System Password"
               className={`w-full px-6 py-4 bg-gray-50 border rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 font-bold transition-all ${
                 formData.password && !isPassFullyValid ? 'border-red-200' : 'border-gray-100'
               }`}
               onChange={e => setFormData({...formData, password: e.target.value})}
             />
             {formData.password && (
              <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1">
                 {[
                   { label: '6+ Chars', met: passValid.length },
                   { label: 'Uppercase', met: passValid.upper },
                   { label: 'Lowercase', met: passValid.lower },
                   { label: 'Number', met: passValid.number },
                   { label: 'Symbol', met: passValid.symbol },
                 ].map(req => (
                   <div key={req.label} className="flex items-center space-x-1">
                      <div className={`w-1 h-1 rounded-full ${req.met ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                      <span className={`text-[8px] font-black uppercase ${req.met ? 'text-green-600' : 'text-gray-400'}`}>{req.label}</span>
                   </div>
                 ))}
              </div>
            )}
          </div>
          <div className="grid grid-cols-2 gap-4">
             <select 
               className="px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold outline-none cursor-pointer"
               onChange={e => setFormData({...formData, package: e.target.value})}
             >
               <option value="free">Free Plan</option>
               <option value="silver">Silver Plan</option>
               <option value="gold">Gold Plan</option>
             </select>
             <select 
               className="px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold outline-none cursor-pointer"
               onChange={e => setFormData({...formData, role: e.target.value})}
             >
               <option value="user">Standard User</option>
               <option value="admin">Administrator</option>
             </select>
          </div>
        </div>

        <div className="flex space-x-4 mt-10">
          <button onClick={onClose} className="flex-1 py-4 text-xs font-black text-gray-400 hover:text-slate-900 uppercase">Discard</button>
          <button 
            disabled={formData.password && !isPassFullyValid}
            onClick={() => onSubmit(formData)} 
            className={`flex-[2] py-4 font-black rounded-2xl transition-all ${
              isPassFullyValid || !formData.password 
              ? 'bg-primary text-white shadow-lg shadow-primary/20 hover:scale-[1.02]' 
              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
            }`}
          >
            Authorize User
          </button>
        </div>
      </div>
    </div>
  );
};

// ResetPasswordModal removed

export default AdminDashboard;
