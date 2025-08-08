import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader2, Calendar, User, Phone, CreditCard, CheckCircle, XCircle, Clock, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Pedido {
  id: string;
  codigoPedido: string;
  clienteNome: string;
  clienteWhatsapp: string;
  itens: Array<{
    id: number;
    name: string;
    price: string;
    quantity: number;
    customization?: any;
    customizationText?: string;
    finalPrice?: string;
    displayName?: string;
  }>;
  total: string;
  formaPagamento: string;
  observacao: string;
  status: string;
  created_at: string;
}

const SimplePedidosManager = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: pedidos = [], isLoading, error } = useQuery({
    queryKey: ['/api/pedidos'],
    queryFn: async () => {
      const response = await fetch('/api/pedidos');
      if (!response.ok) {
        throw new Error('Erro ao carregar pedidos');
      }
      return response.json();
    },
    refetchInterval: 10000 // Atualizar a cada 10 segundos para tempo real
  });

  // Mutation para atualizar status
  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const response = await fetch(`/api/pedidos/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });
      
      if (!response.ok) {
        throw new Error('Erro ao atualizar status');
      }
      
      return response.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/pedidos'] });
      toast({
        title: "Status atualizado!",
        description: `Pedido marcado como ${variables.status}`,
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o status",
        variant: "destructive",
      });
    },
  });

  // Mutation para deletar pedido
  const deletePedidoMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/pedidos/${id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error('Erro ao excluir pedido');
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/pedidos'] });
      toast({
        title: "Pedido excluído!",
        description: "O pedido foi removido com sucesso",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível excluir o pedido",
        variant: "destructive",
      });
    },
  });

  const handleStatusChange = (id: string, status: string) => {
    updateStatusMutation.mutate({ id, status });
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pendente': return 'bg-yellow-600';
      case 'entregue': return 'bg-green-600';
      case 'cancelado': return 'bg-red-600';
      default: return 'bg-gray-600';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pendente': return <Clock className="h-4 w-4" />;
      case 'entregue': return <CheckCircle className="h-4 w-4" />;
      case 'cancelado': return <XCircle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };



  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatWhatsapp = (phone: string) => {
    // Formatar número do WhatsApp
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 11) {
      return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(7)}`;
    }
    return phone;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-white" />
        <span className="ml-2 text-white">Carregando pedidos...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center p-8">
        <p className="text-red-400 mb-4">Erro ao carregar pedidos</p>
        <p className="text-gray-400 text-sm">
          Verifique se as tabelas foram criadas no Supabase
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">Pedidos</h2>
        <Badge variant="secondary" className="bg-gray-700 text-white">
          {pedidos.length} pedido(s)
        </Badge>
      </div>

      {pedidos.length === 0 ? (
        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="text-center py-8">
            <p className="text-gray-400">Nenhum pedido encontrado</p>
            <p className="text-gray-500 text-sm mt-2">
              Os pedidos aparecerão aqui quando os clientes fizerem compras
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {pedidos.map((pedido: Pedido) => (
            <Card key={pedido.id} className="bg-gray-800 border-gray-700">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-white text-lg">
                      Pedido #{pedido.codigoPedido}
                    </CardTitle>
                    <div className="flex items-center text-gray-400 text-sm mt-1">
                      <Calendar className="h-4 w-4 mr-1" />
                      {formatDate(pedido.created_at)}
                    </div>
                  </div>
                  <Badge className={`${getStatusColor(pedido.status)} text-white`}>
                    {pedido.status}
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                {/* Informações do Cliente */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-3 bg-gray-700 rounded-lg">
                  <div className="flex items-center text-white">
                    <User className="h-4 w-4 mr-2 text-blue-400" />
                    <span className="font-medium">{pedido.clienteNome}</span>
                  </div>
                  <div className="flex items-center text-white">
                    <Phone className="h-4 w-4 mr-2 text-green-400" />
                    <span>{formatWhatsapp(pedido.clienteWhatsapp)}</span>
                  </div>
                </div>

                {/* Itens do Pedido */}
                <div className="space-y-2">
                  <h4 className="text-white font-medium">Itens:</h4>
                  {pedido.itens.map((item, index) => (
                    <div key={index} className="p-2 bg-gray-700 rounded">
                      <div className="flex justify-between items-center">
                        <span className="text-white">
                          {item.quantity}x {item.displayName || item.name}
                        </span>
                        <span className="text-green-400 font-medium">
                          R$ {(parseFloat(item.finalPrice || item.price) * item.quantity).toFixed(2)}
                        </span>
                      </div>
                      {item.customizationText && (
                        <div className="text-blue-300 text-sm mt-1 pl-4">
                          🎯 Personalização: {item.customizationText}
                        </div>
                      )}
                      <div className="text-xs mt-1 pl-4 space-y-1">
                        <div className="text-gray-400">
                          Preço base: R$ {item.price}
                        </div>
                        {item.finalPrice && item.finalPrice !== item.price && (
                          <div className="text-red-300">
                            Acréscimo: +R$ {(parseFloat(item.finalPrice) - parseFloat(item.price)).toFixed(2)}
                          </div>
                        )}
                        <div className="text-green-400 font-medium">
                          Total item: R$ {(parseFloat(item.finalPrice || item.price) * item.quantity).toFixed(2)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Total e Pagamento */}
                <div className="flex justify-between items-center p-3 bg-gray-700 rounded-lg">
                  <div className="flex items-center text-white">
                    <CreditCard className="h-4 w-4 mr-2 text-yellow-400" />
                    <span>{pedido.formaPagamento || 'Não informado'}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-green-400 font-bold text-lg">
                      Total: R$ {pedido.total}
                    </p>
                  </div>
                </div>

                {/* Observações */}
                {pedido.observacao && (
                  <div className="p-3 bg-gray-700 rounded-lg">
                    <p className="text-gray-400 text-sm">Observações:</p>
                    <p className="text-white">{pedido.observacao}</p>
                  </div>
                )}

                {/* Botões de Ação */}
                <div className="flex gap-2 pt-4 border-t border-gray-600">
                  <Button
                    size="sm"
                    className={`flex-1 ${
                      pedido.status === 'pendente' 
                        ? 'bg-yellow-600 text-white border-yellow-600 cursor-default' 
                        : 'bg-yellow-500 text-white hover:bg-yellow-600'
                    }`}
                    onClick={() => handleStatusChange(pedido.id, 'pendente')}
                    disabled={updateStatusMutation.isPending}
                  >
                    <Clock className="h-4 w-4 mr-2" />
                    Pendente
                  </Button>
                  
                  <Button
                    size="sm"
                    className={`flex-1 ${
                      pedido.status === 'entregue' 
                        ? 'bg-green-600 text-white border-green-600 cursor-default' 
                        : 'bg-green-500 text-white hover:bg-green-600'
                    }`}
                    onClick={() => handleStatusChange(pedido.id, 'entregue')}
                    disabled={updateStatusMutation.isPending}
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Entregue
                  </Button>
                  
                  <Button
                    size="sm"
                    className={`flex-1 ${
                      pedido.status === 'cancelado' 
                        ? 'bg-red-600 text-white border-red-600 cursor-default' 
                        : 'bg-red-500 text-white hover:bg-red-600'
                    }`}
                    onClick={() => handleStatusChange(pedido.id, 'cancelado')}
                    disabled={updateStatusMutation.isPending}
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Cancelado
                  </Button>
                </div>

                {/* Botão de Excluir */}
                <div className="pt-2 border-t border-gray-600">
                  <Button
                    size="sm"
                    variant="destructive"
                    className="w-full bg-red-700 hover:bg-red-800 text-white"
                    onClick={() => {
                      if (window.confirm('Tem certeza que deseja excluir este pedido? Esta ação não pode ser desfeita.')) {
                        deletePedidoMutation.mutate(pedido.id);
                      }
                    }}
                    disabled={deletePedidoMutation.isPending}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    {deletePedidoMutation.isPending ? 'Excluindo...' : 'Excluir Pedido'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default SimplePedidosManager;