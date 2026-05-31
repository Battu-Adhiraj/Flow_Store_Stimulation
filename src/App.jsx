import React from 'react';
import { StoreProvider } from './context/StoreContext';
import MobileClient from './components/MobileClient';
import AdminDashboard from './components/AdminDashboard';

function App() {
  return (
    <StoreProvider>
      <div className="h-screen w-screen flex flex-col md:flex-row overflow-hidden bg-slate-950">
        <MobileClient />
        <AdminDashboard />
      </div>
    </StoreProvider>
  );
}

export default App;
