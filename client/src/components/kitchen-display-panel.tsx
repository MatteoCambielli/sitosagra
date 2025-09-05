import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import OrderCard from "@/components/order-card";
import { type OrderWithItems } from "@shared/schema";
import { RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

type FilterType = 'all' | 'new' | 'in_progress' | 'completed';

export default function KitchenDisplayPanel() {
  const [filter, setFilter] = useState<FilterType>('all');

  const { data: orders = [], refetch, isLoading } = useQuery<OrderWithItems[]>({
    queryKey: ['/api/orders'],
    refetchInterval: 30000, // Refetch every 30 seconds as backup
  });

  const filteredOrders = orders.filter(order => {
    if (filter === 'all') return true;
    if (filter === 'new') return order.status === 'new';
    if (filter === 'in_progress') return order.status === 'in_progress';
    if (filter === 'completed') return order.status === 'completed';
    return true;
  });

  const getFilterCounts = () => ({
    all: orders.length,
    new: orders.filter(o => o.status === 'new').length,
    in_progress: orders.filter(o => o.status === 'in_progress').length,
    completed: orders.filter(o => o.status === 'completed').length,
  });

  const counts = getFilterCounts();

  return (
    <div className="flex-1 bg-muted p-6 overflow-y-auto">
      <div className="mb-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Vista Cucina</h2>
            <p className="text-muted-foreground">Ordini in tempo reale</p>
          </div>
          <div className="flex items-center space-x-3">
            <Card>
              <CardContent className="px-4 py-2 flex items-center space-x-2">
                <span className="text-sm text-muted-foreground">Ultimo aggiornamento:</span>
                <span className="font-medium text-foreground" data-testid="text-last-update">
                  {new Date().toLocaleTimeString('it-IT', { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                  })}
                </span>
              </CardContent>
            </Card>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              disabled={isLoading}
              data-testid="button-refresh-orders"
            >
              <RefreshCw className={cn("h-4 w-4", isLoading && "animate-spin")} />
            </Button>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="mb-6">
        <Card>
          <CardContent className="p-1">
            <div className="flex space-x-2">
              <Button
                variant={filter === 'all' ? 'default' : 'ghost'}
                className="flex-1"
                onClick={() => setFilter('all')}
                data-testid="filter-all"
              >
                Tutti ({counts.all})
              </Button>
              <Button
                variant={filter === 'new' ? 'default' : 'ghost'}
                className="flex-1"
                onClick={() => setFilter('new')}
                data-testid="filter-new"
              >
                Nuovi ({counts.new})
              </Button>
              <Button
                variant={filter === 'in_progress' ? 'default' : 'ghost'}
                className="flex-1"
                onClick={() => setFilter('in_progress')}
                data-testid="filter-in-progress"
              >
                In Corso ({counts.in_progress})
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Orders Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-4">
                <div className="h-4 bg-muted rounded mb-4"></div>
                <div className="space-y-2">
                  <div className="h-3 bg-muted rounded"></div>
                  <div className="h-3 bg-muted rounded w-3/4"></div>
                </div>
                <div className="h-10 bg-muted rounded mt-4"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredOrders.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <div className="text-muted-foreground">
              <i className="fas fa-clipboard-list text-4xl mb-4"></i>
              <p className="text-lg font-medium">Nessun ordine</p>
              <p className="text-sm">
                {filter === 'all' 
                  ? "Non ci sono ordini al momento"
                  : `Non ci sono ordini ${filter === 'new' ? 'nuovi' : filter === 'in_progress' ? 'in corso' : 'completati'}`
                }
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredOrders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}
