import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import OrderEntry from "@/pages/order-entry";
import KitchenDisplay from "@/pages/kitchen-display";
import SagraAuth from "@/pages/sagra-auth";
import { useWebSocket } from "@/hooks/use-websocket";
import { SagraAuthProvider, useSagraAuth } from "@/hooks/use-sagra-auth";
import { ProtectedRoute } from "@/lib/protected-route";

function WebSocketManager() {
  const { sagra } = useSagraAuth();
  
  // Always call the hook, but handle the authentication inside the hook itself
  useWebSocket();
  
  return null;
}

function AppContent() {
  return (
    <>
      <WebSocketManager />
      <Switch>
        <ProtectedRoute path="/" component={OrderEntry} />
        <ProtectedRoute path="/kitchen" component={KitchenDisplay} />
        <Route path="/auth" component={SagraAuth} />
        <Route component={NotFound} />
      </Switch>
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SagraAuthProvider>
        <TooltipProvider>
          <Toaster />
          <AppContent />
        </TooltipProvider>
      </SagraAuthProvider>
    </QueryClientProvider>
  );
}

export default App;
