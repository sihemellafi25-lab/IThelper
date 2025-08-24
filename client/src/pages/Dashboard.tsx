import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { hasRole } from '@/lib/auth';

export default function Dashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedDemand, setSelectedDemand] = useState<any>(null);
  const [selectedTech, setSelectedTech] = useState('');

  const { data: demands, refetch: refetchDemands } = useQuery({
    queryKey: ['/api/demands'],
    queryFn: () => api.getAllDemands(),
    enabled: hasRole(user, ['admin'])
  });

  const { data: myDemands, refetch: refetchMyDemands } = useQuery({
    queryKey: ['/api/demands/mine'],
    queryFn: () => api.getMyDemands(),
    enabled: hasRole(user, ['agent'])
  });

  const { data: technicians } = useQuery({
    queryKey: ['/api/users'],
    queryFn: () => api.getTechnicians(),
  });

  const displayDemands = hasRole(user, ['admin']) ? demands : (hasRole(user, ['agent']) ? myDemands : []);

  const statusCounts = {
    new: displayDemands?.filter((d: any) => d.status === 'new').length || 0,
    assigned: displayDemands?.filter((d: any) => d.status === 'assigned').length || 0,
    fixed: displayDemands?.filter((d: any) => d.status === 'fixed').length || 0,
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

  const handleAssign = async () => {
    if (!selectedDemand || !selectedTech) return;

    try {
      await api.assignDemand(selectedDemand.id, selectedTech);
      toast({ title: 'Demande assignée avec succès' });
      refetchDemands();
      refetchMyDemands();
      setAssignModalOpen(false);
      setSelectedDemand(null);
      setSelectedTech('');
    } catch (error) {
      toast({
        title: 'Erreur lors de l\'assignation',
        description: error instanceof Error ? error.message : 'Une erreur est survenue',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="ml-64 bg-gray-50 dark:bg-gray-900 min-h-screen">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-slate-200 dark:border-gray-700">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Dashboard</h2>
              <p className="text-sm text-slate-600 dark:text-gray-400 mt-1">
                {hasRole(user, ['admin']) ? 
                  'Vue d\'ensemble de toutes les demandes' : 
                  hasRole(user, ['agent']) ? 
                  'Vos demandes d\'assistance' :
                  hasRole(user, ['tech']) ?
                  'Aperçu de votre travail' :
                  'Vue d\'ensemble des demandes et activités'
                }
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <button className="relative p-2 text-slate-400 dark:text-gray-400 hover:text-slate-600 dark:hover:text-white transition-colors">
                <i className="fas fa-bell text-lg"></i>
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                  {statusCounts.new}
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="p-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600 dark:text-gray-400">Nouvelles Demandes</p>
                  <p className="text-3xl font-bold text-slate-800 dark:text-white mt-2" data-testid="stat-new-demands">
                    {statusCounts.new}
                  </p>
                </div>
                <div className="w-12 h-12 bg-red-100 dark:bg-red-900/20 rounded-lg flex items-center justify-center">
                  <i className="fas fa-exclamation-circle text-red-600 dark:text-red-400 text-xl"></i>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600 dark:text-gray-400">En Cours</p>
                  <p className="text-3xl font-bold text-slate-800 dark:text-white mt-2" data-testid="stat-assigned-demands">
                    {statusCounts.assigned}
                  </p>
                </div>
                <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/20 rounded-lg flex items-center justify-center">
                  <i className="fas fa-clock text-amber-600 dark:text-amber-400 text-xl"></i>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600 dark:text-gray-400">Résolues</p>
                  <p className="text-3xl font-bold text-slate-800 dark:text-white mt-2" data-testid="stat-fixed-demands">
                    {statusCounts.fixed}
                  </p>
                </div>
                <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/20 rounded-lg flex items-center justify-center">
                  <i className="fas fa-check-circle text-emerald-600 dark:text-emerald-400 text-xl"></i>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600 dark:text-gray-400">Total</p>
                  <p className="text-3xl font-bold text-slate-800 dark:text-white mt-2" data-testid="stat-total-demands">
                    {displayDemands?.length || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <i className="fas fa-list text-primary text-xl"></i>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Demands Table */}
        <Card>
          <div className="px-6 py-4 border-b border-slate-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-800">
                {hasRole(user, ['admin']) ? 'Toutes les Demandes' : 'Mes Demandes'}
              </h3>
            </div>
          </div>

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
                  {hasRole(user, ['admin']) && (
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Utilisateur
                    </th>
                  )}
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Statut
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Assigné à
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Créé le
                  </th>
                  {hasRole(user, ['admin']) && (
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Actions
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {displayDemands?.map((demand: any) => (
                  <tr key={demand.id} className="hover:bg-slate-50 transition-colors" data-testid={`row-demand-${demand.id}`}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-mono text-slate-800">#{demand.id}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-slate-800 max-w-xs truncate">
                        {demand.description}
                      </div>
                    </td>
                    {hasRole(user, ['admin']) && (
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center mr-3">
                            <i className="fas fa-user text-slate-500 text-xs"></i>
                          </div>
                          <span className="text-sm text-slate-800">{demand.user_name}</span>
                        </div>
                      </td>
                    )}
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(demand.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                      {demand.assigned_tech_name || 'Non assigné'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                      {new Date(demand.created_at).toLocaleDateString('fr-FR')}
                    </td>
                    {hasRole(user, ['admin']) && (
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
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
                  disabled={!selectedTech}
                  data-testid="button-confirm-assign"
                >
                  Assigner
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
