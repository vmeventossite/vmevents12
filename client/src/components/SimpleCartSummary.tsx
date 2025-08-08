import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ShoppingCart, Trash2 } from 'lucide-react';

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

interface SimpleCartSummaryProps {
  cart: CartItem[];
  onUpdateQuantity: (productId: number, delta: number) => void;
  onProceedToCheckout: () => void;
}

const SimpleCartSummary: React.FC<SimpleCartSummaryProps> = ({
  cart,
  onUpdateQuantity,
  onProceedToCheckout
}) => {
  const total = cart.reduce((sum, item) => {
    const itemPrice = parseFloat(item.finalPrice || item.price);
    return sum + (itemPrice * item.quantity);
  }, 0);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  if (cart.length === 0) {
    return null;
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-gray-900 border-t border-gray-700 p-2 z-50">
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader className="pb-2">
          <CardTitle className="text-white flex items-center text-sm">
            <ShoppingCart className="h-4 w-4 mr-2" />
            Carrinho ({totalItems})
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-2">
          {/* Lista de itens */}
          <div className="space-y-1 max-h-24 overflow-y-auto">
            {cart.map((item) => (
              <div key={`${item.id}-${item.customizationText || 'default'}`} className="flex justify-between items-center p-2 bg-gray-700 rounded">
                <div className="flex-1">
                  <span className="text-white text-sm">
                    {item.displayName || item.name}
                  </span>
                  {item.customizationText && (
                    <div className="text-blue-300 text-xs">
                      🎯 {item.customizationText}
                    </div>
                  )}
                  <div className="text-xs space-y-1">
                    <div className="text-gray-400">
                      Base: R$ {item.price} x {item.quantity}
                    </div>
                    {item.finalPrice && item.finalPrice !== item.price && (
                      <div className="text-red-400">
                        Acréscimo: +R$ {(parseFloat(item.finalPrice) - parseFloat(item.price)).toFixed(2)}
                      </div>
                    )}
                    <div className="text-green-400 font-medium">
                      Total: R$ {(parseFloat(item.finalPrice || item.price) * item.quantity).toFixed(2)}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <span className="text-white font-medium">
                    R$ {(parseFloat(item.finalPrice || item.price) * item.quantity).toFixed(2)}
                  </span>
                  
                  <Button
                    onClick={() => onUpdateQuantity(item.id, -item.quantity)}
                    variant="destructive"
                    size="sm"
                    className="h-6 w-6 p-0"
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* Total e botão de checkout */}
          <div className="flex justify-between items-center pt-2 border-t border-gray-600">
            <div className="text-white">
              <span className="text-base font-bold">Total: R$ {total.toFixed(2)}</span>
            </div>
            
            <Button
              onClick={onProceedToCheckout}
              className="bg-green-600 hover:bg-green-700 text-white font-medium h-10 px-4 text-sm"
            >
              Finalizar
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SimpleCartSummary;