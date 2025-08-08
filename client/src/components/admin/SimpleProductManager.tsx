import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Edit, Trash2, Plus, Save, X, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { productsApi } from '@/lib/api';

interface Product {
  id: number;
  name: string;
  price: string;
  isPaused: boolean;
}

const SimpleProductManager = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({ name: '', price: '' });
  const [newProduct, setNewProduct] = useState({ name: '', price: '' });
  const [showAddForm, setShowAddForm] = useState(false);

  // Buscar produtos
  const { data: products = [], isLoading, error } = useQuery({
    queryKey: ['/api/products'],
    queryFn: () => productsApi.getAll()
  }) as { data: Product[], isLoading: boolean, error: any };

  // Criar produto
  const createMutation = useMutation({
    mutationFn: (data: { name: string; price: string; isPaused: boolean }) => 
      productsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
      setNewProduct({ name: '', price: '' });
      setShowAddForm(false);
      toast({
        title: "Produto adicionado",
        description: "Produto criado com sucesso!"
      });
    },
    onError: (error) => {
      toast({
        title: "Erro",
        description: "Não foi possível criar o produto",
        variant: "destructive"
      });
      console.error('Erro ao criar produto:', error);
    }
  });

  // Atualizar produto
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Product> }) => 
      productsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
      setEditingId(null);
      toast({
        title: "Produto atualizado",
        description: "Alterações salvas com sucesso!"
      });
    },
    onError: (error) => {
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o produto",
        variant: "destructive"
      });
      console.error('Erro ao atualizar produto:', error);
    }
  });

  // Excluir produto
  const deleteMutation = useMutation({
    mutationFn: (id: number) => productsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
      toast({
        title: "Produto excluído",
        description: "Produto removido com sucesso!"
      });
    },
    onError: (error) => {
      toast({
        title: "Erro",
        description: "Não foi possível excluir o produto",
        variant: "destructive"
      });
      console.error('Erro ao excluir produto:', error);
    }
  });

  const handleEdit = (product: Product) => {
    setEditingId(product.id);
    setEditForm({ name: product.name, price: product.price });
  };

  const handleSave = () => {
    if (!editForm.name || !editForm.price) {
      toast({
        title: "Campos obrigatórios",
        description: "Nome e preço são obrigatórios",
        variant: "destructive"
      });
      return;
    }

    updateMutation.mutate({
      id: editingId!,
      data: {
        name: editForm.name,
        price: editForm.price
      }
    });
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditForm({ name: '', price: '' });
  };

  const handleCreate = () => {
    if (!newProduct.name || !newProduct.price) {
      toast({
        title: "Campos obrigatórios",
        description: "Nome e preço são obrigatórios",
        variant: "destructive"
      });
      return;
    }

    createMutation.mutate({
      name: newProduct.name,
      price: newProduct.price,
      isPaused: false
    });
  };

  const handleTogglePause = (product: Product) => {
    updateMutation.mutate({
      id: product.id,
      data: { isPaused: !product.isPaused }
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-white" />
        <span className="ml-2 text-white">Carregando produtos...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center p-8">
        <p className="text-red-400 mb-4">Erro ao carregar produtos</p>
        <Button onClick={() => queryClient.invalidateQueries({ queryKey: ['/api/products'] })}>
          Tentar novamente
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">Gerenciar Produtos</h2>
        <Button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-green-600 hover:bg-green-700 text-white"
        >
          <Plus className="h-4 w-4 mr-2" />
          Novo Produto
        </Button>
      </div>

      {/* Formulário de adicionar */}
      {showAddForm && (
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Adicionar Novo Produto</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                placeholder="Nome do produto"
                value={newProduct.name}
                onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                className="bg-gray-700 border-gray-600 text-white"
              />
              <Input
                placeholder="Preço (ex: 12.00)"
                value={newProduct.price}
                onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                className="bg-gray-700 border-gray-600 text-white"
              />
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleCreate}
                disabled={createMutation.isPending}
                className="bg-green-600 hover:bg-green-700"
              >
                {createMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <Save className="h-4 w-4 mr-2" />
                )}
                Salvar
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowAddForm(false);
                  setNewProduct({ name: '', price: '' });
                }}
                className="border-gray-400 text-white hover:bg-gray-600"
              >
                <X className="h-4 w-4 mr-2" />
                Cancelar
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Lista de produtos */}
      <div className="grid gap-4">
        {products.length === 0 ? (
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="text-center py-8">
              <p className="text-gray-400">Nenhum produto encontrado</p>
              <Button
                onClick={() => setShowAddForm(true)}
                className="mt-4 bg-green-600 hover:bg-green-700"
              >
                Adicionar primeiro produto
              </Button>
            </CardContent>
          </Card>
        ) : (
          products.map((product: Product) => (
            <Card key={product.id} className="bg-gray-800 border-gray-700">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    {editingId === product.id ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input
                          value={editForm.name}
                          onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                          className="bg-gray-700 border-gray-600 text-white"
                        />
                        <Input
                          value={editForm.price}
                          onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
                          className="bg-gray-700 border-gray-600 text-white"
                          placeholder="Preço"
                        />
                      </div>
                    ) : (
                      <div className="flex items-center space-x-4">
                        <div>
                          <h3 className="text-lg font-medium text-white">{product.name}</h3>
                          <p className="text-green-400 font-bold">R$ {product.price}</p>
                        </div>
                        {product.isPaused && (
                          <Badge variant="secondary" className="bg-red-600 text-white">
                            Pausado
                          </Badge>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center space-x-2">
                    {editingId === product.id ? (
                      <>
                        <Button
                          size="sm"
                          onClick={handleSave}
                          disabled={updateMutation.isPending}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          {updateMutation.isPending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Save className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={handleCancel}
                          className="border-gray-400 text-white hover:bg-gray-600"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          size="sm"
                          onClick={() => handleEdit(product)}
                          className="bg-blue-600 hover:bg-blue-700 text-white"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleTogglePause(product)}
                          className={product.isPaused 
                            ? "bg-green-600 hover:bg-green-700 text-white" 
                            : "bg-yellow-600 hover:bg-yellow-700 text-white"
                          }
                        >
                          {product.isPaused ? "Reativar" : "Pausar"}
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => {
                            if (window.confirm(`Tem certeza que deseja excluir "${product.name}"?`)) {
                              deleteMutation.mutate(product.id);
                            }
                          }}
                          disabled={deleteMutation.isPending}
                        >
                          {deleteMutation.isPending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default SimpleProductManager;