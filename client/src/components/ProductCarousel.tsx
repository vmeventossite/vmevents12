import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';

// Importar as imagens das bebidas
import caipirinhasImg from '@assets/caipirinhas_1754687950926.png';
import copaoAbsolutImg from '@assets/copaoabsolut_1754687950928.png';
import copaoJackImg from '@assets/copaojack_1754687950929.png';
import copaoJackAppleImg from '@assets/copaojackmacaverde_1754687950929.png';
import copaoJackHoneyImg from '@assets/copaojackmel_1754687950932.png';
import copaoRedLabelImg from '@assets/copaoredlabel_1754687950937.png';
import copaoTanquerayImg from '@assets/copaotanqueray_1754687950938.png';
import copaoWhiteHorseImg from '@assets/copaowhitehorse_1754687950940.png';
import drinkLicor43Img from '@assets/drinklicor43_1754687950945.png';
import licor43Img from '@assets/licor43_1754687950947.png';
import copaoSmirnoffImg from '@assets/copaosmirnoff_1754688627071.png';
import copaoPassportImg from '@assets/copaopassport_1754688664487.png';

interface Product {
  id: number;
  name: string;
  price: string;
  created_at: string;
  isPaused: boolean;
}

interface ProductCarouselProps {
  title: string;
  products: Product[];
  onProductClick: (product: Product) => void;
  isLoading?: boolean;
}

// Função para mapear produtos às suas imagens específicas
const getProductImage = (product: Product): string | undefined => {
  const productName = product.name.toLowerCase();
  
  // Caipirinhas - mesma imagem para vodka e cachaça
  if (productName.includes('caipirinha')) {
    return caipirinhasImg;
  }
  
  // Licor 43 - produtos específicos
  if (productName.includes('licor 43') || productName.includes('licor43')) {
    // Se é dose (shot), usar imagem da dose
    if (productName.includes('dose') || productName.includes('shot')) {
      return licor43Img;
    }
    // Se é drink, usar imagem do drink
    if (productName.includes('drink')) {
      return drinkLicor43Img;
    }
    // Padrão para Licor 43 genérico
    return licor43Img;
  }
  
  // Copões específicos - cada um com sua imagem correspondente
  if (productName.includes('absolut')) {
    return copaoAbsolutImg;
  }
  if (productName.includes('jack mel') || productName.includes('jack honey')) {
    return copaoJackHoneyImg;
  }
  if (productName.includes('maçã verde') || productName.includes('jack apple')) {
    return copaoJackAppleImg;
  }
  if (productName.includes('jack')) {
    return copaoJackImg;
  }
  if (productName.includes('white horse')) {
    return copaoWhiteHorseImg;
  }
  if (productName.includes('tanqueray')) {
    return copaoTanquerayImg;
  }
  if (productName.includes('red label')) {
    return copaoRedLabelImg;
  }
  if (productName.includes('smirnoff')) {
    return copaoSmirnoffImg;
  }
  if (productName.includes('passport')) {
    return copaoPassportImg;
  }
  
  // Fallback para copões não específicos
  if (productName.includes('copão') || productName.includes('copao')) {
    return copaoJackImg;
  }
  
  return undefined;
};

const ProductCarousel: React.FC<ProductCarouselProps> = ({
  title,
  products,
  onProductClick,
  isLoading = false
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 280; // Width of card + gap
      const newScrollLeft = scrollRef.current.scrollLeft + (direction === 'right' ? scrollAmount : -scrollAmount);
      
      scrollRef.current.scrollTo({
        left: newScrollLeft,
        behavior: 'smooth'
      });
    }
  };

  const checkScrollButtons = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  React.useEffect(() => {
    checkScrollButtons();
    const scrollElement = scrollRef.current;
    if (scrollElement) {
      scrollElement.addEventListener('scroll', checkScrollButtons);
      return () => scrollElement.removeEventListener('scroll', checkScrollButtons);
    }
  }, [products]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-white px-4">{title}</h2>
        <div className="flex space-x-4 px-4 overflow-hidden">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex-shrink-0 w-64 h-80 bg-gray-700 rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (products.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      {/* Header com título e controles */}
      <div className="flex items-center justify-between px-4">
        <h2 className="text-xl font-bold text-white">{title}</h2>
        <div className="flex space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => scroll('left')}
            disabled={!canScrollLeft}
            className="h-8 w-8 p-0 bg-gray-800/60 border-gray-600/40 text-white hover:bg-gray-700/60 disabled:opacity-50 backdrop-blur-md"
          >
            <ChevronLeft className="h-4 w-4 text-white" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => scroll('right')}
            disabled={!canScrollRight}
            className="h-8 w-8 p-0 bg-gray-800/60 border-gray-600/40 text-white hover:bg-gray-700/60 disabled:opacity-50 backdrop-blur-md"
          >
            <ChevronRight className="h-4 w-4 text-white" />
          </Button>
        </div>
      </div>

      {/* Carrossel */}
      <div 
        ref={scrollRef}
        className="flex space-x-3 px-3 overflow-x-auto scrollbar-hide scroll-smooth snap-x snap-mandatory"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        <AnimatePresence>
          {products.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ 
                duration: 0.3, 
                delay: index * 0.05
              }}
              whileHover={{ 
                scale: 1.02, 
                y: -3,
                transition: { duration: 0.2 }
              }}
              whileTap={{ scale: 0.98 }}
              className="flex-shrink-0 w-[280px] max-w-[85vw] snap-center"
            >
              <Card className="bg-gray-800/60 border-gray-700/40 overflow-hidden h-80 cursor-pointer group backdrop-blur-md shadow-lg">
                <CardContent className="p-0 h-full flex flex-col">
                  {/* Imagem do produto */}
                  <div className="relative h-48 bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                    
                    {/* Imagem real do produto */}
                    {getProductImage(product) ? (
                      <img 
                        src={getProductImage(product)} 
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                    ) : (
                      <div className="text-center z-10">
                        <div className="w-16 h-16 bg-gray-600 rounded-full flex items-center justify-center mb-2 mx-auto group-hover:bg-gray-500 transition-colors">
                          <svg className="w-8 h-8 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <p className="text-gray-400 text-xs">Imagem em breve</p>
                      </div>
                    )}
                    
                    {/* Badge do preço sobreposto */}
                    <div className="absolute top-3 right-3 bg-green-600/90 text-white px-2 py-1 rounded-full text-sm font-bold backdrop-blur-sm">
                      R$ {product.price}
                    </div>
                  </div>

                  {/* Conteúdo do card */}
                  <div className="p-4 flex flex-col flex-1 justify-between">
                    <div>
                      <h3 className="text-white font-semibold text-lg mb-2 line-clamp-2 group-hover:text-blue-300 transition-colors">
                        {product.name}
                      </h3>
                      <p className="text-gray-400 text-sm mb-3">
                        Produto premium disponível
                      </p>
                    </div>

                    {/* Botão de adicionar */}
                    <Button
                      onClick={(e) => {
                        e.stopPropagation();
                        onProductClick(product);
                      }}
                      className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2 transition-colors duration-200"
                      data-testid={`button-add-product-${product.id}`}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Adicionar
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Indicador de scroll para mobile */}
      {products.length > 1 && (
        <div className="flex justify-center space-x-1 px-4">
          {products.map((_, index) => (
            <div
              key={index}
              className="w-2 h-2 rounded-full bg-gray-600"
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductCarousel;