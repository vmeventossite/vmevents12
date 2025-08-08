import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from "@/components/ui/scroll-area";
import { Edit2, Save, X, Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Category {
  id: number;
  name: string;
  orderIndex?: number;
}

const SimpleCategoryManager = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [editingCategory, setEditingCategory] = useState<number | null>(null);
  const [editName, setEditName] = useState('');
  const [newCategoryName, setNewCategoryName] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const { data: categories = [], isLoading } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
  });

  const updateCategoryMutation = useMutation({
    mutationFn: async ({ id, name }: { id: number; name: string }) => {
      const response = await fetch(`/api/categories/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name })
      });
      if (!response.ok) throw new Error('Erro ao atualizar categoria');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/categories'] });
      toast({ title: "Categoria atualizada com sucesso" });
      setEditingCategory(null);
    },
    onError: () => {
      toast({ 
        title: "Erro ao atualizar categoria", 
        variant: "destructive" 
      });
    }
  });

  const createCategoryMutation = useMutation({
    mutationFn: async (name: string) => {
      const response = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          name,
          orderIndex: categories.length 
        })
      });
      if (!response.ok) throw new Error('Erro ao criar categoria');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/categories'] });
      toast({ title: "Categoria criada com sucesso" });
      setNewCategoryName('');
      setShowAddForm(false);
    },
    onError: () => {
      toast({ 
        title: "Erro ao criar categoria", 
        variant: "destructive" 
      });
    }
  });

  const startEditing = (category: Category) => {
    setEditingCategory(category.id);
    setEditName(category.name);
  };

  const cancelEditing = () => {
    setEditingCategory(null);
    setEditName('');
  };

  const saveChanges = (categoryId: number) => {
    if (!editName.trim()) {
      toast({ title: "Nome é obrigatório", variant: "destructive" });
      return;
    }

    updateCategoryMutation.mutate({
      id: categoryId,
      name: editName.trim()
    });
  };

  const handleAddCategory = () => {
    if (!newCategoryName.trim()) {
      toast({ title: "Nome é obrigatório", variant: "destructive" });
      return;
    }

    createCategoryMutation.mutate(newCategoryName.trim());
  };

  if (isLoading) {
    return <div className="text-white text-center p-8">Carregando categorias...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-white">
          Categorias ({categories.length})
        </h2>
        <Button
          onClick={() => setShowAddForm(true)}
          className="bg-green-600 hover:bg-green-700 text-white"
        >
          <Plus size={16} className="mr-2" />
          Adicionar Categoria
        </Button>
      </div>

      {showAddForm && (
        <div className="bg-gray-800 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-white mb-4">Nova Categoria</h3>
          <div className="flex gap-2">
            <Input
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="Nome da categoria"
              className="bg-gray-700 text-white border-gray-600"
              onKeyPress={(e) => e.key === 'Enter' && handleAddCategory()}
            />
            <Button
              onClick={handleAddCategory}
              disabled={createCategoryMutation.isPending}
              className="bg-green-600 hover:bg-green-700"
            >
              <Save size={16} />
            </Button>
            <Button
              onClick={() => {
                setShowAddForm(false);
                setNewCategoryName('');
              }}
              variant="ghost"
              className="text-gray-400 hover:text-white"
            >
              <X size={16} />
            </Button>
          </div>
        </div>
      )}

      <div className="bg-gray-800 rounded-lg p-4">
        <ScrollArea className="h-[500px]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-white">ID</TableHead>
                <TableHead className="text-white">Nome</TableHead>
                <TableHead className="text-white">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categories.map((category: Category) => (
                <TableRow key={category.id} className="border-gray-700">
                  <TableCell className="text-white font-mono">
                    {category.id}
                  </TableCell>
                  <TableCell className="text-white">
                    {editingCategory === category.id ? (
                      <Input
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="bg-gray-700 text-white border-gray-600"
                        placeholder="Nome da categoria"
                        onKeyPress={(e) => e.key === 'Enter' && saveChanges(category.id)}
                      />
                    ) : (
                      category.name
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      {editingCategory === category.id ? (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => saveChanges(category.id)}
                            className="text-green-400 hover:text-green-300"
                            disabled={updateCategoryMutation.isPending}
                          >
                            <Save size={16} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={cancelEditing}
                            className="text-gray-400 hover:text-gray-300"
                          >
                            <X size={16} />
                          </Button>
                        </>
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => startEditing(category)}
                          className="text-blue-400 hover:text-blue-300"
                        >
                          <Edit2 size={16} />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>
      </div>
    </div>
  );
};

export default SimpleCategoryManager;