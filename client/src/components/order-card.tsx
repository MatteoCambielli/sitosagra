import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { type OrderWithItems } from "@shared/schema";
import { Clock, Check, Flame } from "lucide-react";
import { cn } from "@/lib/utils";

interface OrderCardProps {
  order: OrderWithItems;
}

export default function OrderCard({ order }: OrderCardProps) {
  const { toast } = useToast();

  const updateStatusMutation = useMutation({
    mutationFn: async (status: string) => {
      const response = await apiRequest('PATCH', `/api/orders/${order.id}/status`, { status });
      return response.json();
    },
    onSuccess: (_, status) => {
      queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
      const statusText = status === 'in_progress' ? 'in preparazione' : 'completato';
      toast({
        title: `Ordine ${statusText}!`,
        description: `Tavolo ${order.tableNumber} - aggiornato`,
      });
    },
    onError: () => {
      toast({
        title: "Errore",
        description: "Impossibile aggiornare lo stato dell'ordine",
        variant: "destructive",
      });
    },
  });

  const getStatusColor = () => {
    switch (order.status) {
      case 'new': return 'border-l-red-500 bg-red-50/50';
      case 'in_progress': return 'border-l-amber-500 bg-amber-50/50';
      case 'completed': return 'border-l-emerald-500 bg-emerald-50/50';
      default: return 'border-l-gray-500';
    }
  };

  const getStatusBadge = () => {
    switch (order.status) {
      case 'new':
        return <Badge className="bg-red-100 text-red-600 hover:bg-red-100">NUOVO</Badge>;
      case 'in_progress':
        return <Badge className="bg-amber-100 text-amber-600 hover:bg-amber-100">IN CORSO</Badge>;
      case 'completed':
        return <Badge className="bg-emerald-100 text-emerald-600 hover:bg-emerald-100">PRONTO</Badge>;
      default:
        return null;
    }
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('it-IT', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const getOrderAge = () => {
    const now = new Date();
    const orderTime = new Date(order.createdAt);
    const diffMinutes = Math.floor((now.getTime() - orderTime.getTime()) / (1000 * 60));
    return diffMinutes;
  };

  const isUrgent = getOrderAge() > 20 && order.status !== 'completed';

  return (
    <Card 
      className={cn(
        "border-l-4 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-1",
        getStatusColor(),
        order.status === 'completed' && "opacity-75"
      )}
      data-testid={`card-order-${order.id}`}
    >
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-3">
          <div className="flex items-center space-x-2">
            <Badge 
              variant={order.status === 'new' ? 'destructive' : order.status === 'in_progress' ? 'secondary' : 'default'}
              className={cn(
                "font-bold",
                order.status === 'new' && "bg-red-100 text-red-800 hover:bg-red-100",
                order.status === 'in_progress' && "bg-amber-100 text-amber-800 hover:bg-amber-100",
                order.status === 'completed' && "bg-emerald-100 text-emerald-800 hover:bg-emerald-100"
              )}
              data-testid={`badge-table-${order.id}`}
            >
              Tavolo {order.tableNumber}
            </Badge>
            {isUrgent && (
              <Badge className="bg-red-500 text-white animate-pulse" data-testid={`badge-priority-${order.id}`}>
                PRIORITÀ
              </Badge>
            )}
            {!isUrgent && getStatusBadge()}
          </div>
          <div className="text-right">
            <div className="text-xs text-muted-foreground" data-testid={`text-time-${order.id}`}>
              {formatTime(order.createdAt)}
            </div>
            <div className="text-xs text-muted-foreground" data-testid={`text-order-id-${order.id}`}>
              #{order.id.slice(-4)}
            </div>
          </div>
        </div>

        <div className="space-y-2 mb-4">
          {order.items.map((item, index) => (
            <div key={item.id} className="flex justify-between items-center py-1">
              <span className="font-medium text-foreground" data-testid={`text-item-name-${order.id}-${index}`}>
                {item.name}
              </span>
              <Badge variant="secondary" className="font-bold" data-testid={`badge-quantity-${order.id}-${index}`}>
                {item.quantity}x
              </Badge>
            </div>
          ))}
        </div>

        {order.notes && (
          <div className={cn(
            "text-sm mb-4",
            isUrgent ? "text-red-600 font-medium" : "text-muted-foreground"
          )} data-testid={`text-notes-${order.id}`}>
            {isUrgent && "⚠️ "}
            {order.notes}
            {isUrgent && ` - In attesa da ${getOrderAge()} min`}
          </div>
        )}

        {order.status === 'in_progress' && (
          <div className="flex items-center justify-between text-sm text-amber-600 mb-4">
            <span className="font-medium">Tempo di cottura:</span>
            <span className="font-bold" data-testid={`text-cooking-time-${order.id}`}>
              {getOrderAge()} min
            </span>
          </div>
        )}

        {order.status === 'completed' && (
          <div className="flex items-center justify-center text-emerald-600 py-2 mb-4">
            <Check className="h-4 w-4 mr-2" />
            <span className="font-medium">Ordine Completato</span>
          </div>
        )}

        {order.status !== 'completed' && (
          <div className="flex space-x-2">
            {order.status === 'new' && (
              <>
                <Button
                  className={cn(
                    "flex-1",
                    isUrgent ? "bg-red-500 hover:bg-red-600" : "bg-amber-500 hover:bg-amber-600"
                  )}
                  onClick={() => updateStatusMutation.mutate('in_progress')}
                  disabled={updateStatusMutation.isPending}
                  data-testid={`button-start-order-${order.id}`}
                >
                  {isUrgent ? <Flame className="h-4 w-4 mr-2" /> : <Clock className="h-4 w-4 mr-2" />}
                  {isUrgent ? 'Urgente' : 'Inizia'}
                </Button>
                <Button
                  className="flex-1 bg-emerald-500 hover:bg-emerald-600"
                  onClick={() => updateStatusMutation.mutate('completed')}
                  disabled={updateStatusMutation.isPending}
                  data-testid={`button-complete-order-${order.id}`}
                >
                  <Check className="h-4 w-4 mr-2" />
                  Pronto
                </Button>
              </>
            )}
            {order.status === 'in_progress' && (
              <Button
                className="w-full bg-emerald-500 hover:bg-emerald-600"
                onClick={() => updateStatusMutation.mutate('completed')}
                disabled={updateStatusMutation.isPending}
                data-testid={`button-complete-order-${order.id}`}
              >
                <Check className="h-4 w-4 mr-2" />
                Ordine Pronto
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
