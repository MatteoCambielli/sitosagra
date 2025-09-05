import KitchenDisplayPanel from "@/components/kitchen-display-panel";

export default function KitchenDisplay() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border shadow-sm">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <i className="fas fa-utensils text-2xl text-primary"></i>
              <div>
                <h1 className="text-xl font-bold text-foreground">Vista Cucina</h1>
                <p className="text-sm text-muted-foreground">Ordini in tempo reale</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 bg-secondary rounded-lg px-3 py-2">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium">Sistema Attivo</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <KitchenDisplayPanel />
    </div>
  );
}
