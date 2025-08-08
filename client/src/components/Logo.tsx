import React, { useState } from 'react';
import { motion } from 'framer-motion';
import ImageModal from './ImageModal';

const Logo: React.FC = () => {
  const [timestamp, setTimestamp] = useState(Date.now());

  const [images, setImages] = useState([
    {
      src: `https://adegavm.shop/logo.gif?t=${timestamp}`,
      alt: "Logotipo da Loja",
      fallbackSrc: "/placeholder.svg"
    }
  ]);

  const handleImageError = (src: string) => {
    setTimestamp(Date.now());
    setImages(prevImages => 
      prevImages.map(img => 
        img.src.includes(src) 
          ? { ...img, src: `${img.src.split('?')[0]}?t=${Date.now()}` } 
          : img
      )
    );
  };

  const handleLogoClick = () => {
    window.open('https://vmeventos.site', '_blank');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="w-full max-w-full sm:max-w-[400px] flex items-center justify-center"
    >
      <motion.button
        onClick={handleLogoClick}
        whileHover={{ 
          scale: 1.05,
          transition: { duration: 0.3 }
        }}
        whileTap={{ scale: 0.95 }}
        className="relative cursor-pointer border-none bg-transparent p-0"
        data-testid="button-logo-vmeventos"
      >
        <motion.div
          animate={{ 
            y: [0, -3, 0],
            rotate: [0, 1, 0, -1, 0],
            filter: [
              "drop-shadow(0 0 10px rgba(34, 197, 94, 0.3))",
              "drop-shadow(0 0 15px rgba(34, 197, 94, 0.5))", 
              "drop-shadow(0 0 10px rgba(34, 197, 94, 0.3))"
            ]
          }}
          transition={{ 
            duration: 3, 
            repeat: Infinity, 
            ease: "easeInOut" 
          }}
          className="relative"
        >
          <ImageModal
            src={images[0].src}
            alt={images[0].alt}
          />
        </motion.div>
      </motion.button>
    </motion.div>
  );
};

export default Logo;