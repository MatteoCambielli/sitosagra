import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { insertOrderSchema, type OrderWithItems } from "@shared/schema";
import { z } from "zod";
import { Plus, Trash2, Send } from "lucide-react";

const orderFormSchema = insertOrderSchema.extend({
  items: z.array(z.object({
    name: z.string().min(1, "Nome piatto richiesto"),
    quantity: z.number().min(1, "Quantità deve essere almeno 1"),
  })).min(1, "Almeno un piatto richiesto"),
});

type OrderFormData = z.infer<typeof orderFormSchema>;

export default function OrderEntryPanel() {
  const { toast } = useToast();
  
  const form = useForm<OrderFormData>({
    resolver: zodResolver(orderFormSchema),
    defaultValues: {
      tableNumber: 1,
      status: "new",
      notes: "",
      items: [{ name: "", quantity: 1 }],
    },
  });

  // Query for stats
  const { data: orders } = useQuery<OrderWithItems[]>({
    queryKey: ['/api/orders'],
  });

  const createOrderMutation = useMutation({
    mutationFn: async (data: OrderFormData) => {
      const { items, ...order } = data;
      const response = await apiRequest('POST', '/api/orders', { order, items });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
      toast({
        title: "Ordine creato con successo!",
        description: `Ordine per tavolo ${form.getValues('tableNumber')} inviato alla cucina.`,
      });
      form.reset({
        tableNumber: 1,
        status: "new",
        notes: "",
        items: [{ name: "", quantity: 1 }],
      });
    },
    onError: (error) => {
      toast({
        title: "Errore",
        description: "Impossibile creare l'ordine. Riprova.",
        variant: "destructive",
      });
    },
  });

  const addOrderItem = () => {
    const currentItems = form.getValues('items');
    form.setValue('items', [...currentItems, { name: "", quantity: 1 }]);
  };

  const removeOrderItem = (index: number) => {
    const currentItems = form.getValues('items');
    if (currentItems.length > 1) {
      form.setValue('items', currentItems.filter((_, i) => i !== index));
    }
  };

  const onSubmit = (data: OrderFormData) => {
    createOrderMutation.mutate(data);
  };

  const stats = {
    newOrders: orders?.filter(o => o.status === 'new').length || 0,
    inProgressOrders: orders?.filter(o => o.status === 'in_progress').length || 0,
    completedToday: orders?.filter(o => o.status === 'completed').length || 0,
  };

  return (
    <div className="w-full lg:w-1/3 bg-card border-r border-border p-6 overflow-y-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-foreground mb-2">Nuovo Ordine</h2>
        <p className="text-muted-foreground">Inserisci i dettagli dell'ordine</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Table Number */}
          <FormField
            control={form.control}
            name="tableNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Numero Tavolo</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    placeholder="Es. 15"
                    min={1}
                    max={999}
                    className="text-lg"
                    data-testid="input-table-number"
                    {...field}
                    onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Order Items */}
          <div>
            <FormLabel className="block mb-2">Ordini</FormLabel>
            <div className="space-y-3">
              {form.watch('items').map((item, index) => (
                <div key={index} className="flex items-center space-x-3 p-3 bg-secondary rounded-lg border border-border">
                  <FormField
                    control={form.control}
                    name={`items.${index}.name`}
                    render={({ field }) => (
                      <FormControl>
                        <Input
                          placeholder="Es. Pizza Margherita"
                          className="flex-1"
                          data-testid={`input-item-name-${index}`}
                          {...field}
                        />
                      </FormControl>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`items.${index}.quantity`}
                    render={({ field }) => (
                      <FormControl>
                        <Input
                          type="number"
                          min={1}
                          className="w-16 text-center"
                          data-testid={`input-item-quantity-${index}`}
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                        />
                      </FormControl>
                    )}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeOrderItem(index)}
                    disabled={form.watch('items').length === 1}
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                    data-testid={`button-remove-item-${index}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
            
            <Button
              type="button"
              variant="outline"
              className="mt-3 w-full"
              onClick={addOrderItem}
              data-testid="button-add-item"
            >
              <Plus className="h-4 w-4 mr-2" />
              Aggiungi Piatto
            </Button>
            {form.formState.errors.items && (
              <p className="text-sm text-destructive mt-2">
                {form.formState.errors.items.message}
              </p>
            )}
          </div>

          {/* Notes */}
          <FormField
            control={form.control}
            name="notes"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Note Aggiuntive</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Allergie, preferenze cottura, etc..."
                    rows={3}
                    className="resize-none"
                    data-testid="textarea-notes"
                    {...field}
                    value={field.value || ""}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full py-4 text-lg"
            disabled={createOrderMutation.isPending}
            data-testid="button-submit-order"
          >
            {createOrderMutation.isPending ? (
              "Invio in corso..."
            ) : (
              <>
                <Send className="h-5 w-5 mr-2" />
                Invia Ordine
              </>
            )}
          </Button>
        </form>
      </Form>

      {/* Quick Stats */}
      <div className="mt-8 grid grid-cols-3 gap-3">
        <Card className="bg-red-50 border-red-200">
          <CardContent className="p-3 text-center">
            <div className="text-2xl font-bold text-red-600" data-testid="stat-new-orders">
              {stats.newOrders}
            </div>
            <div className="text-xs text-red-600 font-medium">Nuovi</div>
          </CardContent>
        </Card>
        <Card className="bg-amber-50 border-amber-200">
          <CardContent className="p-3 text-center">
            <div className="text-2xl font-bold text-amber-600" data-testid="stat-in-progress-orders">
              {stats.inProgressOrders}
            </div>
            <div className="text-xs text-amber-600 font-medium">In Corso</div>
          </CardContent>
        </Card>
        <Card className="bg-emerald-50 border-emerald-200">
          <CardContent className="p-3 text-center">
            <div className="text-2xl font-bold text-emerald-600" data-testid="stat-completed-orders">
              {stats.completedToday}
            </div>
            <div className="text-xs text-emerald-600 font-medium">Completati</div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
