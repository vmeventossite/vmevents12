import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Plus, Minus, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import ProductCustomizationModal from './ProductCustomizationModal';
import ProductCarousel from './ProductCarousel';

interface SimpleProduct {
  id: number;
  name: string;
  price: string;
  isPaused: boolean;
}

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

interface SimpleProductListProps {
  cart: CartItem[];
  onAddToCart: (product: SimpleProduct) => void;
  onUpdateQuantity: (productId: number, delta: number) => void;
}

const SimpleProductList: React.FC<SimpleProductListProps> = ({ 
  cart, 
  onAddToCart, 
  onUpdateQuantity 
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<SimpleProduct | null>(null);
  const { data: products = [], isLoading, error } = useQuery({
    queryKey: ['/api/products'],
    queryFn: async () => {
      const response = await fetch('/api/products');
      if (!response.ok) {
        throw new Error('Erro ao carregar produtos');
      }
      return response.json();
    }
  });

  const getProductQuantity = (productId: number) => {
    const cartItem = cart.find(item => item.id === productId);
    return cartItem ? cartItem.quantity : 0;
  };

  const handleProductClick = (product: SimpleProduct) => {
    const isCaipirinha = product.name.toLowerCase().includes('caipirinha');
    const isCopao = product.name.toLowerCase().includes('copão') || product.name.toLowerCase().includes('copao');
    const isLicor43 = product.name.toLowerCase().includes('drink de licor');
    
    if (isCaipirinha || isCopao || isLicor43) {
      setSelectedProduct(product);
      setModalOpen(true);
    } else {
      // Para produtos normais, adiciona direto
      onAddToCart(product);
    }
  };

  const handleCustomizedProductAdd = (productWithCustomization: any) => {
    onAddToCart(productWithCustomization);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-10">
        <Loader2 className="w-8 h-8 text-white animate-spin" />
        <span className="ml-2 text-white">Carregando produtos...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center text-white py-10">
        <p className="text-red-400">Erro ao carregar produtos</p>
        <p className="text-sm opacity-70 mt-2">
          Execute o SQL no Supabase Dashboard primeiro
        </p>
      </div>
    );
  }

  const availableProducts = products.filter((p: SimpleProduct) => !p.isPaused);

  if (availableProducts.length === 0) {
    return (
      <div className="text-center text-white py-10">
        <p>Nenhum produto disponível no momento</p>
      </div>
    );
  }

  // Separar produtos por categoria
  const caipirinhas = availableProducts.filter((p: SimpleProduct) => 
    p.name.toLowerCase().includes('caipirinha')
  );
  
  const copoes = availableProducts.filter((p: SimpleProduct) => 
    p.name.toLowerCase().includes('copão') || p.name.toLowerCase().includes('copao')
  );
  
  const outros = availableProducts.filter((p: SimpleProduct) => 
    !p.name.toLowerCase().includes('caipirinha') && 
    !p.name.toLowerCase().includes('copão') && 
    !p.name.toLowerCase().includes('copao')
  );

  return (
    <motion.div 
      className="space-y-8 pb-20"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >


      {/* Carrossel de Caipirinhas */}
      {caipirinhas.length > 0 && (
        <motion.div
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <div className="text-center mb-6">
            <h2 className="text-4xl font-bold text-white">CAIPIRINHAS</h2>
          </div>
          <ProductCarousel
            title=""
            products={caipirinhas}
            onProductClick={handleProductClick}
            isLoading={isLoading}
          />
        </motion.div>
      )}

      {/* Carrossel de Copões */}
      {copoes.length > 0 && (
        <motion.div
          initial={{ x: 50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <div className="text-center mb-6">
            <h2 className="text-4xl font-bold text-white">COPÕES</h2>
          </div>
          <ProductCarousel
            title=""
            products={copoes}
            onProductClick={handleProductClick}
            isLoading={isLoading}
          />
        </motion.div>
      )}

      {/* Outros produtos se existirem */}
      {outros.length > 0 && (
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <div className="text-center mb-6">
            <h2 className="text-4xl font-bold text-white">DRINKS E SHOTS</h2>
          </div>
          <ProductCarousel
            title=""
            products={outros}
            onProductClick={handleProductClick}
            isLoading={isLoading}
          />
        </motion.div>
      )}

      {/* Modal de customização */}
      <ProductCustomizationModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        product={selectedProduct}
        onAddToCart={handleCustomizedProductAdd}
      />
    </motion.div>
  );
};

export default SimpleProductList;