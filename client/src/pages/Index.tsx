import React, { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import PageLayout from '../components/PageLayout';
import AdminLink from '../components/AdminLink';
import SimpleProductList from '../components/SimpleProductList';
import SimpleCartSummary from '../components/SimpleCartSummary';
import SimpleCheckout from '../components/SimpleCheckout';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { CheckCircle } from 'lucide-react';

interface CartItem {
  id: number;
  name: string;
  price: string;
  quantity: number;
  customization?: any;
  customizationText?: string;
  finalPrice?: string;
  displayName?: string;
}

interface SimpleProduct {
  id: number;
  name: string;
  price: string;
  isPaused: boolean;
}

const Index = () => {
  const { toast } = useToast();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [currentView, setCurrentView] = useState<'products' | 'checkout'>('products');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [lastOrderCode, setLastOrderCode] = useState('');

  const handleAddToCart = (product: any) => {
    console.log('🛒 Produto recebido no carrinho:', {
      name: product.name,
      price: product.price,
      finalPrice: product.finalPrice,
      customizationText: product.customizationText,
      displayName: product.displayName
    });

    setCart(prevCart => {
      const existingItem = prevCart.find(item => 
        item.id === product.id && 
        JSON.stringify(item.customization) === JSON.stringify(product.customization)
      );
      
      if (existingItem) {
        return prevCart.map(item =>
          item.id === product.id && 
          JSON.stringify(item.customization) === JSON.stringify(product.customization)
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        const cartItem = { 
          ...product, 
          quantity: 1,
          finalPrice: product.finalPrice || product.price,
          displayName: product.displayName || product.name,
          customizationText: product.customizationText || ''
        };
        console.log('🛒 Item final adicionado:', cartItem);
        return [...prevCart, cartItem];
      }
    });

    toast({
      title: "Produto adicionado",
      description: `${product.displayName || product.name} foi adicionado ao carrinho`
    });
  };

  const handleUpdateQuantity = (productId: number, delta: number) => {
    setCart(prevCart => {
      return prevCart.map(item => {
        if (item.id === productId) {
          const newQuantity = item.quantity + delta;
          return newQuantity <= 0 ? null : { ...item, quantity: newQuantity };
        }
        return item;
      }).filter(Boolean) as CartItem[];
    });
  };

  const handleProceedToCheckout = () => {
    if (cart.length === 0) {
      toast({
        title: "Carrinho vazio",
        description: "Adicione produtos ao carrinho primeiro",
        variant: "destructive"
      });
      return;
    }
    setCurrentView('checkout');
  };

  const handleOrderComplete = (codigoPedido: string) => {
    setLastOrderCode(codigoPedido);
    setCart([]);
    setCurrentView('products');
    setShowSuccessModal(true);
  };

  const handleBackToProducts = () => {
    setCurrentView('products');
  };

  return (
    <PageLayout>
      <div className="min-h-screen">


        <AnimatePresence mode="wait">
          {currentView === 'products' ? (
            <div className="space-y-6">
              <SimpleProductList
                cart={cart}
                onAddToCart={handleAddToCart}
                onUpdateQuantity={handleUpdateQuantity}
              />
              
              <SimpleCartSummary
                cart={cart}
                onUpdateQuantity={handleUpdateQuantity}
                onProceedToCheckout={handleProceedToCheckout}
              />
            </div>
          ) : (
            <SimpleCheckout
              cart={cart}
              onBack={handleBackToProducts}
              onOrderComplete={handleOrderComplete}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Modal de sucesso */}
      <Dialog open={showSuccessModal} onOpenChange={setShowSuccessModal}>
        <DialogContent className="bg-gray-800 border-gray-700">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center">
              <CheckCircle className="h-6 w-6 text-green-400 mr-2" />
              Pedido Realizado com Sucesso!
            </DialogTitle>
          </DialogHeader>
          <div className="text-center py-4">
            <p className="text-white mb-2">
              Seu pedido foi registrado com o código:
            </p>
            <p className="text-2xl font-bold text-green-400">
              #{lastOrderCode}
            </p>
            <p className="text-gray-400 text-sm mt-4">
              Obrigado pela preferência!
            </p>
          </div>
        </DialogContent>
      </Dialog>
      
      <AdminLink />
    </PageLayout>
  );
};

export default Index;