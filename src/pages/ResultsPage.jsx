import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Share2, CheckCircle, AlertTriangle, Printer, Microscope, Pill } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

const ResultsPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchResults = async () => {
      if (!id || id === 'undefined') {
        setLoading(false);
        return;
      }
      
      try {
        const data = await api.getResults(id, user?.package);
        setResult(data);
      } catch (error) {
        console.error("Failed to fetch results", error);
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, [id, user]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-4"></div>
        <p className="text-gray-500 font-medium">Processing your results...</p>
      </div>
    );
  }

  const isHealthy = result.status === "Healthy";

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <button onClick={() => navigate('/home')} className="flex items-center text-gray-600 hover:text-primary transition-all duration-300 font-medium group">
          <ArrowLeft size={20} className="mr-2 group-hover:-translate-x-1 transition-transform" />
          Back to Dashboard
        </button>
        <div className="flex items-center space-x-3">
          <button className="p-2 text-gray-400 hover:text-primary transition-colors"><Share2 size={20} /></button>
          <button className="p-2 text-gray-400 hover:text-primary transition-colors"><Printer size={20} /></button>
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-6 py-12">
        <div className="flex flex-col md:flex-row gap-8 items-start animate-in fade-in slide-in-from-bottom-10 duration-700">
          {/* Image Preview */}
          <div className="w-full md:w-1/2 space-y-4">
            <div className="bg-white p-2 rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-gray-100 overflow-hidden hover:scale-[1.02] transition-transform duration-500">
              <img src={result.imageUrl} alt="Detection" className="w-full aspect-square object-cover rounded-[2rem]" />
            </div>
            <div className="flex items-center justify-center p-4 bg-white/60 backdrop-blur-md rounded-2xl border border-gray-100 text-xs text-gray-400 shadow-sm">
              <Microscope size={14} className="mr-2" />
              Analyzed on: {new Date().toLocaleString()}
            </div>
          </div>

          {/* Classification Info */}
          <div className="w-full md:w-1/2 space-y-6">
            <div className={`p-8 rounded-[2.5rem] border-2 shadow-2xl transition-all duration-700 relative overflow-hidden ${
              isHealthy ? 'bg-green-50 border-green-100 shadow-green-200/50' : 'bg-red-50 border-red-100 shadow-red-200/50'
            }`}>
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 animate-pulse" />
              <div className="flex items-center space-x-3 mb-4 relative z-10">
                {isHealthy ? (
                  <CheckCircle className="text-primary animate-bounce" size={28} />
                ) : (
                  <AlertTriangle className="text-red-500 animate-pulse" size={28} />
                )}
                <span className={`font-black uppercase tracking-widest text-xs ${isHealthy ? 'text-primary' : 'text-red-500'}`}>
                  Diagnostic Result
                </span>
              </div>
              <h1 className={`text-5xl font-black text-gray-900 leading-tight relative z-10 ${isHealthy ? 'animate-pulse' : ''}`}>
                {result.status}
              </h1>
            </div>

            {/* Premium Gated Content */}
            <div className="animate-in fade-in slide-in-from-right-10 duration-700 delay-300 fill-mode-both">
              {user?.package === 'gold' ? (
                <div className="space-y-6">
                  <div className="bg-white p-8 rounded-[2rem] shadow-xl border border-gray-100 hover:shadow-2xl transition-shadow duration-300">
                    <h3 className="text-xl font-bold mb-4 flex items-center">
                      <Pill className="text-primary mr-2" />
                      Treatment Plan
                    </h3>
                    <p className="text-gray-600 leading-relaxed mb-6">
                      {result.treatment}
                    </p>
                    
                    <h4 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">Recommended Chemicals</h4>
                    <div className="flex flex-wrap gap-3">
                      {result.chemicals?.map((chem, idx) => (
                        <span key={idx} className="px-5 py-2.5 bg-green-50 text-green-700 rounded-2xl text-sm font-bold border border-green-100 hover:bg-green-100 transition-colors cursor-default">
                          {chem}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ) : user?.package === 'silver' ? (
              <div className="bg-white p-8 rounded-3xl border border-gray-100 text-center">
                <p className="text-gray-500 mb-6">Silver users only see health status. Upgrade to Gold to unlock treatment plans and chemical lists.</p>
                <Link to="/dashboard" className="btn-primary block w-full py-3">Upgrade to Gold</Link>
              </div>
            ) : (
              <div className="bg-gradient-to-br from-yellow-50 to-orange-50 p-8 rounded-3xl border border-orange-100">
                <h3 className="font-bold text-orange-900 mb-2">Unlock In-Depth Analysis</h3>
                <p className="text-orange-800/70 text-sm mb-6">Your trial version only shows basic detection. Get professional treatment advice with our premium packages.</p>
                <Link to="/" className="bg-orange-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-orange-700 transition-colors block text-center">View Pricing</Link>
              </div>
            )}
          </div>

          {/* Common Info */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-2xl border border-gray-100">
                <p className="text-xs text-gray-400 uppercase font-bold mb-1">Confidence</p>
                <p className="text-xl font-bold text-gray-900">{result.confidence || 'N/A'}</p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-gray-100">
                <p className="text-xs text-gray-400 uppercase font-bold mb-1">Severity</p>
                <p className="text-xl font-bold text-gray-900">{isHealthy ? 'Low' : 'Moderate'}</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ResultsPage;
