import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function PCs() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  
  const [createForm, setCreateForm] = useState({
    id: '',
    name: '',
    details: '',
    assigned_user_id: '',
  });

  const { data: users } = useQuery({
    queryKey: ['/api/users'],
    queryFn: () => api.getTechnicians(),
  });

  // All users for assignment (not just techs)
  const { data: allUsers } = useQuery({
    queryKey: ['/api/users/all'], // We'll get all users from a different endpoint
    queryFn: async () => {
      // For now, we'll use the technicians endpoint and add a note that we need all users
      const techs = await api.getTechnicians();
      return techs;
    }
  });

  const createPCMutation = useMutation({
    mutationFn: (pcData: any) => api.createPC(pcData),
    onSuccess: () => {
      toast({ title: 'PC créé avec succès' });
      setCreateForm({
        id: '',
        name: '',
        details: '',
        assigned_user_id: '',
      });
      // Clear search results to show the new PC might appear in searches
      setSearchResults([]);
    },
    onError: (error) => {
      toast({
        title: 'Erreur lors de la création',
        description: error instanceof Error ? error.message : 'Une erreur est survenue',
        variant: 'destructive',
      });
    },
  });

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    setSearching(true);
    try {
      const results = await api.searchPCs(searchQuery.trim());
      setSearchResults(results);
    } catch (error) {
      toast({
        title: 'Erreur lors de la recherche',
        description: error instanceof Error ? error.message : 'Une erreur est survenue',
        variant: 'destructive',
      });
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!createForm.id.trim() || !createForm.name.trim() || !createForm.assigned_user_id) {
      toast({
        title: 'Champs requis',
        description: 'L\'ID, le nom et l\'utilisateur assigné sont requis',
        variant: 'destructive',
      });
      return;
    }

    createPCMutation.mutate(createForm);
  };

  const handleCreateFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setCreateForm({ ...createForm, [e.target.name]: e.target.value });
  };

  // Debounced search
  React.useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchQuery.trim()) {
        handleSearch();
      } else {
        setSearchResults([]);
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  return (
    <div className="ml-64">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="px-6 py-4">
          <h2 className="text-2xl font-bold text-slate-800">PC</h2>
          <p className="text-sm text-slate-600 mt-1">Gérez l'inventaire des ordinateurs</p>
        </div>
      </header>

      <main className="p-6 space-y-6">
        {/* Create PC Form */}
        <Card>
          <CardHeader>
            <CardTitle>Ajouter un nouveau PC</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="id">ID du PC *</Label>
                  <Input
                    id="id"
                    name="id"
                    value={createForm.id}
                    onChange={handleCreateFormChange}
                    placeholder="PC-001"
                    required
                    data-testid="input-pc-id"
                  />
                </div>
                <div>
                  <Label htmlFor="name">Nom *</Label>
                  <Input
                    id="name"
                    name="name"
                    value={createForm.name}
                    onChange={handleCreateFormChange}
                    placeholder="Dell OptiPlex 7050"
                    required
                    data-testid="input-pc-name"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="assigned_user_id">Utilisateur assigné *</Label>
                <Select
                  value={createForm.assigned_user_id}
                  onValueChange={(value) => setCreateForm({ ...createForm, assigned_user_id: value })}
                >
                  <SelectTrigger data-testid="select-user">
                    <SelectValue placeholder="Sélectionner un utilisateur" />
                  </SelectTrigger>
                  <SelectContent>
                    {allUsers?.map((user: any) => (
                      <SelectItem key={user.id} value={user.id}>
                        {user.name} ({user.email})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="details">Détails</Label>
                <Textarea
                  id="details"
                  name="details"
                  value={createForm.details}
                  onChange={handleCreateFormChange}
                  placeholder="i5/8GB/256GB SSD..."
                  rows={3}
                  data-testid="textarea-pc-details"
                />
              </div>

              <Button
                type="submit"
                disabled={createPCMutation.isPending}
                data-testid="button-create-pc"
              >
                {createPCMutation.isPending ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Création...
                  </>
                ) : (
                  <>
                    <i className="fas fa-plus mr-2"></i>
                    Créer le PC
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Search PC */}
        <Card>
          <CardHeader>
            <CardTitle>Rechercher un PC</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <Label htmlFor="search">Recherche par ID ou nom</Label>
                <div className="relative">
                  <Input
                    id="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="PC-001 ou Dell OptiPlex..."
                    data-testid="input-search-pc"
                  />
                  <div className="absolute right-3 top-2.5">
                    {searching ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                    ) : (
                      <i className="fas fa-search text-slate-400"></i>
                    )}
                  </div>
                </div>
              </div>

              {/* Search Results */}
              {searchResults.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium text-slate-700 mb-3">Résultats de recherche</h4>
                  <div className="space-y-3">
                    {searchResults.map((pc: any) => (
                      <div
                        key={pc.id}
                        className="border border-slate-200 rounded-lg p-4 hover:bg-slate-50 transition-colors"
                        data-testid={`search-result-${pc.id}`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-2">
                              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                                <i className="fas fa-desktop text-primary"></i>
                              </div>
                              <div>
                                <h5 className="font-medium text-slate-800">{pc.name}</h5>
                                <p className="text-sm text-slate-600 font-mono">#{pc.id}</p>
                              </div>
                            </div>
                            
                            {pc.details && (
                              <p className="text-sm text-slate-600 mb-2">{pc.details}</p>
                            )}
                            
                            <div className="flex items-center text-sm text-slate-500 space-x-4">
                              <span>
                                <i className="fas fa-user mr-1"></i>
                                {pc.assigned_user_name}
                              </span>
                              <span>
                                <i className="fas fa-calendar mr-1"></i>
                                Ajouté le {new Date(pc.added_at).toLocaleDateString('fr-FR')}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {searchQuery && searchResults.length === 0 && !searching && (
                <div className="text-center py-8">
                  <i className="fas fa-search text-4xl text-slate-300 mb-4"></i>
                  <h3 className="text-lg font-medium text-slate-800 mb-2">Aucun PC trouvé</h3>
                  <p className="text-slate-600">
                    Aucun PC ne correspond à votre recherche "{searchQuery}".
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
