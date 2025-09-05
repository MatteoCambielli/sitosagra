import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useSagraAuth } from "@/hooks/use-sagra-auth";
import { insertSagraSchema, loginSagraSchema, type InsertSagra, type LoginSagra } from "@shared/schema";
import { Redirect } from "wouter";
import { Utensils, Users, MapPin } from "lucide-react";

export default function SagraAuth() {
  const { sagra, loginMutation, registerMutation } = useSagraAuth();
  const [activeTab, setActiveTab] = useState("login");

  // Redirect if already logged in
  if (sagra) {
    return <Redirect to="/" />;
  }

  const loginForm = useForm<LoginSagra>({
    resolver: zodResolver(loginSagraSchema),
    defaultValues: {
      name: "",
      password: "",
    },
  });

  const registerForm = useForm<InsertSagra>({
    resolver: zodResolver(insertSagraSchema),
    defaultValues: {
      name: "",
      password: "",
    },
  });

  const onLogin = (data: LoginSagra) => {
    loginMutation.mutate(data);
  };

  const onRegister = (data: InsertSagra) => {
    registerMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        {/* Left side - Hero */}
        <div className="text-center lg:text-left space-y-6">
          <div className="flex items-center justify-center lg:justify-start space-x-3">
            <div className="bg-orange-500 p-3 rounded-full">
              <Utensils className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900">Gestionale Sagra</h1>
          </div>
          
          <h2 className="text-2xl lg:text-3xl font-semibold text-gray-800">
            Sistema di gestione ordini per sagre di paese
          </h2>
          
          <p className="text-lg text-gray-600 max-w-md mx-auto lg:mx-0">
            Gestisci facilmente gli ordini della tua sagra con aggiornamenti in tempo reale tra bancone e cucina.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-md mx-auto lg:mx-0">
            <div className="flex items-center space-x-3 p-4 bg-white rounded-lg shadow-sm">
              <Users className="h-6 w-6 text-orange-500" />
              <div>
                <div className="font-medium text-gray-900">Gestione Ordini</div>
                <div className="text-sm text-gray-600">Inserimento veloce</div>
              </div>
            </div>
            
            <div className="flex items-center space-x-3 p-4 bg-white rounded-lg shadow-sm">
              <MapPin className="h-6 w-6 text-orange-500" />
              <div>
                <div className="font-medium text-gray-900">Vista Cucina</div>
                <div className="text-sm text-gray-600">Tempo reale</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right side - Auth Forms */}
        <div className="flex justify-center">
          <Card className="w-full max-w-md shadow-lg">
            <CardHeader className="text-center">
              <CardTitle>Accesso Sagra</CardTitle>
              <CardDescription>
                Accedi o registra la tua sagra per iniziare
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="login" data-testid="tab-login">Accedi</TabsTrigger>
                  <TabsTrigger value="register" data-testid="tab-register">Registra</TabsTrigger>
                </TabsList>
                
                <TabsContent value="login" className="mt-6">
                  <Form {...loginForm}>
                    <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-4">
                      <FormField
                        control={loginForm.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nome Sagra</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Es. Sagra della Porchetta"
                                data-testid="input-login-name"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={loginForm.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Password</FormLabel>
                            <FormControl>
                              <Input
                                type="password"
                                placeholder="Password della sagra"
                                data-testid="input-login-password"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <Button
                        type="submit"
                        className="w-full"
                        disabled={loginMutation.isPending}
                        data-testid="button-login"
                      >
                        {loginMutation.isPending ? "Accesso in corso..." : "Accedi"}
                      </Button>
                    </form>
                  </Form>
                </TabsContent>
                
                <TabsContent value="register" className="mt-6">
                  <Form {...registerForm}>
                    <form onSubmit={registerForm.handleSubmit(onRegister)} className="space-y-4">
                      <FormField
                        control={registerForm.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nome Sagra</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Es. Sagra della Porchetta"
                                data-testid="input-register-name"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={registerForm.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Password</FormLabel>
                            <FormControl>
                              <Input
                                type="password"
                                placeholder="Crea una password sicura"
                                data-testid="input-register-password"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <Button
                        type="submit"
                        className="w-full"
                        disabled={registerMutation.isPending}
                        data-testid="button-register"
                      >
                        {registerMutation.isPending ? "Registrazione..." : "Registra Sagra"}
                      </Button>
                    </form>
                  </Form>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}