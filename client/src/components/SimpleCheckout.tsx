import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, User, Phone, CreditCard, MessageSquare, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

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

interface SimpleCheckoutProps {
  cart: CartItem[];
  onBack: () => void;
  onOrderComplete: (codigoPedido: string) => void;
}

const SimpleCheckout: React.FC<SimpleCheckoutProps> = ({
  cart,
  onBack,
  onOrderComplete
}) => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    clienteNome: '',
    clienteWhatsapp: '',
    formaPagamento: '',
    observacao: ''
  });

  const total = cart.reduce((sum, item) => {
    const itemPrice = parseFloat(item.finalPrice || item.price);
    return sum + (itemPrice * item.quantity);
  }, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.clienteNome || !formData.clienteWhatsapp) {
      toast({
        title: "Campos obrigatórios",
        description: "Nome e WhatsApp são obrigatórios",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Gerar código de pedido de 4 dígitos aleatórios
      const codigoPedido = Math.floor(1000 + Math.random() * 9000).toString();
      
      const processedCart = cart.map(item => ({
        ...item,
        finalPrice: item.finalPrice || item.price,
        displayName: item.displayName || item.name,
        customizationText: item.customizationText || ''
      }));

      const pedidoData = {
        codigoPedido,
        clienteNome: formData.clienteNome,
        clienteWhatsapp: formData.clienteWhatsapp,
        itens: processedCart,
        total: total.toFixed(2),
        formaPagamento: formData.formaPagamento || 'Não informado',
        observacao: formData.observacao || '',
        status: 'pendente'
      };

      const response = await fetch('/api/pedidos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(pedidoData)
      });

      if (!response.ok) {
        throw new Error('Erro ao criar pedido');
      }

      toast({
        title: "Pedido realizado com sucesso!",
        description: `Código do pedido: ${codigoPedido} - Anote este código para acompanhamento`
      });

      onOrderComplete(codigoPedido);

    } catch (error) {
      console.error('Erro ao criar pedido:', error);
      toast({
        title: "Erro ao processar pedido",
        description: "Tente novamente em alguns instantes",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-6">
      <div className="flex items-center space-x-4">
        <Button
          onClick={onBack}
          size="sm"
          className="bg-gray-600 hover:bg-gray-700 text-white border-gray-500"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Voltar
        </Button>
        <h1 className="text-2xl font-bold text-white">Finalizar Pedido</h1>
      </div>

      {/* Resumo do pedido */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Resumo do Pedido</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {cart.map((item) => (
            <div key={`${item.id}-${item.customizationText || 'default'}`} className="flex justify-between items-center p-2 bg-gray-700 rounded">
              <div className="flex-1">
                <span className="text-white">
                  {item.quantity}x {item.displayName || item.name}
                </span>
                {item.customizationText && (
                  <div className="text-blue-300 text-sm pl-6">
                    🎯 {item.customizationText}
                  </div>
                )}
                <div className="text-xs pl-6 space-y-1 mt-1">
                  <div className="text-gray-400">
                    Preço base: R$ {item.price} x {item.quantity}
                  </div>
                  {item.finalPrice && item.finalPrice !== item.price && (
                    <div className="text-red-300">
                      Acréscimo: +R$ {(parseFloat(item.finalPrice) - parseFloat(item.price)).toFixed(2)}
                    </div>
                  )}
                  <div className="text-green-400 font-medium">
                    Subtotal: R$ {(parseFloat(item.finalPrice || item.price) * item.quantity).toFixed(2)}
                  </div>
                </div>
              </div>
              <span className="text-green-400 font-medium">
                R$ {(parseFloat(item.finalPrice || item.price) * item.quantity).toFixed(2)}
              </span>
            </div>
          ))}
          
          <div className="pt-3 border-t border-gray-600">
            <div className="flex justify-between items-center">
              <span className="text-white font-bold text-lg">Total:</span>
              <span className="text-green-400 font-bold text-xl">R$ {total.toFixed(2)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Formulário */}
      <form onSubmit={handleSubmit}>
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Seus Dados</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-white flex items-center">
                <User className="h-4 w-4 mr-2" />
                Nome Completo *
              </label>
              <Input
                type="text"
                placeholder="Seu nome completo"
                value={formData.clienteNome}
                onChange={(e) => setFormData({...formData, clienteNome: e.target.value})}
                className="bg-gray-700 border-gray-600 text-white"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-white flex items-center">
                <Phone className="h-4 w-4 mr-2" />
                WhatsApp *
              </label>
              <Input
                type="tel"
                placeholder="(11) 99999-9999"
                value={formData.clienteWhatsapp}
                onChange={(e) => setFormData({...formData, clienteWhatsapp: e.target.value})}
                className="bg-gray-700 border-gray-600 text-white"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-white flex items-center">
                <CreditCard className="h-4 w-4 mr-2" />
                Forma de Pagamento
              </label>
              <Select
                value={formData.formaPagamento}
                onValueChange={(value) => setFormData({...formData, formaPagamento: value})}
              >
                <SelectTrigger className="bg-gray-700 border-gray-600 text-white font-semibold">
                  <SelectValue placeholder="💳 Selecione a forma de pagamento" className="text-white font-semibold" />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-600">
                  <SelectItem value="PIX" className="text-white font-semibold hover:bg-gray-600 focus:bg-gray-600">💰 PIX</SelectItem>
                  <SelectItem value="Dinheiro" className="text-white font-semibold hover:bg-gray-600 focus:bg-gray-600">💵 Dinheiro</SelectItem>
                  <SelectItem value="Cartão Débito" className="text-white font-semibold hover:bg-gray-600 focus:bg-gray-600">💳 Cartão de Débito</SelectItem>
                  <SelectItem value="Cartão Crédito" className="text-white font-semibold hover:bg-gray-600 focus:bg-gray-600">💎 Cartão de Crédito</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-white flex items-center">
                <MessageSquare className="h-4 w-4 mr-2" />
                Observações (opcional)
              </label>
              <Textarea
                placeholder="Alguma observação especial para seu pedido..."
                value={formData.observacao}
                onChange={(e) => setFormData({...formData, observacao: e.target.value})}
                className="bg-gray-700 border-gray-600 text-white"
                rows={3}
              />
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-medium text-lg py-3"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                  Processando Pedido...
                </>
              ) : (
                `Confirmar Pedido - R$ ${total.toFixed(2)}`
              )}
            </Button>
          </CardContent>
        </Card>
      </form>
    </div>
  );
};

export default SimpleCheckout;