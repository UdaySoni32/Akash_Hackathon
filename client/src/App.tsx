import React from 'react';
import { Header } from './components/Header';
import { ServiceList } from './components/ServiceList';
import { EmergencyMap } from './components/EmergencyMap';
import { VisionEngine } from './components/VisionEngine';

function App() {
  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden text-white selection:bg-primary/30">
      <Header />
      
      <main className="flex-1 flex overflow-hidden">
        {/* Left Sidebar: Service Switchboard */}
        <ServiceList />

        {/* Main Command Center */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Vision Engine (Top Half) */}
          <div className="h-[55%] p-4 pb-2 border-b border-white/5">
             <VisionEngine />
          </div>

          {/* Interactive Map (Bottom Half) */}
          <div className="flex-1 p-4 pt-2 relative z-0">
             <EmergencyMap />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;