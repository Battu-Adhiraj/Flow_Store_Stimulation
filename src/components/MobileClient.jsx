import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { inventory } from '../data/inventory';
import { 
  ShoppingBag, Wifi, Battery, Signal, Plus, Trash2, CreditCard, 
  CheckCircle, ShieldAlert, X, ChevronDown, Building2, Lock, ArrowLeft, Delete,
  Smartphone, MessageSquare, Camera, Chrome, Mail, Music, Map, Settings, ScanLine, Leaf, AlertTriangle, PlugZap, User
} from 'lucide-react';

const MobileClient = () => {
  const { 
    phase, setPhase, 
    wifiConnected, connectionStep, 
    startHandshake, 
    cart, addToCart, removeFromCart, 
    confirmPayment,
    triggerGateWalk,
    showRefusal, setShowRefusal, refusalType,
    sessionId, currentZone,
    batteryLevel, setBatteryLevel
  } = useStore();

  // Login / Auth State
  const [loginStep, setLoginStep] = useState('PHONE'); // PHONE | OTP
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [showNotification, setShowNotification] = useState(null); // { app: 'Messages', message: '...' }

  // UPI State
  const [showUpiModal, setShowUpiModal] = useState(false);
  const [upiStep, setUpiStep] = useState('SHEET'); // SHEET | PIN | PROCESSING | SUCCESS
  const [upiPin, setUpiPin] = useState('');
  const [currentTime, setCurrentTime] = useState('');
  
  // App State
  const [activeApp, setActiveApp] = useState(null); // 'MAIL' | 'MAPS' | 'CAMERA' | 'SETTINGS' | null
  
  // Scanning State
  const [scanningId, setScanningId] = useState(null);

  // IST Clock (12 Hour Format)
  useEffect(() => {
    const timer = setInterval(() => {
        const time = new Date().toLocaleTimeString('en-IN', {
            timeZone: 'Asia/Kolkata',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });
        setCurrentTime(time);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Battery Drain Simulation (1% every minute)
  useEffect(() => {
    const drain = setInterval(() => {
      setBatteryLevel(prev => Math.max(0, prev - 1));
    }, 60000); // 1 min
    return () => clearInterval(drain);
  }, []);

  // Reset Login State on Home
  useEffect(() => {
      if (phase === 'HOME') {
          setLoginStep('PHONE');
          setPhoneNumber('');
          setOtp('');
          setShowNotification(null);
      }
  }, [phase]);

  // Filter inventory based on current Zone
  const zoneProducts = inventory.filter(p => p.category === currentZone.id);
  const cartTotal = cart.reduce((acc, item) => acc + item.price, 0);

  // Scanning Handler
  const handleScan = (item) => {
    setScanningId(item.id);
    setTimeout(() => {
        addToCart(item);
        setScanningId(null);
    }, 1500); // 1.5s scanning simulation
  };

  // --- LOGIN LOGIC ---
  const handleKeypadInput = (val) => {
      if (loginStep === 'PHONE') {
          if (val === 'BACK') setPhoneNumber(prev => prev.slice(0, -1));
          else if (phoneNumber.length < 10) setPhoneNumber(prev => prev + val);
      } else if (loginStep === 'OTP') {
          // Manual entry support (though we auto-fill)
          if (val === 'BACK') setOtp(prev => prev.slice(0, -1));
          else if (otp.length < 4) setOtp(prev => prev + val);
      }
  };

  const handlePhoneSubmit = () => {
      if (phoneNumber.length < 10) return;
      setLoginStep('OTP');
      
      // Simulate OTP Receipt
      setTimeout(() => {
          const code = Math.floor(1000 + Math.random() * 9000).toString();
          
          // 1. Show Notification
          setShowNotification({
              app: 'Messages',
              title: 'Verification Code',
              message: `Your FlowStore OTP is ${code}. Do not share it.`
          });

          // 2. Auto-Fill "Magic" (Simulating Android Auto-OTP)
          setTimeout(() => {
              setOtp(code);
              // 3. Auto Submit
              setTimeout(() => {
                  setShowNotification(null);
                  setPhase('HANDSHAKE');
              }, 1200);
          }, 2000); // Wait 2s after notification to auto-fill

      }, 1500);
  };

  // --- UPI LOGIC ---
  const handlePinEntry = (digit) => {
    if (upiStep !== 'PIN') return;
    
    if (digit === 'BACK') {
        setUpiPin(prev => prev.slice(0, -1));
        return;
    }

    if (upiPin.length < 4) { // Standard 4-digit UPI PIN
      const newPin = upiPin + digit;
      setUpiPin(newPin);
      
      // Auto-submit on 4th digit
      if (newPin.length === 4) {
        setUpiStep('PROCESSING');
        setTimeout(() => {
          setUpiStep('SUCCESS');
          setTimeout(() => {
             // Close modal and call context confirm
             setShowUpiModal(false);
             confirmPayment();
             // Reset state
             setTimeout(() => {
                 setUpiPin('');
                 setUpiStep('SHEET');
             }, 500);
          }, 2500);
        }, 2000);
      }
    }
  };

  const openUpi = () => {
      setUpiStep('SHEET');
      setUpiPin('');
      setShowUpiModal(true);
  }

  // --- COMPONENTS ---

  const AppIcon = ({ icon: Icon, color, name, appId, onClick }) => (
    <div onClick={onClick || (() => setActiveApp(appId))} className="flex flex-col items-center gap-1.5 cursor-pointer group active:scale-90 transition-transform">
        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg ${color}`}>
            <Icon className="w-7 h-7" />
        </div>
        <span className="text-[10px] font-medium text-white drop-shadow-md">{name}</span>
    </div>
  );

  const DummyScreen = ({ title, icon: Icon, color }) => (
      <div className={`flex-1 flex flex-col ${color} relative`}>
          <div className="pt-12 px-4 pb-4 flex items-center gap-3 border-b border-black/5 bg-black/5 backdrop-blur-md z-10">
              <button onClick={() => setActiveApp(null)} className="p-2 -ml-2 rounded-full hover:bg-black/10">
                  <ArrowLeft className="w-6 h-6 text-black" />
              </button>
              <h2 className="text-xl font-bold text-black flex items-center gap-2">
                  <Icon className="w-6 h-6" /> {title}
              </h2>
          </div>
          <div className="flex-1 flex flex-col items-center justify-center p-8 opacity-50">
               <Icon className="w-24 h-24 text-black mb-4" />
               <p className="text-black font-medium text-center">This is a demo screen for {title}.</p>
               <div className="w-32 h-2 bg-black/10 rounded-full mt-8"></div>
               <div className="w-24 h-2 bg-black/10 rounded-full mt-2"></div>
          </div>
      </div>
  );

  const NotificationToast = ({ data }) => (
      <div className="absolute top-12 left-4 right-4 bg-white/95 backdrop-blur-md text-black p-3.5 rounded-2xl shadow-2xl z-[120] animate-in slide-in-from-top-4 duration-500 flex items-start gap-3 border border-black/5 cursor-pointer" onClick={() => setShowNotification(null)}>
          <div className="w-9 h-9 bg-green-500 rounded-xl flex items-center justify-center text-white shrink-0 shadow-sm">
              <MessageSquare className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0 pt-0.5">
              <div className="flex justify-between items-baseline mb-0.5">
                  <h4 className="font-bold text-[10px] uppercase tracking-wide opacity-60 text-black">{data.app}</h4>
                  <span className="text-[10px] opacity-40 font-medium">now</span>
              </div>
              <p className="font-bold text-xs text-black/90">{data.title}</p>
              <p className="text-xs text-black/70 truncate">{data.message}</p>
          </div>
      </div>
  );

  const Keypad = ({ onInput, show }) => {
      if (!show) return null;
      return (
        <div className="w-full bg-slate-900 pb-8 pt-4 px-6 rounded-t-[30px] shadow-[0_-10px_40px_rgba(0,0,0,0.5)] z-20 animate-in slide-in-from-bottom duration-300 absolute bottom-0 left-0 right-0">
            <div className="grid grid-cols-3 gap-y-5 gap-x-8">
                {[1,2,3,4,5,6,7,8,9].map(n => (
                    <button key={n} onClick={() => onInput(n.toString())} className="h-12 text-2xl font-normal text-white hover:bg-white/10 active:bg-white/20 rounded-full transition-colors font-sans">{n}</button>
                ))}
                <div className="h-12"></div>
                <button onClick={() => onInput('0')} className="h-12 text-2xl font-normal text-white hover:bg-white/10 active:bg-white/20 rounded-full transition-colors font-sans">0</button>
                <button onClick={() => onInput('BACK')} className="h-12 flex items-center justify-center text-white hover:bg-white/10 active:bg-white/20 rounded-full transition-colors"><Delete className="w-6 h-6" /></button>
            </div>
        </div>
      )
  };

  // --- RENDER ---

  // If battery is 0, show black screen only
  if (batteryLevel === 0) {
      return (
        <div className="w-full md:w-5/12 h-full bg-slate-900 flex items-center justify-center p-8 relative border-r border-white/5">
            <div className="relative w-[340px] h-[700px] bg-black rounded-[50px] phone-bezel overflow-hidden flex flex-col items-center justify-center shadow-2xl">
                 <div className="text-red-600 animate-pulse">
                     <Battery className="w-16 h-16" />
                 </div>
                 <p className="text-white/30 text-xs mt-4 font-medium">Battery Depleted</p>
            </div>
        </div>
      );
  }

  return (
    <div className="w-full md:w-5/12 h-full bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-8 relative overflow-hidden border-r border-white/5">
      {/* Ambient BG */}
      <div className="absolute inset-0 opacity-30 pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-purple-600 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-80 h-80 bg-blue-600 rounded-full blur-[120px]"></div>
      </div>

      {/* Phone Frame */}
      <div className="relative w-[340px] h-[700px] bg-black rounded-[50px] phone-bezel overflow-hidden flex flex-col transition-all duration-500 z-10 shadow-2xl">
        
        {/* Notifications */}
        {showNotification && <NotificationToast data={showNotification} />}

        {/* Dim Overlay for Low Battery (<= 10%) */}
        {batteryLevel <= 10 && (
            <div className="absolute inset-0 bg-black/50 z-[100] pointer-events-none transition-opacity duration-1000"></div>
        )}

        {/* Low Battery Warning Modal (<= 5%) */}
        {batteryLevel <= 5 && batteryLevel > 0 && (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-slate-200/90 backdrop-blur-xl p-4 rounded-2xl z-[110] w-64 shadow-2xl text-center animate-in fade-in zoom-in duration-300">
                <div className="w-full flex justify-center mb-2 text-red-500"><PlugZap className="w-8 h-8" /></div>
                <h3 className="text-black font-bold text-sm mb-1">Low Battery</h3>
                <p className="text-slate-600 text-xs mb-3">10% remaining. Please plug in your charger.</p>
                <button className="text-blue-600 font-bold text-xs py-2 w-full border-t border-slate-300">Close</button>
            </div>
        )}

        {/* Status Bar */}
        <div className="h-10 w-full bg-transparent absolute top-0 left-0 right-0 z-50 flex justify-between items-center px-6 text-[10px] text-white select-none pt-2">
            <span className="font-medium tracking-wide w-16">{currentTime || '12:00 PM'}</span>
            <div className="flex gap-1.5 items-center">
                {wifiConnected && <span className="text-green-400 font-bold tracking-tight text-[9px] transition-all duration-300">FlowStore_Mesh</span>}
                <Signal className="w-3.5 h-3.5" />
                <Wifi className="w-3.5 h-3.5" />
                <div className="flex items-center gap-1">
                    <span className={`text-[9px] font-medium ${batteryLevel <= 20 ? 'text-yellow-400' : 'text-white'}`}>{batteryLevel}%</span>
                    <div className="relative">
                        <Battery className={`w-4 h-4 ${batteryLevel <= 20 ? 'text-yellow-400' : 'text-white'}`} />
                        {batteryLevel <= 20 && (
                            <Leaf className="w-2.5 h-2.5 text-green-400 absolute -top-1 -right-1 bg-black rounded-full" />
                        )}
                    </div>
                </div>
            </div>
        </div>

        {/* Notch */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-36 h-7 bg-black rounded-b-2xl z-50 pointer-events-none"></div>

        {/* --- SCREEN CONTENT START --- */}
        {/* Dark Theme Base: bg-slate-950 text-slate-100 */}
        <div className="flex-1 bg-slate-950 text-slate-100 relative overflow-hidden flex flex-col font-sans">
            
            {/* Dummy Apps View */}
            {activeApp === 'MAIL' && <DummyScreen title="Mail" icon={Mail} color="bg-blue-100" />}
            {activeApp === 'MAPS' && <DummyScreen title="Maps" icon={Map} color="bg-green-100" />}
            {activeApp === 'CAMERA' && <DummyScreen title="Camera" icon={Camera} color="bg-slate-300" />}
            {activeApp === 'SETTINGS' && <DummyScreen title="Settings" icon={Settings} color="bg-slate-200" />}

            {/* Main FlowStore App or Home */}
            {!activeApp && (
                <>
                    {/* Nav Bar (Conditional - HIDE CART if PAID) */}
                    {['SHOP', 'CART', 'PAID'].includes(phase) && (
                        <div className="bg-slate-900/80 backdrop-blur-md border-b border-white/5 px-5 py-4 pt-12 flex justify-between items-center shadow-sm z-10 shrink-0">
                            <div onClick={() => setPhase('SHOP')} className="font-extrabold text-xl tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400 cursor-pointer">
                                FlowStore
                            </div>
                            
                            {/* Hide Cart Icon in PAID phase */}
                            {phase !== 'PAID' && (
                                <div className="relative cursor-pointer hover:scale-105 transition-transform" onClick={() => setPhase('CART')}>
                                    <ShoppingBag className="w-6 h-6 text-white" />
                                    {cart.length > 0 && (
                                        <span className="absolute -top-1 -right-1.5 bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center ring-2 ring-slate-900 animate-bounce">
                                            {cart.length}
                                        </span>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {/* View: HOME SCREEN (Generic Phone UI) */}
                    {phase === 'HOME' && (
                        <div className="flex-1 flex flex-col relative pt-10">
                            {/* Wallpaper */}
                            <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=1000&auto=format&fit=crop')] bg-cover bg-center opacity-60"></div>
                            
                            {/* App Grid */}
                            <div className="relative z-10 flex-1 p-6 grid grid-cols-4 gap-6 content-start pt-12">
                                <AppIcon appId="MAIL" icon={Mail} color="bg-blue-500" name="Mail" />
                                <AppIcon appId="MAPS" icon={Map} color="bg-green-500" name="Maps" />
                                <AppIcon appId="CAMERA" icon={Camera} color="bg-slate-700" name="Camera" />
                                <AppIcon appId="SETTINGS" icon={Settings} color="bg-slate-600" name="Settings" />
                                
                                {/* The FlowStore App */}
                                <div onClick={() => setPhase('LOGIN')} className="flex flex-col items-center gap-1.5 cursor-pointer group active:scale-90 transition-transform">
                                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-xl bg-gradient-to-br from-purple-600 to-indigo-600 ring-2 ring-white/20 relative overflow-hidden">
                                        <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                        <ShoppingBag className="w-7 h-7" />
                                    </div>
                                    <span className="text-[10px] font-medium text-white drop-shadow-md">FlowStore</span>
                                </div>
                            </div>

                            {/* Dock */}
                            <div className="relative z-10 p-4 mb-2">
                                <div className="bg-white/10 backdrop-blur-xl rounded-[30px] p-4 flex justify-around items-center border border-white/10">
                                    <Smartphone className="w-6 h-6 text-green-400" />
                                    <Chrome className="w-6 h-6 text-blue-400" />
                                    <MessageSquare className="w-6 h-6 text-green-400" />
                                    <Music className="w-6 h-6 text-pink-500" />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* View: LOGIN (Auth Flow) */}
                    {phase === 'LOGIN' && (
                        <div className="flex-1 flex flex-col bg-slate-950 relative pt-16 animate-in slide-in-from-right duration-500">
                             <button onClick={() => setPhase('HOME')} className="absolute top-12 left-4 p-2 text-slate-500 hover:text-white z-20">
                                <ArrowLeft className="w-6 h-6" />
                            </button>

                            <div className="flex-1 px-8 pt-8 flex flex-col items-center">
                                <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg mb-6 ring-4 ring-white/5">
                                    <ShoppingBag className="w-8 h-8 text-white" />
                                </div>
                                <h2 className="text-2xl font-bold text-white mb-2 tracking-tight">Welcome to FlowStore</h2>
                                <p className="text-slate-400 text-sm text-center mb-10">The world's first frictionless retail experience.</p>
                                
                                <div className="w-full space-y-4 relative">
                                    {loginStep === 'PHONE' ? (
                                        <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                                            <label className="text-xs font-bold text-slate-500 uppercase ml-1 mb-2 block">Mobile Number</label>
                                            <div className="flex items-center gap-3 border-b-2 border-slate-700 pb-2 px-1 focus-within:border-purple-500 transition-colors">
                                                <span className="text-lg font-medium text-slate-400">+91</span>
                                                <div className="text-2xl font-medium text-white tracking-widest h-8 w-full">
                                                    {phoneNumber || <span className="opacity-20">00000 00000</span>}
                                                </div>
                                            </div>
                                            <p className="text-[10px] text-slate-500 mt-4 leading-relaxed">
                                                By continuing, you agree to our Terms of Service. We will send you a one-time verification code.
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="animate-in fade-in slide-in-from-right-4 duration-300 w-full">
                                             <label className="text-xs font-bold text-slate-500 uppercase ml-1 mb-2 block">Enter OTP</label>
                                             <div className="flex justify-between gap-4 mb-4">
                                                {[0, 1, 2, 3].map(i => (
                                                    <div key={i} className={`w-14 h-14 rounded-xl border-2 flex items-center justify-center text-2xl font-bold transition-all ${otp[i] ? 'border-purple-500 bg-purple-500/10 text-white' : 'border-slate-800 bg-slate-900 text-slate-600'}`}>
                                                        {otp[i]}
                                                    </div>
                                                ))}
                                             </div>
                                             <div className="text-center">
                                                <span className="text-xs text-slate-500">Didn't receive code? <span className="text-purple-400 font-bold">Resend in 25s</span></span>
                                             </div>
                                        </div>
                                    )}
                                </div>
                                
                                {/* Action Button */}
                                <div className="mt-auto mb-4 w-full z-30 pb-4">
                                    {loginStep === 'PHONE' && (
                                        <button 
                                            onClick={handlePhoneSubmit}
                                            disabled={phoneNumber.length < 10}
                                            className="w-full py-4 bg-white text-black font-bold rounded-xl shadow-lg disabled:opacity-50 disabled:scale-95 transition-all"
                                        >
                                            Get OTP
                                        </button>
                                    )}
                                </div>
                            </div>
                            
                            {/* Keypad Overlay */}
                            <Keypad onInput={handleKeypadInput} show={true} />
                        </div>
                    )}

                    {/* View: HANDSHAKE (Tap to Shop) */}
                    {phase === 'HANDSHAKE' && (
                        <div className="flex-1 flex flex-col items-center justify-center p-6 bg-slate-950 relative animate-in fade-in duration-500">
                            {/* No Back button here, user is logged in */}
                            
                            <div onClick={startHandshake} className="w-40 h-40 bg-gradient-to-br from-slate-800 to-slate-900 rounded-full flex items-center justify-center mb-10 relative group cursor-pointer shadow-2xl shadow-black border-4 border-slate-800 transition-transform hover:scale-105 active:scale-95">
                                <div className="absolute inset-0 rounded-full border-2 border-amber-500/50 animate-[ping_2s_infinite] opacity-20"></div>
                                <ShoppingBag className="w-16 h-16 text-amber-500" />
                            </div>
                            <h2 className="text-3xl font-bold text-white mb-3 tracking-tight">Tap to Shop</h2>
                            <p className="text-slate-400 text-center text-sm mb-12 max-w-[200px]">Touch your phone to the <strong className="text-amber-500">Smart Bag</strong> to enter the Flow.</p>
                        </div>
                    )}

                    {/* View: CONNECTING */}
                    {phase === 'CONNECTING' && (
                        <div className="flex-1 flex flex-col items-center justify-center p-8 bg-slate-950 text-white z-20">
                            <div className="space-y-8 w-full max-w-xs relative">
                                <div className="absolute left-[11px] top-4 bottom-4 w-0.5 bg-slate-800 -z-10">
                                    <div className="h-full bg-green-500 transition-all duration-1000 ease-linear" style={{height: `${(connectionStep / 3) * 100}%`}}></div>
                                </div>
                                {[1, 2, 3].map((step, idx) => (
                                    <div key={step} className={`flex items-center gap-5 transition-all duration-500 ${connectionStep >= step ? 'opacity-100' : 'opacity-30'}`}>
                                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-[10px] font-bold z-10 ${connectionStep >= step ? 'bg-green-500 border-green-500 text-black' : 'bg-slate-900 border-slate-700 text-slate-400'}`}>
                                            {step}
                                        </div>
                                        <span className="font-medium tracking-wide">
                                            {step === 1 && 'Reading NFC Tag'}
                                            {step === 2 && 'Joining Mesh WiFi'}
                                            {step === 3 && 'Launching PWA'}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* View: SHOP (Context Aware) */}
                    {phase === 'SHOP' && (
                        <div className="flex-1 overflow-y-auto p-5 pb-24 scroll-smooth">
                            <div className="mb-6 flex justify-between items-end">
                            <div>
                                <h3 className="text-xl font-bold text-white">{currentZone.name}</h3>
                                <p className="text-xs text-slate-400 font-medium">Zone {currentZone.id.substring(0,4).toUpperCase()}</p>
                            </div>
                            <span className="text-[10px] bg-white/10 px-2 py-1 rounded-full text-slate-300 font-mono border border-white/5">
                                {zoneProducts.length} Items
                            </span>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4">
                                {zoneProducts.map((item) => (
                                    <div key={item.id} className="bg-slate-900 rounded-2xl shadow-sm border border-white/5 overflow-hidden transition-all group hover:border-purple-500/30 relative">
                                        <div className="aspect-square bg-slate-800/50 flex items-center justify-center relative overflow-hidden">
                                            {/* Real Image */}
                                            <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 filter grayscale-[0.2] group-hover:grayscale-0" />
                                            
                                            {/* Scanning Overlay */}
                                            {scanningId === item.id && (
                                                <div className="absolute inset-0 z-20 bg-black/60 flex items-center justify-center backdrop-blur-[2px]">
                                                    <div className="w-full h-0.5 bg-red-500 absolute top-0 animate-[scan_1.5s_ease-in-out_infinite] shadow-[0_0_10px_rgba(239,68,68,0.8)]"></div>
                                                    <div className="text-xs font-mono text-red-400 bg-black/80 px-2 py-1 rounded">SCANNING...</div>
                                                </div>
                                            )}
                                        </div>
                                        <div className="p-4">
                                            <h4 className="font-bold text-sm text-white leading-tight line-clamp-2 min-h-[2.5em]">{item.name}</h4>
                                            <p className="text-[10px] uppercase tracking-wider text-slate-500 mt-1 mb-3">{item.brand}</p>
                                            <div className="flex items-center justify-between">
                                                <span className="font-bold text-sm text-purple-300">₹{item.price.toLocaleString()}</span>
                                                <button 
                                                    onClick={() => handleScan(item)} 
                                                    disabled={scanningId !== null}
                                                    className="bg-white text-black px-3 py-1.5 rounded-full text-[10px] font-bold flex items-center gap-1 hover:bg-slate-200 active:scale-95 disabled:opacity-50"
                                                >
                                                    <ScanLine className="w-3 h-3" /> SCAN
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-8 text-center">
                                <button onClick={triggerGateWalk} className="text-xs text-slate-600 hover:text-red-500 underline decoration-slate-700 underline-offset-4">
                                    Debug: Walk to Gate
                                </button>
                            </div>
                        </div>
                    )}

                    {/* View: CART */}
                    {phase === 'CART' && (
                        <div className="flex-1 flex flex-col bg-slate-950 min-h-0">
                            <div className="flex-1 p-5 overflow-y-auto min-h-0">
                                <div className="flex justify-between items-center mb-6">
                                    <h3 className="text-xl font-bold text-white">Your Bag</h3>
                                    <button onClick={() => setPhase('SHOP')} className="text-xs font-semibold text-purple-400 bg-purple-500/10 border border-purple-500/20 px-3 py-1.5 rounded-full hover:bg-purple-500/20">
                                        + Add
                                    </button>
                                </div>

                                {cart.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center py-20 text-slate-600">
                                        <ShoppingBag className="w-16 h-16 text-slate-800 mb-4" />
                                        <p className="text-sm">Your bag is empty.</p>
                                    </div>
                                ) : (
                                    <div className="space-y-3 pb-4">
                                        {cart.map((item) => (
                                            <div key={item.uniqueId} className="bg-slate-900 p-3 rounded-xl border border-white/5 flex items-center gap-4">
                                                <div className="w-16 h-16 bg-slate-800 rounded-lg overflow-hidden shrink-0">
                                                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h4 className="font-bold text-sm text-white truncate">{item.name}</h4>
                                                    <div className="font-bold text-sm text-slate-400 mt-1">₹{item.price.toLocaleString()}</div>
                                                    {item.status === 'paid' && (
                                                        <span className="text-[10px] text-green-400 font-bold bg-green-900/30 px-1.5 py-0.5 rounded mt-1 inline-block">PAID</span>
                                                    )}
                                                </div>
                                                <button onClick={() => removeFromCart(item.uniqueId, item.sku, item.name)} className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-full transition-all shrink-0">
                                                    <Trash2 className="w-5 h-5" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                <div className="mt-4 text-center">
                                    <button onClick={triggerGateWalk} className="text-xs text-slate-600 hover:text-red-500 underline decoration-slate-700 underline-offset-4">
                                        Debug: Walk to Gate
                                    </button>
                                </div>
                            </div>

                            {/* Fixed Footer */}
                            {cart.length > 0 && (
                                <div className="p-6 bg-slate-900 border-t border-white/5 shadow-[0_-4px_20px_rgba(0,0,0,0.2)] z-20 shrink-0">
                                    <div className="flex justify-between items-center mb-4">
                                        <span className="text-slate-400 font-medium">Total Payable</span>
                                        <span className="text-2xl font-bold text-white">₹{cartTotal.toLocaleString()}</span>
                                    </div>
                                    <button 
                                        onClick={openUpi}
                                        className="w-full py-4 bg-white hover:bg-slate-200 text-black rounded-xl font-bold shadow-lg shadow-white/5 active:scale-[0.98] transition-all flex justify-center items-center gap-2"
                                    >
                                        Pay via UPI <CreditCard className="w-4 h-4" />
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {/* View: PAID */}
                    {phase === 'PAID' && (
                        <div className="flex-1 flex flex-col items-center justify-center p-8 bg-slate-950 text-center">
                            <div className="w-24 h-24 bg-green-500/10 rounded-full flex items-center justify-center mb-8 animate-[bounce_1s]">
                                <CheckCircle className="w-12 h-12 text-green-500" />
                            </div>
                            <h2 className="text-3xl font-bold text-white mb-2">You're All Set!</h2>
                            <p className="text-slate-400 text-sm mb-10 max-w-[240px] mx-auto">Payment confirmed. You can now walk out through the secure gate.</p>
                            
                            <div className="w-full bg-white/5 p-5 rounded-2xl border border-white/5 mb-8">
                                <div className="flex justify-between text-xs text-slate-500 mb-3 uppercase tracking-wider font-semibold">
                                    <span>Session ID</span>
                                    <span className="font-mono text-slate-300">#{sessionId}</span>
                                </div>
                                <div className="h-px bg-white/10 w-full mb-3"></div>
                                <div className="flex justify-between text-base font-bold text-white">
                                    <span>Total Paid</span>
                                    <span>₹{cartTotal.toLocaleString()}</span>
                                </div>
                            </div>
                            
                            <button onClick={triggerGateWalk} className="w-full py-4 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold shadow-xl shadow-purple-900/20 active:scale-95 transition-all">
                                Walk Through Gate
                            </button>
                        </div>
                    )}

                    {/* Modal: Refusal */}
                    {showRefusal && (
                        <div className="absolute inset-0 bg-black/80 z-50 flex items-center justify-center p-6 backdrop-blur-sm animate-in fade-in duration-300">
                            <div className={`bg-slate-900 rounded-2xl p-6 shadow-2xl w-full max-w-sm border transform transition-all scale-100 ${refusalType === 'ORANGE' ? 'border-orange-500/30' : 'border-red-500/30'}`}>
                                <div className={`w-14 h-14 rounded-full flex items-center justify-center mb-5 mx-auto ${refusalType === 'ORANGE' ? 'bg-orange-500/10' : 'bg-red-500/10'}`}>
                                    <ShieldAlert className={`w-8 h-8 ${refusalType === 'ORANGE' ? 'text-orange-500' : 'text-red-500'}`} />
                                </div>
                                <h3 className="text-xl font-bold text-center text-white mb-2">
                                    {refusalType === 'ORANGE' ? 'Partial Payment Detected' : 'Did you miss something?'}
                                </h3>
                                <p className="text-sm text-center text-slate-400 mb-6 leading-relaxed">
                                    {refusalType === 'ORANGE' 
                                      ? "You have unpaid items in your bag that weren't covered by your last payment."
                                      : "The gate has detected unpaid items in your bag. Please complete payment to exit."
                                    }
                                </p>
                                <button onClick={() => setShowRefusal(false)} className="w-full py-3.5 bg-white hover:bg-slate-200 text-black rounded-xl font-bold transition-colors">Okay, Review Cart</button>
                            </div>
                        </div>
                    )}

                    {/* Modal: Realistic UPI Interface (Google Pay Style) */}
                    {showUpiModal && (
                    <div className="absolute inset-0 z-[60] flex flex-col animate-in slide-in-from-bottom duration-300">
                        
                        {/* PHASE 1: SHEET (Merchant Details) */}
                        {upiStep === 'SHEET' && (
                            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm">
                                <div className="absolute bottom-0 left-0 right-0 bg-slate-900 rounded-t-[28px] p-6 pb-12 animate-in slide-in-from-bottom duration-300 border-t border-white/10">
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center text-white shadow-lg shadow-purple-900/20">
                                                <Building2 className="w-6 h-6" />
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-bold text-white">FlowStore Lifestyle</h3>
                                                <p className="text-xs text-slate-400">flowstore.merchant@okhdfcbank</p>
                                            </div>
                                        </div>
                                        <button onClick={() => setShowUpiModal(false)} className="p-2 bg-white/10 rounded-full hover:bg-white/20">
                                            <X className="w-5 h-5 text-slate-300" />
                                        </button>
                                    </div>

                                    <div className="mb-8">
                                        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Paying</div>
                                        <div className="text-4xl font-bold text-white">₹{cartTotal.toLocaleString()}</div>
                                    </div>

                                    {/* Account Selector */}
                                    <div className="flex items-center justify-between bg-white/5 p-4 rounded-xl mb-6 border border-white/5 hover:bg-white/10 transition-colors">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-blue-500/20 rounded-full flex items-center justify-center">
                                                <Building2 className="w-4 h-4 text-blue-400" />
                                            </div>
                                            <div>
                                                <div className="text-sm font-bold text-slate-200">State Bank of India</div>
                                                <div className="text-xs text-slate-500">Savings Account •••• 8899</div>
                                            </div>
                                        </div>
                                        <ChevronDown className="w-5 h-5 text-slate-400" />
                                    </div>

                                    <button 
                                        onClick={() => setUpiStep('PIN')}
                                        className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-full font-bold shadow-lg shadow-blue-900/30 active:scale-[0.98] transition-all"
                                    >
                                        Pay ₹{cartTotal.toLocaleString()}
                                    </button>
                                    
                                    <div className="mt-6 flex justify-center items-center gap-1.5 opacity-50">
                                        <div className="text-[10px] font-bold text-slate-500 tracking-widest">POWERED BY</div>
                                        <div className="flex gap-1">
                                            <div className="w-2 h-2 rounded-full bg-orange-400"></div>
                                            <div className="w-2 h-2 rounded-full bg-green-400"></div>
                                            <div className="w-2 h-2 rounded-full bg-blue-400"></div>
                                        </div>
                                        <div className="text-[10px] font-bold text-slate-500">UPI</div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* PHASE 2: SECURE PIN SCREEN (Dark Mode) */}
                        {(upiStep === 'PIN' || upiStep === 'PROCESSING') && (
                            <div className="absolute inset-0 bg-[#202124] text-white flex flex-col animate-in fade-in duration-200 pt-10">
                                {/* Header */}
                                <div className="p-4 flex justify-between items-center">
                                    <ArrowLeft className="w-6 h-6 text-white cursor-pointer" onClick={() => setUpiStep('SHEET')} />
                                    <div className="text-xs font-medium tracking-widest text-white/70">SECURE PAYMENT</div>
                                    <div className="w-6"></div> 
                                </div>

                                {/* Payment Info */}
                                <div className="flex-1 flex flex-col items-center pt-8">
                                    <div className="flex items-center gap-2 mb-2 opacity-80">
                                        <span className="text-sm font-medium">To FlowStore</span>
                                        <span className="text-sm font-bold">₹{cartTotal.toLocaleString()}</span>
                                    </div>
                                    
                                    <div className="w-full h-px bg-white/10 w-1/3 my-4"></div>

                                    <h3 className="text-sm font-bold tracking-wide mb-8">ENTER 4-DIGIT UPI PIN</h3>

                                    {/* PIN DOTS */}
                                    <div className="flex gap-6 mb-12">
                                        {[0, 1, 2, 3].map(i => (
                                            <div key={i} className={`w-3 h-3 rounded-full transition-all duration-200 ${upiPin.length > i ? 'bg-white scale-110' : 'bg-white/20'}`}></div>
                                        ))}
                                    </div>

                                    {/* Processing Indicator */}
                                    {upiStep === 'PROCESSING' && (
                                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                                            <div className="w-12 h-12 border-4 border-white/20 border-t-blue-500 rounded-full animate-spin mb-4"></div>
                                            <span className="text-sm font-medium animate-pulse">Processing secure payment...</span>
                                        </div>
                                    )}
                                </div>

                                {/* NUMPAD */}
                                <div className={`bg-[#202124] pb-8 pt-4 transition-opacity duration-300 ${upiStep === 'PROCESSING' ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
                                    <div className="grid grid-cols-3 gap-y-6">
                                        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                                            <button 
                                                key={num} 
                                                onClick={() => handlePinEntry(num.toString())}
                                                className="h-16 text-3xl font-normal text-white hover:bg-white/5 active:bg-white/10 transition-colors"
                                            >
                                                {num}
                                            </button>
                                        ))}
                                        <div className="h-16"></div> {/* Empty slot */}
                                        <button 
                                            onClick={() => handlePinEntry('0')}
                                            className="h-16 text-3xl font-normal text-white hover:bg-white/5 active:bg-white/10 transition-colors"
                                        >
                                            0
                                        </button>
                                        <button 
                                            onClick={() => handlePinEntry('BACK')}
                                            className="h-16 flex items-center justify-center text-white hover:bg-white/5 active:bg-white/10 transition-colors"
                                        >
                                            <Delete className="w-6 h-6" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* PHASE 3: SUCCESS ANIMATION (Blue Check) */}
                        {upiStep === 'SUCCESS' && (
                            <div className="absolute inset-0 bg-slate-900 flex flex-col items-center justify-center animate-in fade-in duration-300">
                                <div className="relative">
                                    <div className="w-24 h-24 bg-blue-600 rounded-full flex items-center justify-center animate-[scale-in_0.4s_ease-out]">
                                        <CheckCircle className="w-12 h-12 text-white animate-[ping_0.6s_ease-out]" strokeWidth={3} />
                                    </div>
                                    <div className="absolute inset-0 rounded-full border-4 border-blue-600 animate-[ping_1s_ease-out_infinite] opacity-20"></div>
                                </div>
                                
                                <h2 className="text-2xl font-bold text-white mt-8 mb-2">₹{cartTotal.toLocaleString()}</h2>
                                <div className="text-green-500 font-bold flex items-center gap-2 mb-1">
                                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                    Paid Successfully
                                </div>
                                <p className="text-slate-500 text-sm">Transaction ID: T{Math.floor(Math.random() * 1000000)}</p>
                            </div>
                        )}
                        
                    </div>
                    )}
                </>
            )}

        </div>
        {/* --- SCREEN CONTENT END --- */}

        {/* Home Indicator */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-32 h-1 bg-white/20 rounded-full z-30"></div>
      </div>
    </div>
  );
};

export default MobileClient;