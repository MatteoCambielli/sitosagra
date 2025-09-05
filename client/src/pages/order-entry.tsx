import { useState } from "react";
import OrderEntryPanel from "@/components/order-entry-panel";
import KitchenDisplayPanel from "@/components/kitchen-display-panel";
import MobileNavigation from "@/components/mobile-navigation";
import { useIsMobile } from "@/hooks/use-mobile";

export default function OrderEntry() {
  const [mobileView, setMobileView] = useState<'entry' | 'kitchen'>('entry');
  const isMobile = useIsMobile();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border shadow-sm">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <i className="fas fa-utensils text-2xl text-primary"></i>
              <div>
                <h1 className="text-xl font-bold text-foreground">Gestionale Sagra</h1>
                <p className="text-sm text-muted-foreground">Sistema Ordini Cucina</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="hidden md:flex items-center space-x-2 bg-secondary rounded-lg px-3 py-2">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium">Sistema Attivo</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex h-[calc(100vh-4rem)]">
        {/* Desktop View - Both Panels */}
        {!isMobile && (
          <>
            <OrderEntryPanel />
            <KitchenDisplayPanel />
          </>
        )}

        {/* Mobile View - Single Panel */}
        {isMobile && (
          <>
            {mobileView === 'entry' && <OrderEntryPanel />}
            {mobileView === 'kitchen' && <KitchenDisplayPanel />}
          </>
        )}
      </div>

      {/* Mobile Bottom Navigation */}
      {isMobile && (
        <MobileNavigation 
          activeView={mobileView}
          onViewChange={setMobileView}
        />
      )}
    </div>
  );
}
