import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Leaf, User, Mail, Lock, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

const RegisterPage = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'user', package: 'free' });
  const [loading, setLoading] = useState(false);
  const [fetchingPricing, setFetchingPricing] = useState(true);
  const [error, setError] = useState('');
  const [packages, setPackages] = useState([]);
  const { login } = useAuth();

  useEffect(() => {
    const fetchPricing = async () => {
      try {
        const data = await api.getPricing();
        const mapped = data.map(p => ({
          id: p.package_name,
          name: p.package_name.charAt(0).toUpperCase() + p.package_name.slice(1),
          price: parseFloat(p.price).toFixed(2),
          features: p.features
        }));
        setPackages(mapped);
      } catch (err) {
        console.error("Failed to load pricing:", err);
      } finally {
        setFetchingPricing(false);
      }
    };
    fetchPricing();
  }, []);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      if (!formData.name || !formData.email || !formData.password) throw new Error('Please fill in all fields');
      if (!isPassFullyValid) throw new Error('Password does not meet complexity requirements');
      
      const user = await api.register(formData.name, formData.email, formData.password, formData.package);
      if (user.status === 'error') throw new Error(user.message);
      
      login(user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-green-50 to-white">
      <div className="max-w-xl w-full">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center space-x-2 mb-4">
            <Leaf className="text-primary h-10 w-10" />
            <span className="text-3xl font-bold text-dark italic">TomatoCare</span>
          </Link>
          <h2 className="text-2xl font-bold text-gray-900">Create Account</h2>
          <p className="text-gray-600 mt-2">Join thousands of farmers protecting their fruits</p>
        </div>

        <div className="card shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-100 border border-red-200 text-red-600 rounded-lg text-sm">
                {error}
              </div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-gray-700">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 text-gray-400 h-5 w-5" />
                    <input 
                      type="text" 
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                      placeholder="John Doe"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-semibold text-gray-700">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 text-gray-400 h-5 w-5" />
                    <input 
                      type="email" 
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                      placeholder="name@example.com"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-semibold text-gray-700">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 text-gray-400 h-5 w-5" />
                    <input 
                      type="password" 
                      value={formData.password}
                      onChange={(e) => setFormData({...formData, password: e.target.value})}
                      className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all ${
                        formData.password && !isPassFullyValid ? 'border-red-200 bg-red-50' : 'border-gray-200'
                      }`}
                      placeholder="••••••••"
                      required
                    />
                  </div>
                  
                  {/* Password Strength Indicator */}
                  {formData.password && (
                    <div className="pt-2 grid grid-cols-2 gap-2">
                       {[
                         { label: '6+ Chars', met: passValid.length },
                         { label: 'Uppercase', met: passValid.upper },
                         { label: 'Lowercase', met: passValid.lower },
                         { label: 'Number', met: passValid.number },
                         { label: 'Symbol', met: passValid.symbol },
                       ].map(req => (
                         <div key={req.label} className="flex items-center space-x-1">
                            <div className={`w-1.5 h-1.5 rounded-full ${req.met ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                            <span className={`text-[10px] font-bold ${req.met ? 'text-green-600' : 'text-gray-400'}`}>{req.label}</span>
                         </div>
                       ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-sm font-semibold text-gray-700">Select Package</label>
                <div className="space-y-2">
                  {fetchingPricing ? (
                    <div className="py-12 flex justify-center"><Loader2 className="animate-spin text-primary" /></div>
                  ) : packages.map((pkg) => (
                    <div 
                      key={pkg.id}
                      onClick={() => setFormData({...formData, package: pkg.id})}
                      className={`p-3 border-2 rounded-xl cursor-pointer transition-all ${
                        formData.package === pkg.id 
                          ? 'border-primary bg-green-50' 
                          : 'border-gray-100 hover:border-gray-200'
                      }`}
                    >
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-bold text-gray-900">{pkg.name}</span>
                        <span className="text-primary font-bold">${pkg.price}/mo</span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {pkg.features.map(f => (
                          <span key={f} className="text-[10px] bg-white px-2 py-0.5 rounded-full border border-gray-100 text-gray-500">{f}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading || fetchingPricing}
              className="w-full btn-primary py-4 flex items-center justify-center shadow-lg shadow-primary/20 mt-4"
            >
              {loading ? <Loader2 className="animate-spin mr-2" /> : `Start with ${formData.package.charAt(0).toUpperCase() + formData.package.slice(1)} Plan`}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-gray-100 text-center">
            <p className="text-gray-600">
              Already have an account? <Link to="/login" className="text-primary font-bold hover:underline">Sign In</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
