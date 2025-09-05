import { useEffect, useRef, useState } from 'react';
import { queryClient } from '@/lib/queryClient';
import { useSagraAuth } from '@/hooks/use-sagra-auth';

export function useWebSocket() {
  const ws = useRef<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const { sagra } = useSagraAuth();

  useEffect(() => {
    // Only connect if user is authenticated
    if (!sagra) {
      if (ws.current) {
        ws.current.close();
        ws.current = null;
        setIsConnected(false);
      }
      return;
    }

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    ws.current = new WebSocket(wsUrl);

    ws.current.onopen = () => {
      setIsConnected(true);
      console.log('Connected to WebSocket');
    };

    ws.current.onclose = () => {
      setIsConnected(false);
      console.log('Disconnected from WebSocket');
    };

    ws.current.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'order_update') {
          // Invalidate orders cache to trigger refetch
          queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
        }
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error);
      }
    };

    return () => {
      ws.current?.close();
    };
  }, [sagra]); // Depend on sagra to reconnect when auth state changes

  return { isConnected };
}
