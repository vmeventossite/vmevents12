import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Plus } from 'lucide-react';

interface Product {
  id: number;
  name: string;
  price: string;
}

interface ProductCustomizationModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
  onAddToCart: (productWithCustomization: any) => void;
}

const ProductCustomizationModal: React.FC<ProductCustomizationModalProps> = ({
  isOpen,
  onClose,
  product,
  onAddToCart
}) => {
  const [selectedFruit, setSelectedFruit] = useState<string>('');
  const [selectedIce, setSelectedIce] = useState<string>('');
  const [selectedDrink, setSelectedDrink] = useState<string>('');
  const [currentStep, setCurrentStep] = useState<'fruit' | 'ice' | 'drink'>('fruit');

  // Verificar tipo de produto pela categoria ou nome
  const isCaipirinha = product ? (
    (product as any).category === 'caipirinha' || 
    product.name.toLowerCase().includes('caipirinha')
  ) : false;
  
  const isCopao = product ? (
    (product as any).category === 'copao' || 
    product.name.toLowerCase().includes('copão') || 
    product.name.toLowerCase().includes('copao')
  ) : false;
  
  const isLicor43 = product ? (
    (product as any).category === 'licor43' || 
    product.name.toLowerCase().includes('drink de licor')
  ) : false;

  const fruitOptions = [
    { value: 'limao', label: '🍋 Limão', price: 0 },
    { value: 'morango', label: '🍓 Morango', price: 0 },
    { value: 'maracuja', label: '🥭 Maracujá', price: 0 },
    { value: 'kiwi', label: '🥝 Kiwi', price: 0 }
  ];

  const iceOptions = [
    { value: 'agua', label: '💧 Gelo de Água', price: 0 },
    { value: 'coco', label: '🥥 Gelo de Coco', price: 0 },
    { value: 'melancia', label: '🍉 Gelo de Melancia', price: 0 },
    { value: 'maracuja', label: '🥭 Gelo de Maracujá', price: 0 }
  ];

  const drinkOptions = [
    { value: 'energetico-tradicional', label: '⚡ Energético Tradicional', price: 0 },
    { value: 'energetico-melancia', label: '🍉 Energético Melancia', price: 0 },
    { value: 'energetico-morango', label: '🍓 Energético Morango', price: 0 },
    { value: 'energetico-tropical', label: '🌴 Energético Tropical', price: 0 },
    { value: 'redbull-tradicional', label: '🔴 Red Bull Tradicional', price: 15 },
    { value: 'redbull-melancia', label: '🔴🍉 Red Bull Melancia', price: 15 },
    { value: 'redbull-morango-pessego', label: '🔴🍓🍑 Red Bull Morango c/ Pêssego', price: 15 },
    { value: 'redbull-tropical', label: '🔴🌴 Red Bull Tropical', price: 15 }
  ];

  // Reset estado quando modal abre/fecha
  useEffect(() => {
    if (isOpen && product) {
      setSelectedFruit('');
      setSelectedIce('');
      setSelectedDrink('');
      
      if (isCaipirinha || isLicor43) {
        setCurrentStep('fruit');
      } else if (isCopao) {
        setCurrentStep('ice');
      }
    }
  }, [isOpen, product, isCaipirinha, isCopao, isLicor43]);

  const handleClose = () => {
    onClose();
  };

  const calculateTotalPrice = () => {
    if (!product) return 0;
    
    const basePrice = parseFloat(product.price);
    let extraPrice = 0;
    
    // Adicionar preço do Red Bull se selecionado
    if (selectedDrink && selectedDrink.includes('redbull')) {
      console.log('🔴 Red Bull detectado:', selectedDrink);
      const drink = drinkOptions.find(d => d.value === selectedDrink);
      if (drink && drink.price > 0) {
        extraPrice += drink.price; // Red Bull adiciona R$ 15,00
        console.log('💰 Acréscimo Red Bull:', extraPrice);
      }
    }
    
    const total = basePrice + extraPrice;
    console.log('📊 Cálculo final:', basePrice, '+', extraPrice, '=', total);
    return total;
  };

  const handleNext = () => {
    if (isCaipirinha || isLicor43) {
      if (selectedFruit) {
        handleAddToCart();
      }
    } else if (isCopao) {
      if (currentStep === 'ice' && selectedIce) {
        setCurrentStep('drink');
      } else if (currentStep === 'drink' && selectedDrink) {
        handleAddToCart();
      }
    }
  };

  const handleAddToCart = () => {
    if (!product) return;
    
    const customization: any = {};
    let customizationText = '';

    if ((isCaipirinha || isLicor43) && selectedFruit) {
      const fruit = fruitOptions.find(f => f.value === selectedFruit);
      customization.fruit = selectedFruit;
      customizationText = fruit?.label || '';
    }

    if (isCopao) {
      if (selectedIce) {
        const ice = iceOptions.find(i => i.value === selectedIce);
        customization.ice = selectedIce;
        customizationText += ice?.label || '';
      }
      if (selectedDrink) {
        const drink = drinkOptions.find(d => d.value === selectedDrink);
        customization.drink = selectedDrink;
        customizationText += (customizationText ? ' + ' : '') + (drink?.label || '');
      }
    }

    const finalPrice = calculateTotalPrice();
    console.log('🛒 Adicionando ao carrinho:', {
      name: product.name,
      basePrice: product.price,
      finalPrice: finalPrice.toFixed(2),
      customizationText,
      selectedDrink
    });

    const productWithCustomization = {
      ...product,
      customization,
      customizationText,
      finalPrice: finalPrice.toFixed(2),
      displayName: `${product.name}${customizationText ? ` (${customizationText})` : ''}`
    };

    onAddToCart(productWithCustomization);
    handleClose();
  };

  const renderContent = () => {
    if (isCaipirinha || isLicor43) {
      return (
        <div className="space-y-4">
          <h3 className="text-white font-medium text-center">
            {isCaipirinha ? 'Escolha a fruta para sua caipirinha:' : 'Escolha a fruta para seu drink:'}
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {fruitOptions.map((fruit) => (
              <Card
                key={fruit.value}
                className={`cursor-pointer transition-all ${
                  selectedFruit === fruit.value
                    ? 'bg-green-600 border-green-500'
                    : 'bg-gray-700 border-gray-600 hover:bg-gray-600'
                }`}
                onClick={() => setSelectedFruit(fruit.value)}
              >
                <CardContent className="p-4 text-center">
                  <p className="text-white font-medium">{fruit.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      );
    }

    if (isCopao) {
      if (currentStep === 'ice') {
        return (
          <div className="space-y-4">
            <h3 className="text-white font-medium text-center">Escolha o tipo de gelo:</h3>
            <div className="grid grid-cols-2 gap-3">
              {iceOptions.map((ice) => (
                <Card
                  key={ice.value}
                  className={`cursor-pointer transition-all ${
                    selectedIce === ice.value
                      ? 'bg-blue-600 border-blue-500'
                      : 'bg-gray-700 border-gray-600 hover:bg-gray-600'
                  }`}
                  onClick={() => setSelectedIce(ice.value)}
                >
                  <CardContent className="p-4 text-center">
                    <p className="text-white font-medium">{ice.label}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );
      }

      if (currentStep === 'drink') {
        return (
          <div className="space-y-4">
            <h3 className="text-white font-medium text-center">Escolha a bebida energética:</h3>
            <div className="grid grid-cols-1 gap-3">
              {drinkOptions.map((drink) => (
                <Card
                  key={drink.value}
                  className={`cursor-pointer transition-all ${
                    selectedDrink === drink.value
                      ? 'bg-purple-600 border-purple-500'
                      : 'bg-gray-700 border-gray-600 hover:bg-gray-600'
                  }`}
                  onClick={() => setSelectedDrink(drink.value)}
                >
                  <CardContent className="p-4">
                    <div className="flex justify-between items-center">
                      <p className="text-white font-medium">{drink.label}</p>
                      {drink.price > 0 && (
                        <Badge className="bg-red-600 text-white">
                          +R$ {drink.price.toFixed(2)}
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );
      }
    }

    return null;
  };

  const canProceed = () => {
    if (isCaipirinha || isLicor43) return selectedFruit;
    if (isCopao) {
      if (currentStep === 'ice') return selectedIce;
      if (currentStep === 'drink') return selectedDrink;
    }
    return false;
  };

  const getButtonText = () => {
    if (isCaipirinha || isLicor43) return 'Adicionar ao Carrinho';
    if (isCopao) {
      if (currentStep === 'ice') return 'Próximo: Escolher Bebida';
      if (currentStep === 'drink') return `Adicionar - R$ ${calculateTotalPrice().toFixed(2)}`;
    }
    return 'Continuar';
  };

  // Se não é caipirinha, copão ou licor43, não renderiza
  if (!product || (!isCaipirinha && !isCopao && !isLicor43)) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="bg-gray-800 border-gray-700 w-[95vw] max-w-md mx-auto max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-white text-lg leading-tight">
            Personalizar: {product.name}
          </DialogTitle>
          <div className="text-gray-400 space-y-1 text-sm">
            <p>Preço base: R$ {product.price}</p>
            {isCopao && currentStep === 'drink' && selectedDrink && selectedDrink.includes('redbull') && (
              <p className="text-red-400 font-medium">
                Red Bull: +R$ 15,00 → Total: R$ {calculateTotalPrice().toFixed(2)}
              </p>
            )}
          </div>
        </DialogHeader>

        <div className="py-2 max-h-[50vh] overflow-y-auto">
          {renderContent()}
        </div>

        <div className="flex gap-2 pt-2">
          <Button
            variant="outline"
            onClick={handleClose}
            className="flex-1 h-12 border-gray-600 text-gray-300 hover:bg-gray-700 hover:text-white text-sm"
          >
            Cancelar
          </Button>
          <Button
            onClick={handleNext}
            disabled={!canProceed()}
            className="flex-1 h-12 bg-green-600 hover:bg-green-700 text-white disabled:bg-gray-500 disabled:text-gray-300 text-sm"
          >
            {getButtonText()}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ProductCustomizationModal;