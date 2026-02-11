
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Sun, 
  Moon, 
  Wrench, 
  Search, 
  ArrowLeft,
  LogOut,
  UserCircle,
  X
} from 'lucide-react';
import { TOOLS, CATEGORIES } from './constants';
import { Category } from './types';
import InterestCalculator from './components/InterestCalculator';
import SipCalculator from './components/SipCalculator';
import EmiCalculator from './components/EmiCalculator';
import PercentageCalculator from './components/PercentageCalculator';
import ImageResizer from './components/ImageResizer';
import PdfMerge from './components/PdfMerge';
import PdfToImage from './components/PdfToImage';
import ImageToPdf from './components/ImageToPdf';
import TextCounter from './components/TextCounter';
import JsonFormatter from './components/JsonFormatter';
import UrlShortener from './components/UrlShortener';
import UnitConverter from './components/UnitConverter';
import InvoiceGenerator from './components/InvoiceGenerator';
import MathFormulas from './components/MathFormulas';
import ProfileSettings from './components/ProfileSettings';

const App: React.FC = () => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [activeCategory, setActiveCategory] = useState<Category>('Sabhi');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedToolId, setSelectedToolId] = useState<string | null>(null);
  const [user, setUser] = useState<{ name: string; email: string; photo: string } | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem('protools_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }

    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const handleGoogleLogin = () => {
    // Simulated Google Login Logic
    const mockUser = {
      name: 'Aditya Raj',
      email: 'aditya.raj@gmail.com',
      photo: 'https://ui-avatars.com/api/?name=Aditya+Raj&background=4285F4&color=fff'
    };
    setUser(mockUser);
    localStorage.setItem('protools_user', JSON.stringify(mockUser));
    setShowLoginModal(false);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('protools_user');
    setSelectedToolId(null);
  };

  const filteredTools = useMemo(() => {
    return TOOLS.filter(tool => {
      const matchesCategory = activeCategory === 'Sabhi' || tool.category === activeCategory;
      const matchesSearch = tool.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          tool.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  const getToolCount = (catName: string) => {
    if (catName === 'Sabhi') return TOOLS.length;
    return TOOLS.filter(t => t.category === catName).length;
  };

  const renderToolContent = () => {
    if (selectedToolId === 'profile') {
      return <ProfileSettings user={user} onUpdateUser={(u) => { setUser(u); localStorage.setItem('protools_user', JSON.stringify(u)); }} />;
    }

    switch (selectedToolId) {
      case 'interest-calculator': return <InterestCalculator />;
      case 'sip-calculator': return <SipCalculator />;
      case 'emi-calculator': return <EmiCalculator />;
      case 'percentage-calculator': return <PercentageCalculator />;
      case 'image-resizer': return <ImageResizer />;
      case 'pdf-merge': return <PdfMerge />;
      case 'pdf-to-image': return <PdfToImage />;
      case 'image-to-pdf': return <ImageToPdf />;
      case 'text-counter': return <TextCounter />;
      case 'json-formatter': return <JsonFormatter />;
      case 'url-shortener': return <UrlShortener />;
      case 'unit-converter': return <UnitConverter />;
      case 'invoice-generator': return <InvoiceGenerator user={user} onLoginRequest={() => setShowLoginModal(true)} />;
      case 'math-formulas': return <MathFormulas />;
      default: return null;
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-200 ${isDarkMode ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'}`}>
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 print:hidden">
        <div className="max-w-7xl mx-auto px-4 h-16 flex justify-between items-center">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setSelectedToolId(null)}>
            <div className="bg-blue-600 p-2 rounded-xl text-white shadow-lg shadow-blue-600/20">
              <Wrench className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-black text-blue-900 dark:text-white tracking-tighter">ProTools</h1>
          </div>
          
          <div className="flex items-center gap-4">
            {!user ? (
              <button 
                onClick={() => setShowLoginModal(true)}
                className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg hover:bg-blue-700 transition-all"
              >
                Login
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setSelectedToolId('profile')}
                  className="flex items-center gap-2 pl-3 pr-1 py-1 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-blue-400 transition-all shadow-sm"
                >
                  <div className="flex flex-col items-end hidden sm:flex">
                    <span className="text-[10px] font-bold text-slate-700 dark:text-slate-200 leading-none">{user.name}</span>
                    <span className="text-[8px] font-black text-blue-500 uppercase leading-none mt-1 tracking-tighter">Settings</span>
                  </div>
                  <img src={user.photo} className="w-8 h-8 rounded-xl border-2 border-white dark:border-slate-700 shadow-sm" alt="Avatar" />
                </button>
                <button onClick={handleLogout} className="p-2 text-slate-400 hover:text-red-500 transition-colors">
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}
            <button onClick={() => setIsDarkMode(!isDarkMode)} className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:scale-110 transition-transform">
              {isDarkMode ? <Sun className="w-5 h-5 text-orange-400" /> : <Moon className="w-5 h-5 text-slate-600" />}
            </button>
          </div>
        </div>
      </header>

      {/* Google Login Simulation Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 z-[100] bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-sm overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="p-8 text-center">
              <div className="flex justify-center mb-6">
                 <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center">
                   <img src="https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_Logo.svg" className="w-8 h-8" alt="Google" />
                 </div>
              </div>
              <h3 className="text-xl font-black text-slate-900 mb-2">Google Se Login Karein</h3>
              <p className="text-xs font-medium text-slate-400 mb-8 uppercase tracking-widest">Apne tools aur invoices sync rakhein</p>
              
              <button 
                onClick={handleGoogleLogin}
                className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-white border-2 border-slate-100 rounded-2xl hover:bg-slate-50 transition-all group"
              >
                <img src="https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_Logo.svg" className="w-5 h-5" alt="Google" />
                <span className="text-sm font-bold text-slate-700">Continue with Google</span>
              </button>
              
              <button 
                onClick={() => setShowLoginModal(false)}
                className="mt-6 text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] hover:text-slate-500"
              >
                Abhi Nahi (Skip)
              </button>
            </div>
          </div>
        </div>
      )}

      <main className={`max-w-7xl mx-auto px-4 py-8 ${selectedToolId === 'invoice-generator' ? 'print:p-0 print:m-0 print:max-w-none' : ''}`}>
        {!selectedToolId ? (
          <div className="animate-in fade-in duration-500">
            {/* SEARCH BOX */}
            <div className="mb-10 relative max-w-xl mx-auto">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input 
                type="text" 
                placeholder="Dhoondein (Byaj, Invoice, PDF, Jamin)..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-white dark:bg-slate-900 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-800 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all text-sm font-medium"
              />
            </div>

            {/* CATEGORY TABS */}
            <div className="flex gap-2 overflow-x-auto pb-8 no-scrollbar justify-start sm:justify-center px-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.name}
                  onClick={() => setActiveCategory(cat.name as Category)}
                  className={`px-5 py-3 rounded-2xl text-[11px] font-black uppercase transition-all border-2 whitespace-nowrap flex items-center gap-3 ${
                    activeCategory === cat.name
                      ? 'bg-slate-900 text-white border-slate-900 shadow-xl shadow-slate-900/20'
                      : 'bg-white dark:bg-slate-900 text-slate-400 border-transparent hover:border-slate-200 dark:hover:border-slate-700'
                  }`}
                >
                  {cat.icon}
                  {cat.label}
                  <span className={`px-2 py-0.5 rounded-lg text-[9px] ${activeCategory === cat.name ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}>
                    {getToolCount(cat.name)}
                  </span>
                </button>
              ))}
            </div>

            {/* TOOLS GRID */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 mt-4">
              {filteredTools.length > 0 ? filteredTools.map((tool) => (
                <div 
                  key={tool.id}
                  onClick={() => setSelectedToolId(tool.id)}
                  className="bg-white dark:bg-slate-900 p-6 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all cursor-pointer group relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 p-4 opacity-[0.05] group-hover:opacity-10 transition-opacity">
                    {tool.icon}
                  </div>
                  <div className="mb-6 w-12 h-12 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all">
                    {tool.icon}
                  </div>
                  <h3 className="font-black mb-2 group-hover:text-blue-600 transition-colors text-sm sm:text-base leading-tight uppercase tracking-tight">{tool.title}</h3>
                  <p className="text-[10px] font-bold text-slate-400 leading-relaxed line-clamp-2 uppercase tracking-tighter opacity-70">{tool.description}</p>
                </div>
              )) : (
                <div className="col-span-full py-20 text-center">
                  <p className="text-slate-400 font-black uppercase tracking-widest">Tool nahi mila. Kuch aur try karein.</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="flex justify-between items-center mb-10 print:hidden">
              <button onClick={() => setSelectedToolId(null)} className="flex items-center gap-2 text-slate-400 hover:text-blue-600 font-black uppercase text-[10px] tracking-widest bg-white dark:bg-slate-900 px-6 py-3 rounded-2xl shadow-sm border dark:border-slate-800">
                <ArrowLeft className="w-4 h-4" /> Wapas Jayein
              </button>
              {selectedToolId === 'profile' && <h2 className="text-xs font-black uppercase tracking-widest text-slate-400">Settings & Profile</h2>}
            </div>
            <div className="max-w-5xl mx-auto print:max-w-none">
              {renderToolContent()}
            </div>
          </div>
        )}
      </main>

      <footer className="py-12 text-center text-[10px] text-slate-300 font-black uppercase tracking-[0.5em] print:hidden opacity-50">
        PROTOOLS • DIGITAL SUITE • AR GROUP
      </footer>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        @media print {
          @page { size: A4; margin: 0; }
          body { background: white !important; margin: 0 !important; padding: 0 !important; }
          header, footer, button, .print\\:hidden { display: none !important; }
          main { padding: 0 !important; margin: 0 !important; max-width: none !important; }
        }
      `}</style>
    </div>
  );
};

export default App;
