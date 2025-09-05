import { createContext, ReactNode, useContext } from "react";
import {
  useQuery,
  useMutation,
  UseMutationResult,
} from "@tanstack/react-query";
import { insertSagraSchema, loginSagraSchema, type InsertSagra, type LoginSagra } from "@shared/schema";
import { getQueryFn, apiRequest, queryClient } from "../lib/queryClient";
import { useToast } from "@/hooks/use-toast";

type SagraUser = {
  id: string;
  name: string;
};

type SagraAuthContextType = {
  sagra: SagraUser | null;
  isLoading: boolean;
  error: Error | null;
  loginMutation: UseMutationResult<SagraUser, Error, LoginSagra>;
  logoutMutation: UseMutationResult<void, Error, void>;
  registerMutation: UseMutationResult<SagraUser, Error, InsertSagra>;
};

export const SagraAuthContext = createContext<SagraAuthContextType | null>(null);

export function SagraAuthProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  
  const {
    data: sagra,
    error,
    isLoading,
  } = useQuery<SagraUser | undefined, Error>({
    queryKey: ["/api/current-sagra"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });

  const loginMutation = useMutation({
    mutationFn: async (credentials: LoginSagra) => {
      const res = await apiRequest("POST", "/api/login-sagra", credentials);
      return await res.json();
    },
    onSuccess: (sagra: SagraUser) => {
      queryClient.setQueryData(["/api/current-sagra"], sagra);
      toast({
        title: "Accesso effettuato!",
        description: `Benvenuto nella sagra ${sagra.name}`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Errore di accesso",
        description: error.message || "Nome sagra o password non corretti",
        variant: "destructive",
      });
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (credentials: InsertSagra) => {
      const res = await apiRequest("POST", "/api/register-sagra", credentials);
      return await res.json();
    },
    onSuccess: (sagra: SagraUser) => {
      queryClient.setQueryData(["/api/current-sagra"], sagra);
      toast({
        title: "Sagra registrata!",
        description: `Sagra ${sagra.name} creata con successo`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Errore nella registrazione",
        description: error.message || "Impossibile registrare la sagra",
        variant: "destructive",
      });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/logout-sagra");
    },
    onSuccess: () => {
      queryClient.setQueryData(["/api/current-sagra"], null);
      toast({
        title: "Logout effettuato",
        description: "Arrivederci!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Errore nel logout",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return (
    <SagraAuthContext.Provider
      value={{
        sagra: sagra ?? null,
        isLoading,
        error,
        loginMutation,
        logoutMutation,
        registerMutation,
      }}
    >
      {children}
    </SagraAuthContext.Provider>
  );
}

export function useSagraAuth() {
  const context = useContext(SagraAuthContext);
  if (!context) {
    throw new Error("useSagraAuth must be used within a SagraAuthProvider");
  }
  return context;
}