import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { 
  Leaf, Package, Activity, CheckCircle, 
  BarChart as BarIcon, Layout, Loader
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer
} from 'recharts';

const UserDashboard = () => {
  const [stats, setStats] = useState(null);
  const [pricing, setPricing] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsData, pricingData, historyData] = await Promise.all([
          api.getUserStats(user.id),
          api.getPricing(),
          api.getUserHistory(user.id)
        ]);
        setStats(statsData);
        setPricing(pricingData);
        setHistory(historyData);
      } catch (err) {
        console.error("Dashboard and history fetch failed", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user.id]);

  if (loading) return <div className="min-h-screen flex items-center justify-center font-bold text-primary">Synchronizing your dashboard...</div>;

  const handleUpgrade = (packageName) => {
    if (packageName.toLowerCase() === stats?.package?.toLowerCase()) return;
    if (packageName.toLowerCase() === 'free') return;
    navigate('/payment', { state: { targetPackage: packageName } });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col sticky top-0 h-screen">
        <div className="p-6 bg-slate-800">
          <div className="flex items-center space-x-2">
            <Leaf className="text-primary-light h-6 w-6" />
            <span className="text-xl font-bold tracking-tight italic">TomatoCare</span>
          </div>
        </div>
        
        <nav className="flex-1 p-4 space-y-2 mt-4">
          <button onClick={() => navigate('/home')} className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white transition-all">
            <Layout size={20} />
            <span className="font-medium">Diagnostic Center</span>
          </button>
          <button className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl bg-primary text-white">
            <Package size={20} />
            <span className="font-medium">My Account</span>
          </button>
        </nav>

        <div className="p-4 mt-auto border-t border-slate-800">
            <div 
              onClick={() => navigate('/payment')}
              className="p-4 bg-slate-800 rounded-2xl mb-4 cursor-pointer hover:bg-slate-700 transition-colors border border-transparent hover:border-primary/30 group"
            >
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1 group-hover:text-primary transition-colors">Current Tier</p>
              <div className="flex items-center justify-between">
                <p className="text-primary font-black uppercase">{stats?.package || user.package}</p>
                <Activity size={14} className="text-slate-500 group-hover:text-primary transition-colors" />
              </div>
            </div>
        </div>
      </aside>

      <main className="flex-1 p-8 overflow-auto">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">Account Dashboard</h1>
            <p className="text-gray-500 italic">Manage your subscription and view usage analytics</p>
          </div>
        </header>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Left Column: Stats */}
          <div className="space-y-8">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                <div className="p-3 bg-green-50 text-primary w-fit rounded-2xl mb-4">
                  <Activity size={24} />
                </div>
                <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">Total Scans</p>
                <h2 className="text-3xl font-black mt-1">{stats?.totalScans || 0}</h2>
              </div>
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                <div className="p-3 bg-red-50 text-red-600 w-fit rounded-2xl mb-4">
                  <CheckCircle size={24} />
                </div>
                <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">Health Rate</p>
                <h2 className="text-3xl font-black mt-1">{stats?.healthRate || 0}%</h2>
              </div>
            </div>

            <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
              <h3 className="text-xl font-bold mb-6 flex items-center space-x-2">
                <BarIcon size={20} className="text-primary" />
                <span>Usage Trend (Last 7 Days)</span>
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats?.weeklyData || []}>
                    <XAxis dataKey="day" hide />
                    <Tooltip />
                    <Bar dataKey="count" fill="#16a34a" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Right Column: Plans */}
          <div className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100">
            <h3 className="text-xl font-bold mb-8 flex items-center space-x-2">
              <Package size={20} className="text-primary" />
              <span>Subscription Management</span>
            </h3>
            
            <div className="flex items-center space-x-4 mb-8">
              <span 
                onClick={() => navigate('/payment')}
                className={`px-5 py-2 rounded-xl text-sm font-black uppercase cursor-pointer hover:scale-105 transition-transform ${
                stats?.package === 'gold' ? 'bg-yellow-100 text-yellow-700' : 
                stats?.package === 'silver' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-500'
              }`}>
                Current: {stats?.package || user?.package}
              </span>
              {stats?.expiry && (
                <span className="text-xs font-bold text-gray-400">Expires: {new Date(stats.expiry).toLocaleDateString()}</span>
              )}
            </div>

            <div className="space-y-4">
              {pricing.map(plan => (
                <div 
                  key={plan.package_name} 
                  onClick={() => handleUpgrade(plan.package_name)}
                  className={`p-5 rounded-2xl border-2 transition-all duration-300 cursor-pointer relative overflow-hidden ${
                    stats?.package?.toLowerCase() === plan.package_name.toLowerCase()
                      ? 'border-primary bg-green-50/50'
                      : 'border-gray-50 hover:border-primary/50 bg-white'
                  }`}
                >
                  {plan.package_name?.toLowerCase() === 'silver' && (
                    <div className="absolute top-0 right-0 bg-primary text-white text-[8px] font-black px-3 py-1 rounded-bl-xl uppercase tracking-widest">
                      Most Popular
                    </div>
                  )}
                  <div className="flex justify-between items-center mb-3">
                    <span className="font-black text-slate-800 uppercase tracking-tight">{plan.package_name}</span>
                    <span className="font-black text-primary">${plan.price}</span>
                  </div>
                  <ul className="space-y-2">
                    {plan.features.map((f, i) => (
                      <li key={i} className="text-xs text-gray-500 flex items-center font-medium">
                        <CheckCircle size={14} className="text-primary mr-2 flex-shrink-0" />{f}
                      </li>
                    ))}
                  </ul>
                  {stats?.package?.toLowerCase() !== plan.package_name.toLowerCase() && plan.package_name !== 'free' && (
                    <button className="w-full mt-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-primary transition-all">
                      Switch to {plan.package_name}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Diagnostic History */}
        <div className="mt-8">
          <div className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100">
            <h3 className="text-2xl font-black mb-8 flex items-center space-x-3">
              <div className="p-2 bg-primary/10 rounded-xl">
                <Leaf size={24} className="text-primary" />
              </div>
              <span>Diagnostic History</span>
            </h3>

            {history.length === 0 ? (
              <div className="py-12 text-center bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
                <p className="text-gray-400 font-bold italic">No diagnostic records found. Start your first scan today!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {history.map((item) => (
                  <div key={item.id} className="group bg-white rounded-3xl border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 hover:border-primary/20">
                    <div className="aspect-video w-full bg-gray-100 relative overflow-hidden">
                      <img 
                        src={item.imageUrl} 
                        alt="Scanned leaf" 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${
                        item.result.toLowerCase() === 'healthy' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
                      }`}>
                        {item.result}
                      </div>
                    </div>
                    <div className="p-6">
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-sm font-black text-slate-800 tracking-tight">Diagnosis: {item.result}</span>
                        <span className="text-xs font-bold text-primary bg-primary/5 px-2 py-1 rounded-lg">{item.confidence} Match</span>
                      </div>
                      <p className="text-[10px] uppercase font-bold text-gray-400 tracking-widest bg-gray-50 p-2 rounded-xl">
                        Scanned: {new Date(item.date).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default UserDashboard;
