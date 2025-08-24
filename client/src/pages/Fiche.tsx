import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';

export default function Fiche() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [statusFilter, setStatusFilter] = useState('all');
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedDemand, setSelectedDemand] = useState<any>(null);
  const [selectedTech, setSelectedTech] = useState('');

  const { data: demands } = useQuery({
    queryKey: ['/api/demands'],
    queryFn: () => api.getAllDemands(),
  });

  const { data: technicians } = useQuery({
    queryKey: ['/api/users'],
    queryFn: () => api.getTechnicians(),
  });

  const assignDemandMutation = useMutation({
    mutationFn: ({ demandId, techId }: { demandId: string; techId: string }) => 
      api.assignDemand(demandId, techId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/demands'] });
      toast({ title: 'Demande assignée avec succès' });
      setAssignModalOpen(false);
      setSelectedDemand(null);
      setSelectedTech('');
    },
    onError: (error) => {
      toast({
        title: 'Erreur lors de l\'assignation',
        description: error instanceof Error ? error.message : 'Une erreur est survenue',
        variant: 'destructive',
      });
    },
  });

  const filteredDemands = demands?.filter((demand: any) => {
    if (statusFilter === 'all') return true;
    return demand.status === statusFilter;
  }) || [];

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

  const handleAssign = () => {
    if (!selectedDemand || !selectedTech) return;
    
    assignDemandMutation.mutate({ 
      demandId: selectedDemand.id, 
      techId: selectedTech 
    });
  };

  const statusCounts = {
    all: demands?.length || 0,
    new: demands?.filter((d: any) => d.status === 'new').length || 0,
    assigned: demands?.filter((d: any) => d.status === 'assigned').length || 0,
    fixed: demands?.filter((d: any) => d.status === 'fixed').length || 0,
  };

  return (
    <div className="ml-64">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="px-6 py-4">
          <h2 className="text-2xl font-bold text-slate-800">Fiche de Panne</h2>
          <p className="text-sm text-slate-600 mt-1">Gérez toutes les demandes de support technique</p>
        </div>
      </header>

      <main className="p-6">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setStatusFilter('all')}>
            <CardContent className="p-6">
              <div className="text-center">
                <p className="text-sm font-medium text-slate-600">Total</p>
                <p className="text-3xl font-bold text-slate-800 mt-2" data-testid="stat-total">
                  {statusCounts.all}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setStatusFilter('new')}>
            <CardContent className="p-6">
              <div className="text-center">
                <p className="text-sm font-medium text-slate-600">Nouveau</p>
                <p className="text-3xl font-bold text-red-600 mt-2" data-testid="stat-new">
                  {statusCounts.new}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setStatusFilter('assigned')}>
            <CardContent className="p-6">
              <div className="text-center">
                <p className="text-sm font-medium text-slate-600">Assigné</p>
                <p className="text-3xl font-bold text-amber-600 mt-2" data-testid="stat-assigned">
                  {statusCounts.assigned}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setStatusFilter('fixed')}>
            <CardContent className="p-6">
              <div className="text-center">
                <p className="text-sm font-medium text-slate-600">Résolu</p>
                <p className="text-3xl font-bold text-emerald-600 mt-2" data-testid="stat-fixed">
                  {statusCounts.fixed}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Demands Table */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>
                Toutes les demandes
                {statusFilter !== 'all' && (
                  <span className="ml-2 text-sm font-normal text-slate-500">
                    (Filtré par: {statusFilter})
                  </span>
                )}
              </CardTitle>
              <div className="flex items-center space-x-3">
                <Select value={statusFilter} onValueChange={setStatusFilter} data-testid="select-status-filter">
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Filtrer par statut" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les statuts</SelectItem>
                    <SelectItem value="new">Nouveau</SelectItem>
                    <SelectItem value="assigned">Assigné</SelectItem>
                    <SelectItem value="fixed">Résolu</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Description
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Utilisateur
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Statut
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Assigné à
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Dernière MAJ
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {filteredDemands.map((demand: any) => (
                    <tr key={demand.id} className="hover:bg-slate-50 transition-colors" data-testid={`row-demand-${demand.id}`}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-mono text-slate-800">#{demand.id}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-slate-800 max-w-xs">
                          {demand.description}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center mr-3">
                            <i className="fas fa-user text-slate-500 text-xs"></i>
                          </div>
                          <span className="text-sm text-slate-800">{demand.user_name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(demand.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                        {demand.assigned_tech_name ? (
                          <div className="flex items-center">
                            <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center mr-2">
                              <i className="fas fa-user text-primary text-xs"></i>
                            </div>
                            <span>{demand.assigned_tech_name}</span>
                          </div>
                        ) : (
                          'Non assigné'
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                        {new Date(demand.updated_at).toLocaleDateString('fr-FR', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        {demand.status === 'new' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedDemand(demand);
                              setAssignModalOpen(true);
                            }}
                            data-testid={`button-assign-${demand.id}`}
                          >
                            <i className="fas fa-user-plus mr-1"></i>
                            Assigner
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredDemands.length === 0 && (
              <div className="text-center py-8">
                <i className="fas fa-inbox text-4xl text-slate-300 mb-4"></i>
                <h3 className="text-lg font-medium text-slate-800 mb-2">Aucune demande</h3>
                <p className="text-slate-600">
                  {statusFilter === 'all' 
                    ? 'Aucune demande disponible.' 
                    : `Aucune demande avec le statut "${statusFilter}".`}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      {/* Assignment Modal */}
      <Dialog open={assignModalOpen} onOpenChange={setAssignModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assigner la demande</DialogTitle>
          </DialogHeader>
          
          {selectedDemand && (
            <div className="space-y-4">
              <div>
                <p className="text-sm text-slate-600 mb-2">
                  Demande: <span className="font-mono">#{selectedDemand.id}</span>
                </p>
                <p className="text-sm text-slate-800 bg-slate-50 p-3 rounded-lg">
                  {selectedDemand.description}
                </p>
              </div>

              <div>
                <Label className="text-sm font-medium text-slate-700 mb-3 block">
                  Sélectionner un technicien
                </Label>
                <RadioGroup value={selectedTech} onValueChange={setSelectedTech}>
                  {technicians?.map((tech: any) => (
                    <div key={tech.id} className="flex items-center space-x-2 p-3 border border-slate-200 rounded-lg">
                      <RadioGroupItem value={tech.id} id={tech.id} />
                      <Label htmlFor={tech.id} className="flex-1 cursor-pointer">
                        <span className="text-sm font-medium text-slate-800">{tech.name}</span>
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>

              <div className="flex justify-end space-x-3">
                <Button
                  variant="outline"
                  onClick={() => setAssignModalOpen(false)}
                  data-testid="button-cancel-assign"
                >
                  Annuler
                </Button>
                <Button
                  onClick={handleAssign}
                  disabled={!selectedTech || assignDemandMutation.isPending}
                  data-testid="button-confirm-assign"
                >
                  {assignDemandMutation.isPending ? 'Assignation...' : 'Assigner'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
