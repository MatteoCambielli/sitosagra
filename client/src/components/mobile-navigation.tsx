import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Plus, List } from "lucide-react";
import { cn } from "@/lib/utils";

interface MobileNavigationProps {
  activeView: 'entry' | 'kitchen';
  onViewChange: (view: 'entry' | 'kitchen') => void;
}

export default function MobileNavigation({ activeView, onViewChange }: MobileNavigationProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-card border-t border-border">
      <div className="flex">
        <Button
          variant="ghost"
          className={cn(
            "flex-1 flex flex-col items-center justify-center py-3 rounded-none border-r border-border h-auto",
            activeView === 'entry' && "text-primary bg-primary/10"
          )}
          onClick={() => onViewChange('entry')}
          data-testid="button-switch-to-entry"
        >
          <Plus className="h-5 w-5 mb-1" />
          <span className="text-xs font-medium">Nuovo Ordine</span>
        </Button>
        <Button
          variant="ghost"
          className={cn(
            "flex-1 flex flex-col items-center justify-center py-3 rounded-none h-auto",
            activeView === 'kitchen' && "text-primary bg-primary/10"
          )}
          onClick={() => onViewChange('kitchen')}
          data-testid="button-switch-to-kitchen"
        >
          <List className="h-5 w-5 mb-1" />
          <span className="text-xs font-medium">Vista Cucina</span>
        </Button>
      </div>
    </div>
  );
}
