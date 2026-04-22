import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Leaf, Phone, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

const PaymentPage = () => {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Get the package they WANT to buy, or default to silver
  const targetPackage = location.state?.targetPackage || 'silver';

  const [msisdn, setMsisdn] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchingPrice, setFetchingPrice] = useState(true);
  const [planPrice, setPlanPrice] = useState(null);
  const [paymentInitiated, setPaymentInitiated] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('pending'); // pending, processing, completed

  useEffect(() => {
    const fetchPrice = async () => {
      try {
        const pricing = await api.getPricing();
        const plan = pricing.find(p => p.package_name.toLowerCase() === targetPackage.toLowerCase());
        if (plan) {
          setPlanPrice(plan.price);
        }
      } catch (err) {
        console.error("Failed to fetch price:", err);
      } finally {
        setFetchingPrice(false);
      }
    };
    fetchPrice();
  }, [targetPackage]);

  const handlePayment = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (!msisdn.startsWith('07')) {
        throw new Error('Please enter a valid EcoCash number starting with 07');
      }

      await api.initiatePayment(user.id, msisdn, targetPackage);
      setPaymentInitiated(true);
      setStatus('processing');
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  // Polling for payment status
  useEffect(() => {
    let interval;
    if (paymentInitiated && status === 'processing') {
      interval = setInterval(async () => {
        try {
          const data = await api.getPaymentStatus(user.id);
          if (data.payment_status === 'completed') {
            setStatus('completed');
            clearInterval(interval);
            
            // Update local user state with the latest info from the server (including new package)
            login({ ...user, ...data, paymentStatus: data.payment_status });
            
            // Redirect after a 10 second delay as requested
            setTimeout(() => {
              navigate('/dashboard');
            }, 10000);
          }
        } catch (err) {
          console.error('Polling error:', err);
        }
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [paymentInitiated, status, user, login, navigate]);

  if (status === 'completed') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="flex justify-center">
            <CheckCircle2 className="h-20 w-20 text-primary animate-bounce" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900">Payment Confirmed!</h2>
          <p className="text-gray-600 italic">Welcome to the {targetPackage} tier. Your account is being provisioned. Please wait about 10 seconds as we redirect you...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-white p-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="inline-flex items-center space-x-2 mb-4">
            <Leaf className="text-primary h-10 w-10" />
            <span className="text-3xl font-bold text-dark italic">TomatoCare</span>
          </div>
          <div className="flex justify-center mb-6">
            <img 
              src="/ecocash_logo.png" 
              alt="EcoCash" 
              className="h-20 w-20 rounded-2xl shadow-lg border border-gray-100"
            />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Complete Your Subscription</h2>
          <p className="text-gray-600 mt-2">Activate your {targetPackage} plan via EcoCash</p>
        </div>

        <div className="card shadow-2xl p-8 bg-white rounded-3xl border border-gray-100">
          {!paymentInitiated ? (
            <form onSubmit={handlePayment} className="space-y-6">
              {error && (
                <div className="p-3 bg-red-50 border border-red-100 text-red-600 rounded-xl text-sm flex items-center">
                  <AlertCircle className="h-4 w-4 mr-2" />
                  {error}
                </div>
              )}

              <div className="bg-primary/5 p-4 rounded-2xl border border-primary/10">
                <div className="flex justify-between items-center text-primary">
                  <span className="font-semibold uppercase text-xs tracking-wider">Package Price</span>
                  {fetchingPrice ? (
                    <Loader2 className="animate-spin h-4 w-4" />
                  ) : (
                    <span className="text-2xl font-bold">${parseFloat(planPrice || 0).toFixed(2)}</span>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">EcoCash Mobile Number</label>
                <div className="relative">
                  <Phone className="absolute left-4 top-3.5 text-gray-400 h-5 w-5" />
                  <input 
                    type="text" 
                    placeholder="0771234567"
                    value={msisdn}
                    onChange={(e) => setMsisdn(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 border border-gray-100 bg-gray-50 rounded-2xl focus:ring-2 focus:ring-primary focus:bg-white outline-none transition-all"
                    required
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={loading || fetchingPrice}
                className="w-full btn-primary py-4 rounded-2xl flex items-center justify-center font-bold text-lg shadow-xl shadow-primary/20"
              >
                {loading ? <Loader2 className="animate-spin mr-2" /> : 'Pay Now'}
              </button>
            </form>
          ) : (
            <div className="text-center space-y-6 py-4">
              <div className="relative flex justify-center">
                <div className="absolute inset-0 animate-ping bg-primary/20 rounded-full h-20 w-20 mx-auto"></div>
                <Loader2 className="h-20 w-20 text-primary animate-spin relative" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Waiting for Confirmation</h3>
                <p className="text-gray-600 text-sm">Please check your phone for the EcoCash USSD prompt and enter your PIN.</p>
              </div>
              <div className="text-xs text-gray-400 font-mono bg-gray-50 p-2 rounded-lg">
                Polling for transaction status...
              </div>
            </div>
          )}
        </div>
        
        <p className="text-center mt-8 text-gray-400 text-xs uppercase tracking-widest font-semibold">
          Secure Payment via EcoCash Gateway
        </p>
      </div>
    </div>
  );
};

export default PaymentPage;
