
import { useState, useEffect } from 'react';
import { FormData } from '../types';
import { bairrosApi } from '@/lib/api';

export const useFormData = () => {
  const [form, setForm] = useState<FormData>({
    nome: "",
    endereco: "",
    numero: "",
    complemento: "",
    referencia: "",
    observacao: "",
    whatsapp: "",
    bairro: { nome: "Não informado", taxa: 0 },
    pagamento: "",
    troco: ""
  });
  const [bairros, setBairros] = useState<{nome: string; taxa: number}[]>([
    { nome: "Não informado", taxa: 0 }
  ]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchBairros = async () => {
      setIsLoading(true);
      try {
        const data = await bairrosApi.getAll() as any[];
        
        const formattedBairros = data.map(b => ({
          nome: b.nome,
          taxa: b.taxa
        }));
        
        setBairros(formattedBairros);
      } catch (err: any) {
        console.error('Unexpected error fetching bairros:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBairros();
  }, []);

  return {
    form,
    setForm,
    bairros,
    isLoading
  };
};
