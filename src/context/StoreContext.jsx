import React, { createContext, useContext, useState, useEffect } from 'react';
import { ZONES } from '../data/inventory';

const StoreContext = createContext();

export const useStore = () => useContext(StoreContext);

export const StoreProvider = ({ children }) => {
  // --- STATE MACHINES ---
  // Client Phase: HOME -> HANDSHAKE -> CONNECTING -> SHOP -> CART -> PAID
  const [phase, setPhase] = useState('HOME');
  
  // System State
  const [sessionId, setSessionId] = useState(() => Math.floor(1000 + Math.random() * 9000));
  const [wifiConnected, setWifiConnected] = useState(false);
  const [connectionStep, setConnectionStep] = useState(0);
  
  // Commerce & Location State
  const [cart, setCart] = useState([]);
  const [currentZone, setCurrentZone] = useState(ZONES[0]); // Default to Entry
  const [userPos, setUserPos] = useState({ x: 12.5, y: 90 }); // Start at Entry (Col 0, Row 4 approx)
  
  // Hardware State
  // code: 'IDLE' | 'GREEN' | 'RED' | 'ORANGE'
  const [gateState, setGateState] = useState({ locked: true, open: false, shake: false, code: 'IDLE' });
  const [showRefusal, setShowRefusal] = useState(false);
  const [refusalType, setRefusalType] = useState('RED'); // RED (All unpaid) | ORANGE (Partial)

  // Battery State (Managed here to allow reset)
  const [batteryLevel, setBatteryLevel] = useState(54);

  // Logging
  const [logs, setLogs] = useState([]);
  
  // --- LOGIC ENGINE ---

  const addLog = (source, message, color = 'text-blue-400') => {
    const time = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute:'2-digit', second:'2-digit' });
    setLogs(prev => [...prev, { time, source, message, color }]);
  };

  // 0. System Reboot
  const resetSession = () => {
    setPhase('HOME');
    setSessionId(Math.floor(1000 + Math.random() * 9000));
    setWifiConnected(false);
    setConnectionStep(0);
    setCart([]);
    setCurrentZone(ZONES[0]);
    setUserPos({ x: 12.5, y: 90 });
    setGateState({ locked: true, open: false, shake: false, code: 'IDLE' });
    setShowRefusal(false);
    setRefusalType('RED');
    setBatteryLevel(54); // Reset battery to spec
    setLogs([]);
    addLog('SYSTEM', 'System Rebooted. Ready for new session.');
  };

  // 1. Handshake Protocol
  const startHandshake = async () => {
    setPhase('CONNECTING');
    addLog('NFC_READER', 'Tag Detected: ID JUTE_BAG_09', 'text-amber-400');
    
    await wait(800);
    setConnectionStep(1);
    addLog('SYSTEM', 'Decoding NDEF Record...');
    
    await wait(1000);
    setConnectionStep(2);
    addLog('WIFI_MESH', `MAC ${generateMac()} assigned IP 192.168.1.105`, 'text-cyan-400');
    setWifiConnected(true);
    
    await wait(1000);
    setConnectionStep(3);
    addLog('DB_REDIS', `New Session #${sessionId} initialized`, 'text-purple-400');
    
    await wait(800);
    setPhase('SHOP');
    warpToZone(ZONES[1]); // Move to New Arrivals automatically
  };

  // 2. Zone Navigation (Teleport/Walk)
  const warpToZone = (zone) => {
    setCurrentZone(zone);
    const centerX = (zone.col * 25) + 12.5;
    const centerY = (zone.row * 20) + 10;
    const jitterX = (Math.random() - 0.5) * 10;
    const jitterY = (Math.random() - 0.5) * 8;
    setUserPos({ x: centerX + jitterX, y: centerY + jitterY });
    addLog('ZONE_ENGINE', `User entered: ${zone.name}`, 'text-slate-400');
  };

  // 3. Shopping Logic (Tri-Tech Tap)
  const addToCart = (item) => {
    // New items are always 'unpaid'
    const newItem = { ...item, uniqueId: Date.now() + Math.random(), status: 'unpaid' };
    setCart(prev => [...prev, newItem]);
    
    addLog('NFC_READER', `Product Tag ${item.sku} scanned`);
    addLog('DB_REDIS', `Session #${sessionId} updated: +${item.name}`, 'text-green-400');
  };

  // 4. Smart Bin Logic (Return)
  const removeFromCart = (uniqueId, itemSku, itemName) => {
    const binZone = ZONES.find(z => z.id === 'smart_bags');
    warpToZone(binZone);

    setTimeout(() => {
      setCart(prev => prev.filter(i => i.uniqueId !== uniqueId));
      addLog('RFID_ANTENNA', `SmartBin Detect: ${itemSku} removed`, 'text-orange-400');
      addLog('DB_REDIS', `Session #${sessionId} updated: -${itemName}`, 'text-yellow-400');
    }, 500);
  };

  // 5. Payment (UPI Intent)
  const confirmPayment = async () => {
    // Mark ALL currently in-cart items as paid
    setCart(prev => prev.map(item => ({ ...item, status: 'paid' })));
    
    setPhase('PAID');
    addLog('BANK_WEBHOOK', 'Txn #TX998877 SUCCESS', 'text-green-400');
    addLog('DB_REDIS', `Session #${sessionId} Items marked PAID`, 'text-green-400');
  };

  // 6. Gate Logic (Red/Orange/Green)
  const triggerGateWalk = () => {
    const exitZone = ZONES.find(z => z.id === 'checkout');
    warpToZone(exitZone);
    addLog('RFID_EXIT', 'Scanning tags at Exit Arch...');

    setTimeout(() => {
      const unpaidItems = cart.filter(i => i.status === 'unpaid');
      const paidItems = cart.filter(i => i.status === 'paid');
      
      const unpaidCount = unpaidItems.length;
      const paidCount = paidItems.length;

      if (unpaidCount === 0 && (paidCount > 0 || cart.length === 0)) {
        // GREEN CODE: All Clear (or empty, but valid exit)
        addLog('GATE_LOGIC', 'CODE GREEN: Verification SUCCESS.', 'text-green-400');
        setGateState(prev => ({ ...prev, locked: false, code: 'GREEN' }));
        
        setTimeout(() => {
            setGateState(prev => ({ ...prev, open: true }));
            addLog('GATE_SERVO', 'OPEN');
            
            // Cleanup
            setTimeout(() => {
                addLog('SYSTEM', 'User Exited. Session Archived.');
                setTimeout(() => {
                    setGateState({ locked: true, open: false, shake: false, code: 'IDLE' });
                }, 1000);
            }, 2000);
        }, 200);

      } else if (unpaidCount > 0 && paidCount > 0) {
        // ORANGE CODE: Partial Payment (Forgot some items)
        addLog('GATE_LOGIC', `CODE ORANGE: ${unpaidCount} Unpaid items detected!`, 'text-orange-500');
        setGateState(prev => ({ ...prev, shake: true, code: 'ORANGE' }));
        setRefusalType('ORANGE');
        setShowRefusal(true);
        setTimeout(() => setGateState(prev => ({ ...prev, shake: false })), 500);

      } else {
        // RED CODE: No Payment / Shoplifting
        addLog('GATE_LOGIC', 'CODE RED: No valid payment token detected!', 'text-red-500');
        setGateState(prev => ({ ...prev, shake: true, code: 'RED' }));
        setRefusalType('RED');
        setShowRefusal(true);
        setTimeout(() => setGateState(prev => ({ ...prev, shake: false })), 500);
      }
    }, 1200);
  };

  // 7. Simulation: Orange Code Flow
  const simulateOrangeFlow = async () => {
    resetSession();
    await wait(500);
    
    // 1. Handshake
    startHandshake(); // Takes ~3s to finish
    await wait(3500);

    // 2. Add Items
    const item1 = { id: 101, sku: 'xD01', name: 'FlowLuxury Denim', price: 5000, category: 'men_denim' };
    const item2 = { id: 102, sku: 'xT02', name: 'TechWeave Shirt', price: 3000, category: 'activewear' };
    addToCart(item1);
    await wait(800);
    addToCart(item2);
    await wait(800);

    // 3. Pay for them
    confirmPayment();
    await wait(2000);

    // 4. Add NEW Unpaid Item (Simulate theft attempt)
    // Go back to shop
    setPhase('SHOP'); 
    await wait(1000);
    const item3 = { id: 103, sku: 'xW03', name: 'ChronoMaster Watch', price: 15000, category: 'watches' };
    addLog('USER_ACTION', 'User added extra item AFTER payment', 'text-yellow-400');
    addToCart(item3); // This will be 'unpaid'
    await wait(1500);

    // 5. Try to Leave
    triggerGateWalk();
  };

  // Init
  useEffect(() => {
    addLog('SYSTEM', 'FlowStore Edge Server v3.1 Online');
  }, []);

  const value = {
    phase, setPhase,
    sessionId,
    wifiConnected,
    connectionStep,
    cart,
    gateState,
    userPos,
    currentZone, warpToZone,
    logs,
    showRefusal, setShowRefusal, refusalType,
    batteryLevel, setBatteryLevel,
    startHandshake,
    addToCart,
    removeFromCart,
    confirmPayment,
    triggerGateWalk,
    resetSession,
    simulateOrangeFlow
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

// Utils
const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));
const generateMac = () => "XX:XX:XX:XX:XX:XX".replace(/X/g, () => "0123456789ABCDEF".charAt(Math.floor(Math.random() * 16)));