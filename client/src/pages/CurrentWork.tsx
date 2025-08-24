import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';

export default function CurrentWork() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: currentWork } = useQuery({
    queryKey: ['/api/work/current'],
    queryFn: () => api.getCurrentWork(),
  });

  const fixDemandMutation = useMutation({
    mutationFn: (demandId: string) => api.fixDemand(demandId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/work/current'] });
      queryClient.invalidateQueries({ queryKey: ['/api/demands'] });
      toast({ title: 'Demande marquée comme résolue' });
    },
    onError: (error) => {
      toast({
        title: 'Erreur lors du marquage',
        description: error instanceof Error ? error.message : 'Une erreur est survenue',
        variant: 'destructive',
      });
    },
  });

  // Group demands by technician
  const demandsByTech = currentWork?.reduce((acc: any, demand: any) => {
    const techName = demand.assigned_tech_name || 'Non assigné';
    if (!acc[techName]) {
      acc[techName] = [];
    }
    acc[techName].push(demand);
    return acc;
  }, {}) || {};

  const canMarkFixed = (demand: any) => {
    if (user?.role === 'admin') return true;
    if (user?.role === 'tech' && demand.assigned_tech_id === user.id) return true;
    return false;
  };

  const handleMarkFixed = (demandId: string) => {
    fixDemandMutation.mutate(demandId);
  };

  return (
    <div className="ml-64">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="px-6 py-4">
          <h2 className="text-2xl font-bold text-slate-800">Travaux en cours</h2>
          <p className="text-sm text-slate-600 mt-1">Demandes assignées aux techniciens</p>
        </div>
      </header>

      <main className="p-6">
        {/* Summary */}
        <div className="mb-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-6">
                <div className="text-center">
                  <p className="text-3xl font-bold text-amber-600" data-testid="stat-total-work">
                    {currentWork?.length || 0}
                  </p>
                  <p className="text-sm text-slate-600">Demandes en cours</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-primary" data-testid="stat-active-techs">
                    {Object.keys(demandsByTech).length}
                  </p>
                  <p className="text-sm text-slate-600">Techniciens actifs</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Work by Technician */}
        {Object.keys(demandsByTech).length > 0 ? (
          <div className="space-y-6">
            {Object.entries(demandsByTech).map(([techName, demands]: [string, any]) => (
              <Card key={techName}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                        <i className="fas fa-user text-primary"></i>
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-slate-800">{techName}</h3>
                        <p className="text-sm text-slate-600">{demands.length} demande(s) en cours</p>
                      </div>
                    </div>
                    <Badge variant="secondary" className="bg-amber-100 text-amber-800">
                      {demands.length}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {demands.map((demand: any) => (
                      <div 
                        key={demand.id} 
                        className="border border-slate-200 rounded-lg p-4 hover:bg-slate-50 transition-colors"
                        data-testid={`work-item-${demand.id}`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <span className="text-sm font-mono text-slate-600">#{demand.id}</span>
                              <Badge variant="secondary" className="bg-amber-100 text-amber-800">
                                Assigné
                              </Badge>
                            </div>
                            <p className="text-slate-800 mb-2">{demand.description}</p>
                            <div className="flex items-center text-sm text-slate-500 space-x-4">
                              <span>
                                <i className="fas fa-user mr-1"></i>
                                {demand.user_name}
                              </span>
                              <span>
                                <i className="fas fa-clock mr-1"></i>
                                Créé le {new Date(demand.created_at).toLocaleDateString('fr-FR')}
                              </span>
                            </div>
                          </div>
                          
                          {canMarkFixed(demand) && (
                            <div className="ml-4">
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button
                                    size="sm"
                                    className="bg-emerald-600 hover:bg-emerald-700 text-white"
                                    data-testid={`button-fix-${demand.id}`}
                                  >
                                    <i className="fas fa-check mr-2"></i>
                                    Marquer comme résolu
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Confirmer la résolution</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Êtes-vous sûr de vouloir marquer cette demande comme résolue ?
                                      <br />
                                      <strong>#{demand.id}:</strong> {demand.description}
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel data-testid="button-cancel-fix">
                                      Annuler
                                    </AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() => handleMarkFixed(demand.id)}
                                      className="bg-emerald-600 hover:bg-emerald-700"
                                      data-testid="button-confirm-fix"
                                    >
                                      Marquer comme résolu
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-8">
              <div className="text-center">
                <i className="fas fa-clipboard-check text-4xl text-slate-300 mb-4"></i>
                <h3 className="text-lg font-medium text-slate-800 mb-2">Aucun travail en cours</h3>
                <p className="text-slate-600">
                  Toutes les demandes ont été traitées ou aucune demande n'a encore été assignée.
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
