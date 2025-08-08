
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { pedidosApi } from '@/lib/api';
// Removed WhatsApp formatting import - no longer needed
import { FormData, Product } from '../types';
import { gerarCodigoPedido } from '../data/products';
import { getProductDisplayPrice, calculateBeerDiscount } from '../utils/discountUtils';

export const useOrderHandling = () => {
  const [codigoPedido] = useState(gerarCodigoPedido());
  const [isSendingOrder, setIsSendingOrder] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [isDuplicateOrder, setIsDuplicateOrder] = useState(false);
  const [whatsAppUrl, setWhatsAppUrl] = useState("");
  const { toast } = useToast();

  const getFullProductName = (name: string, category?: string): string => {
    if (category?.toLowerCase() === 'batidas' && !name.toLowerCase().includes('batida de')) {
      return `Batida de ${name}`;
    }
    return name;
  };

  const checkDuplicateOrder = async (clienteNome: string, clienteWhatsapp: string, total: number) => {
    try {
      const data = await pedidosApi.getAll() as any[];
      
      const thirtyMinutesAgo = new Date();
      thirtyMinutesAgo.setMinutes(thirtyMinutesAgo.getMinutes() - 30);
      
      const recentOrders = data.filter(order => 
        order.clienteNome === clienteNome &&
        order.clienteWhatsapp === clienteWhatsapp &&
        new Date(order.dataCriacao) >= thirtyMinutesAgo
      );
      
      if (recentOrders.length > 0) {
        for (const prevOrder of recentOrders) {
          const totalDifference = Math.abs(prevOrder.total - total);
          const percentDifference = (totalDifference / total) * 100;
          
          if (percentDifference < 10) {
            return true;
          }
        }
      }
      
      return false;
    } catch (err) {
      console.error('Error checking for duplicate orders:', err);
      return false;
    }
  };

  const preparePedido = async (cart: Product[], form: FormData) => {
    if (cart.length === 0) return false;
    
    // Calculate total with discounts applied (no delivery fee)
    const total = cart.reduce((sum, p) => sum + getProductDisplayPrice(p), 0);
    
    // Calculate total discount amount for beer products
    const totalDiscountAmount = cart.reduce((sum, item) => {
      const discountInfo = calculateBeerDiscount(item);
      if (discountInfo.hasDiscount) {
        const regularPrice = item.price * (item.qty || 0);
        const discountAmount = regularPrice - discountInfo.discountedPrice;
        return sum + discountAmount;
      }
      return sum;
    }, 0);
    
    const isDuplicate = await checkDuplicateOrder(form.nome, form.whatsapp, total);
    setIsDuplicateOrder(isDuplicate);

    if (isDuplicate) {
      return true;
    }
    
    try {
      const pedido = await pedidosApi.create({
        codigoPedido: codigoPedido,
        clienteNome: form.nome,
        clienteEndereco: form.endereco || '',
        clienteNumero: form.numero || '',
        clienteComplemento: form.complemento || '',
        clienteReferencia: form.referencia || '',
        clienteBairro: form.bairro?.nome || 'Não informado',
        taxaEntrega: "0",
        clienteWhatsapp: form.whatsapp,
        formaPagamento: form.pagamento || 'Não informado',
        troco: form.troco || '0',
        observacao: form.observacao || '',
        itens: cart as any,
        total: total.toString(),
        status: 'pendente',
        discountAmount: totalDiscountAmount.toString()
      });
      
      console.log('Pedido salvo com sucesso:', pedido);
      return !!pedido;
    } catch (err) {
      console.error('Erro inesperado ao salvar pedido:', err);
      return false;
    }
  };

  // Removed WhatsApp message creation - orders are now only stored in database

  const processOrder = async (cart: Product[], form: FormData, isOpen: boolean) => {
    if (cart.length === 0 || !isOpen) {
      return;
    }
    
    setIsSendingOrder(true);
    
    try {
      const success = await preparePedido(cart, form);
      
      if (!success) {
        toast({
          title: 'Erro',
          description: 'Não foi possível registrar o pedido. Tente novamente.',
          variant: 'destructive'
        });
        setIsSendingOrder(false);
        return;
      }
      
      // Order created successfully, no WhatsApp redirect needed
      
      setShowSuccessModal(true);
      
    } catch (err) {
      console.error('Erro ao enviar pedido:', err);
      toast({
        title: 'Erro',
        description: 'Ocorreu um erro ao enviar o pedido. Tente novamente.',
        variant: 'destructive'
      });
    } finally {
      setIsSendingOrder(false);
    }
  };

  const handleOrderConfirmation = () => {
    // Simply reload to clear the form and return to home
    window.location.reload();
  };

  return {
    codigoPedido,
    isSendingOrder,
    showSuccessModal,
    isDuplicateOrder,
    whatsAppUrl,
    setShowSuccessModal,
    processOrder,
    handleOrderConfirmation
  };
};
