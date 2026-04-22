import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Leaf, ShieldCheck, Zap, HelpCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { api } from '../services/api';

const LandingPage = () => {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPricing = async () => {
      try {
        const data = await api.getPricing();
        // Map dynamic data to Landing Page format
        const mapped = data.map((p, idx) => ({
          name: p.package_name.charAt(0).toUpperCase() + p.package_name.slice(1) + (p.package_name === 'free' ? ' Trial' : ' Package'),
          price: p.price == 0 ? "$0" : `$${p.price}`,
          duration: p.package_name === 'free' ? "21 days" : "per month",
          features: p.features,
          buttonColor: p.package_name === 'free' ? "btn-secondary" : "btn-primary",
          delay: 0.1 * (idx + 1),
          popular: p.package_name === 'silver'
        }));
        setPackages(mapped);
      } catch (err) {
        console.error("Failed to load dynamic pricing:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchPricing();
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Navigation */}
      <nav className="flex items-center justify-between px-8 py-6 bg-white/50 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center space-x-2">
          <Leaf className="text-primary h-8 w-8" />
          <span className="text-2xl font-bold text-dark italic">TomatoCare</span>
        </div>
        <div className="hidden md:flex items-center space-x-8">
          <Link to="/login" className="text-dark font-medium hover:text-primary transition-colors">Sign In</Link>
          <Link to="/register" className="btn-primary">Sign Up</Link>
          <button className="flex items-center space-x-1 text-gray-500 hover:text-primary transition-colors">
            <HelpCircle size={20} />
            <span>Help</span>
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="relative px-8 py-24 flex flex-col items-center text-center bg-gradient-to-b from-green-50 to-white overflow-hidden">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl"
        >
          <h1 className="text-5xl md:text-7xl font-extrabold text-dark leading-tight mb-6">
            Grow Better <span className="text-primary italic">Tomatoes</span>
          </h1>
          <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed">
            Designed to help you monitor your tomato fruit crop and to aid in producing a great yield against early blight with AI-powered detection.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="btn-primary text-lg px-10 py-4 shadow-xl shadow-primary/20">Get Started Free</Link>
            <a href="#pricing" className="btn-secondary text-lg px-10 py-4">View Packages</a>
          </div>
        </motion.div>
        
        {/* Decorative elements */}
        <div className="absolute top-20 -left-20 w-64 h-64 bg-primary/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-10 -right-10 w-80 h-80 bg-red-100 rounded-full blur-3xl animate-pulse delay-700"></div>
      </header>

      {/* Features Brief */}
      <section className="py-20 px-8 bg-white">
        <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-12">
          <div className="flex flex-col items-center text-center p-6">
            <div className="w-16 h-16 bg-green-100 text-primary rounded-2xl flex items-center justify-center mb-6">
              <ShieldCheck size={32} />
            </div>
            <h3 className="text-xl font-bold mb-4">AI Detection</h3>
            <p className="text-gray-600">Advanced models trained on thousands of plant images to detect blight early.</p>
          </div>
          <div className="flex flex-col items-center text-center p-6">
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-2xl flex items-center justify-center mb-6">
              <Zap size={32} />
            </div>
            <h3 className="text-xl font-bold mb-4">Instant Results</h3>
            <p className="text-gray-600">Get classification results in seconds after uploading your fruit images.</p>
          </div>
          <div className="flex flex-col items-center text-center p-6">
            <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-6">
              <CheckCircle2 size={32} />
            </div>
            <h3 className="text-xl font-bold mb-4">Cure Plans</h3>
            <p className="text-gray-600">Gold users get detailed treatment plans and chemical recommendations.</p>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-dark mb-4">Choose Your Plan</h2>
            <p className="text-gray-600 max-w-xl mx-auto">Unlock more features to ensure the health of your crop and increase your yield.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 items-start">
            {loading ? (
              <div className="col-span-3 flex justify-center py-12">
                 <Loader2 className="animate-spin text-primary h-12 w-12" />
              </div>
            ) : packages.map((pkg, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: pkg.delay }}
                viewport={{ once: true }}
                className={`card relative overflow-hidden ${pkg.popular ? 'border-primary ring-2 ring-primary ring-opacity-20 scale-105 z-10' : ''}`}
              >
                {pkg.popular && (
                  <div className="absolute top-0 right-0 bg-primary text-white text-xs font-bold px-4 py-1 rounded-bl-lg uppercase tracking-wider">
                    Most Popular
                  </div>
                )}
                <h3 className="text-2xl font-bold mb-2">{pkg.name}</h3>
                <div className="flex items-baseline mb-6">
                  <span className="text-4xl font-extrabold">{pkg.price}</span>
                  <span className="text-gray-500 ml-2">{pkg.duration}</span>
                </div>
                <ul className="space-y-4 mb-8">
                  {pkg.features.map((feature, fIdx) => (
                    <li key={fIdx} className="flex items-start">
                      <CheckCircle2 size={18} className="text-primary mt-1 mr-3 flex-shrink-0" />
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Link to="/register" className={`w-full text-center block ${pkg.buttonColor} py-3 font-bold`}>
                  Choose {pkg.name}
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-dark text-white py-12 px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center space-y-6 md:space-y-0">
          <div className="flex items-center space-x-2">
            <Leaf className="text-primary h-6 w-6" />
            <span className="text-xl font-bold italic">TomatoCare</span>
          </div>
          <p className="text-gray-400">© 2026 TomatoCare. Helping farmers succeed.</p>
          <div className="flex space-x-6">
            <a href="#" className="hover:text-primary transition-colors">Privacy</a>
            <a href="#" className="hover:text-primary transition-colors">Terms</a>
            <a href="#" className="hover:text-primary transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
