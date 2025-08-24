import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';

export default function Demand() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [description, setDescription] = useState('');

  const { data: myDemands } = useQuery({
    queryKey: ['/api/demands/mine'],
    queryFn: () => api.getMyDemands(),
  });

  const createDemandMutation = useMutation({
    mutationFn: (demandData: { description: string }) => api.createDemand(demandData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/demands/mine'] });
      toast({ title: 'Demande créée avec succès' });
      setDescription('');
    },
    onError: (error) => {
      toast({
        title: 'Erreur lors de la création',
        description: error instanceof Error ? error.message : 'Une erreur est survenue',
        variant: 'destructive',
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      toast({
        title: 'Description requise',
        description: 'Veuillez décrire le problème rencontré',
        variant: 'destructive',
      });
      return;
    }
    
    createDemandMutation.mutate({ description: description.trim() });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'new':
        return <Badge variant="secondary" className="bg-red-100 text-red-800">Nouveau</Badge>;
      case 'assigned':
        return <Badge variant="secondary" className="bg-amber-100 text-amber-800">Assigné</Badge>;
      case 'fixed':
        return <Badge variant="secondary" className="bg-emerald-100 text-emerald-800">Résolu</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="ml-64">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="px-6 py-4">
          <h2 className="text-2xl font-bold text-slate-800">Demande</h2>
          <p className="text-sm text-slate-600 mt-1">Créez une nouvelle demande de support technique</p>
        </div>
      </header>

      <main className="p-6 space-y-6">
        {/* Create New Demand Form */}
        <Card>
          <CardHeader>
            <CardTitle>Nouvelle demande</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="description">Description du problème *</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Décrivez en détail le problème technique rencontré..."
                  rows={4}
                  required
                  data-testid="textarea-description"
                />
              </div>

              <Button
                type="submit"
                disabled={createDemandMutation.isPending || !description.trim()}
                data-testid="button-submit-demand"
              >
                {createDemandMutation.isPending ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Création en cours...
                  </>
                ) : (
                  <>
                    <i className="fas fa-plus mr-2"></i>
                    Créer la demande
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* My Previous Demands */}
        <Card>
          <CardHeader>
            <CardTitle>Mes demandes précédentes</CardTitle>
          </CardHeader>
          <CardContent>
            {myDemands && myDemands.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        ID
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        Description
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        Statut
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        Assigné à
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        Créé le
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-200">
                    {myDemands.map((demand: any) => (
                      <tr key={demand.id} className="hover:bg-slate-50 transition-colors" data-testid={`row-demand-${demand.id}`}>
                        <td className="px-4 py-4 whitespace-nowrap">
                          <span className="text-sm font-mono text-slate-800">#{demand.id}</span>
                        </td>
                        <td className="px-4 py-4">
                          <div className="text-sm text-slate-800 max-w-xs">
                            {demand.description}
                          </div>
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap">
                          {getStatusBadge(demand.status)}
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap text-sm text-slate-600">
                          {demand.assigned_tech_name || 'Non assigné'}
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap text-sm text-slate-500">
                          {new Date(demand.created_at).toLocaleDateString('fr-FR', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8">
                <i className="fas fa-inbox text-4xl text-slate-300 mb-4"></i>
                <h3 className="text-lg font-medium text-slate-800 mb-2">Aucune demande</h3>
                <p className="text-slate-600">Vous n'avez pas encore créé de demande de support.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
