import React, { useState, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import AdminLogin from '@/components/admin/AdminLogin';
import SimplePedidosManager from '@/components/admin/SimplePedidosManager';
import SimpleProductManager from '@/components/admin/SimpleProductManager';
import SimpleCategoryManager from '@/components/admin/SimpleCategoryManager';

const Admin = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState("pedidos");
  const { toast } = useToast();

  const handleLogin = useCallback((password: string) => {
    if (password === "adega123") {
      setIsAuthenticated(true);
      setActiveTab("pedidos");
      toast({
        title: "Login realizado com sucesso",
        description: "Bem-vindo ao painel administrativo",
      });
    } else {
      toast({
        title: "Erro de autenticação",
        description: "Senha incorreta",
        variant: "destructive",
      });
    }
  }, [toast]);

  const handleLogout = useCallback(() => {
    setIsAuthenticated(false);
    setActiveTab("pedidos");
    toast({
      title: "Logout realizado",
      description: "Você saiu do painel administrativo",
    });
  }, [toast]);

  const handleTabChange = useCallback((value: string) => {
    setActiveTab(value);
  }, []);

  return (
    <div className="min-h-screen w-full bg-gray-900 p-4">
      <div className="max-w-6xl mx-auto">
        {isAuthenticated ? (
          <>
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-2xl font-bold text-white">Painel Administrativo</h1>
              <Button 
                variant="destructive" 
                onClick={handleLogout}
                className="text-white font-medium"
              >
                Sair
              </Button>
            </div>
            
            <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
              <TabsList className="grid grid-cols-2 mb-8 max-w-md bg-gray-700">
                <TabsTrigger 
                  value="pedidos" 
                  className="text-white font-medium data-[state=active]:bg-blue-600 data-[state=active]:text-white hover:bg-gray-600 hover:text-white"
                >
                  Pedidos
                </TabsTrigger>
                <TabsTrigger 
                  value="produtos" 
                  className="text-white font-medium data-[state=active]:bg-blue-600 data-[state=active]:text-white hover:bg-gray-600 hover:text-white"
                >
                  Produtos  
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="pedidos">
                <SimplePedidosManager />
              </TabsContent>
              
              <TabsContent value="produtos">
                <SimpleProductManager />
              </TabsContent>
            </Tabs>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center min-h-screen">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-white text-center">
                Adega Bar & Restaurante
              </h1>
              <p className="text-gray-400 text-center mt-2">Painel Administrativo</p>
            </div>
            <AdminLogin onLogin={handleLogin} />
          </div>
        )}
      </div>
    </div>
  );
};

export default Admin;