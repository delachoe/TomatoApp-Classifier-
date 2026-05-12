import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Upload, X, Camera, Image as ImageIcon, Loader2, User as UserIcon, LogOut, AlertTriangle, Search, HelpCircle, Mail, ChevronRight, Bot } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

const UserHome = () => {
  const { user, logout } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadStep, setUploadStep] = useState("validating"); // validating, analyzing
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const navigate = useNavigate();

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleImageSelect(e.dataTransfer.files[0]);
    }
  };

  const handleImageSelect = (file) => {
    if (!file) return;
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setSelectedImage(e.target.result);
    reader.readAsDataURL(file);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    
    setUploading(true);
    setUploadStep("identifying");
    
    try {
      const formData = new FormData();
      formData.append('image', selectedFile);
      formData.append('userId', user.id);

      const result = await api.uploadImage(formData);
      
      // If we got here, it passed validation
      setUploadStep("analyzing");
      await new Promise(resolve => setTimeout(resolve, 600));
      
      if (result && result.id) {
        navigate(`/results/${result.id}`);
      } else {
        throw new Error(result?.message || "Classification completed but no result ID was returned.");
      }
    } catch (error) {
      console.error("Upload failed", error);
      
      // 🟢 FIX: Handle 400 validation errors from fetch-based API
      // Our API service throws Error(data.message) for non-ok responses.
      // We check for keywords that indicate a tomato validator rejection.
      const isValidationError = error.message.toLowerCase().includes("tomato") || 
                              error.message.toLowerCase().includes("crop") ||
                              error.message.toLowerCase().includes("detected");

      if (isValidationError) {
        setErrorMessage(error.message);
        setIsModalOpen(false); // Close upload modal
        setShowErrorModal(true); // Show error modal
      } else {
        alert(error.message || "Classification failed. Please ensure the server is running.");
      }
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center space-x-2">
          <div className="bg-primary p-1.5 rounded-lg">
            <Camera className="text-white h-5 w-5" />
          </div>
          <span className="text-xl font-bold text-dark italic">TomatoCare</span>
        </div>
        
        <div className="flex items-center space-x-4">
          <Link to="/dashboard" className="flex items-center space-x-2 group">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-gray-900 leading-tight">{user?.name}</p>
              <p className="text-xs text-primary font-medium capitalize">{user?.package} Plan</p>
            </div>
            <div className="h-10 w-10 bg-green-100 rounded-full flex items-center justify-center border-2 border-white shadow-sm ring-1 ring-green-200 group-hover:bg-primary group-hover:text-white transition-all">
              <UserIcon size={20} />
            </div>
          </Link>
          <button 
            onClick={() => setShowHelpModal(true)}
            className="p-2 text-gray-400 hover:text-primary transition-colors"
            title="Application Help"
          >
            <HelpCircle size={20} />
          </button>
          <button 
            onClick={logout}
            className="p-2 text-gray-400 hover:text-red-500 transition-colors"
            title="Logout"
          >
            <LogOut size={20} />
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-8 max-w-4xl mx-auto w-full">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-4">Diagnostic Center</h1>
          <p className="text-lg text-gray-600">Upload a photo of your tomato fruit to identify diseases instantly.</p>
        </div>

        {/* Upload Trigger Card */}
        <button 
          onClick={() => setIsModalOpen(true)}
          className="group w-full max-w-md bg-white border-2 border-dashed border-gray-200 hover:border-primary rounded-3xl p-12 flex flex-col items-center justify-center transition-all duration-300 hover:shadow-2xl hover:shadow-primary/5 hover:-translate-y-1"
        >
          <div className="w-20 h-20 bg-green-50 text-primary rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            <Upload size={32} />
          </div>
          <span className="text-xl font-bold text-gray-800 mb-2">Identify Now</span>
          <span className="text-gray-500">Click to upload or drag & drop</span>
        </button>

        {/* Quick Tips */}
        <div className="mt-20 w-full grid md:grid-cols-3 gap-6">
          <div className="bg-white p-4 rounded-xl border border-gray-100 flex items-start space-x-3">
            <div className="bg-blue-50 p-2 rounded-lg text-blue-500 flex-shrink-0">
              <ImageIcon size={18} />
            </div>
            <div>
              <p className="text-sm font-bold">Clear Photos</p>
              <p className="text-xs text-gray-500">Ensure the fruit is in focus and well lit.</p>
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-gray-100 flex items-start space-x-3">
            <div className="bg-orange-50 p-2 rounded-lg text-orange-500 flex-shrink-0">
              <Camera size={18} />
            </div>
            <div>
              <p className="text-sm font-bold">Close-up View</p>
              <p className="text-xs text-gray-500">Photograph individual fruits for accuracy.</p>
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-gray-100 flex items-start space-x-3">
            <div className="bg-red-50 p-2 rounded-lg text-red-500 flex-shrink-0">
              <LogOut size={18} className="rotate-180" />
            </div>
            <div>
              <p className="text-sm font-bold">Instant Cures</p>
              <p className="text-xs text-gray-500">Gold users get immediate treatment plans.</p>
            </div>
          </div>
        </div>
      </main>

      {/* Upload Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-xl rounded-3xl overflow-hidden shadow-2xl relative animate-in zoom-in-95 duration-300">
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-dark transition-colors"
            >
              <X size={24} />
            </button>

            <div className="p-8">
              <h2 className="text-2xl font-bold mb-6">Upload Image</h2>
              
              {!selectedImage ? (
                <div 
                  className={`border-4 border-dashed rounded-3xl p-12 flex flex-col items-center transition-colors ${dragActive ? 'border-primary bg-primary/5' : 'border-gray-100 bg-gray-50'}`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                >
                  <Upload size={48} className="text-gray-300 mb-6" />
                  <p className="text-lg font-medium text-gray-600 mb-4">Drag and drop your fruit photo here</p>
                  <label className="btn-primary cursor-pointer px-8">
                    Browse Files
                    <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageSelect(e.target.files[0])} />
                  </label>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="relative aspect-video rounded-3xl overflow-hidden bg-gray-100 border border-gray-200">
                    <img src={selectedImage} alt="Selected" className="w-full h-full object-contain" />
                    <button 
                      onClick={() => {
                        setSelectedImage(null);
                        setSelectedFile(null);
                      }}
                      className="absolute top-4 right-4 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 shadow-lg"
                    >
                      <X size={16} />
                    </button>
                  </div>
                  
                  <button 
                    onClick={handleUpload}
                    disabled={uploading}
                    className="w-full btn-primary py-4 flex items-center justify-center text-lg shadow-xl shadow-primary/20"
                  >
                    {uploading ? (
                      <>
                        <Loader2 className="animate-spin mr-2" />
                        {uploadStep === "identifying" ? "Identifying Crop..." : "Analyzing Health..."}
                      </>
                    ) : (
                      'Analyze Image'
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {/* Error Modal (Non-Tomato Detected) */}
      {showErrorModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md rounded-[32px] overflow-hidden shadow-2xl relative animate-in zoom-in-95 duration-300 border border-red-50">
            <div className="p-8 flex flex-col items-center text-center">
              <div className="w-24 h-24 bg-red-50 rounded-3xl flex items-center justify-center mb-6 relative">
                <Search size={40} className="text-red-200" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                  <AlertTriangle size={48} className="text-red-500" />
                </div>
              </div>
              
              <h2 className="text-2xl font-black text-gray-900 mb-2">Invalid Image Detected</h2>
              <p className="text-gray-500 mb-8 leading-relaxed">
                {errorMessage || "This image does not appear to contain a tomato crop. Please provide a clear photo of your plant for an accurate diagnosis."}
              </p>
              
              <div className="w-full flex flex-col space-y-3">
                <button 
                  onClick={() => {
                    setShowErrorModal(false);
                    setIsModalOpen(true);
                    setSelectedImage(null);
                    setSelectedFile(null);
                  }}
                  className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-4 rounded-2xl shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] active:scale-95"
                >
                  Scan Again
                </button>
                <button 
                  onClick={() => setShowErrorModal(false)}
                  className="w-full bg-gray-50 hover:bg-gray-100 text-gray-500 font-bold py-4 rounded-2xl transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Help Modal */}
      {showHelpModal && (
        <div 
          className="fixed inset-0 flex items-center justify-center p-4 backdrop-blur-sm"
          style={{ backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 9999 }}
        >
          <div className="bg-white w-full max-w-lg rounded-[32px] overflow-hidden shadow-2xl relative">
            <div className="bg-primary p-6 text-white flex justify-between items-center">
              <div className="flex items-center space-x-3">
                <HelpCircle size={24} />
                <h2 className="text-xl font-bold">App Navigation Guide</h2>
              </div>
              <button onClick={() => setShowHelpModal(false)} className="hover:bg-white/20 p-2 rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-8">
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="bg-green-50 p-3 rounded-2xl text-primary">
                    <Camera size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">Diagnosis Center</h4>
                    <p className="text-sm text-gray-500">The main page allows you to upload photos of tomato crops for instant disease detection.</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="bg-blue-50 p-3 rounded-2xl text-blue-500">
                    <UserIcon size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">User Dashboard</h4>
                    <p className="text-sm text-gray-500">Click your profile avatar to view scan history, usage statistics, and upgrade your plan.</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="bg-purple-50 p-3 rounded-2xl text-purple-500">
                    <Bot size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">Virtual Assistant</h4>
                    <p className="text-sm text-gray-500">Use the floating robot icon at the bottom right to chat with our AI for tomato care tips.</p>
                  </div>
                </div>

                <div className="pt-6 border-t border-gray-100">
                  <p className="text-sm text-gray-600 mb-4 font-medium italic">Have more questions or need technical support?</p>
                  <a 
                    href="mailto:grantmatonhodze4@gmail.com" 
                    className="flex items-center justify-between w-full p-4 bg-gray-50 hover:bg-gray-100 rounded-2xl transition-all group"
                  >
                    <div className="flex items-center space-x-3">
                      <Mail size={18} className="text-primary" />
                      <span className="text-sm font-bold text-gray-800">grantmatonhodze4@gmail.com</span>
                    </div>
                    <ChevronRight size={16} className="text-gray-400 group-hover:translate-x-1 transition-transform" />
                  </a>
                </div>
              </div>
              
              <button 
                onClick={() => setShowHelpModal(false)}
                className="w-full mt-8 bg-primary hover:bg-primary-dark text-white font-bold py-4 rounded-2xl transition-all"
              >
                Got it, thanks!
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserHome;
