import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, Clock, User, Wrench } from 'lucide-react';

export default function Approbation() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: completedWork, isLoading } = useQuery({
    queryKey: ['/api/demands/completed'],
    queryFn: () => api.getAllDemands(),
  });

  const approveDemandMutation = useMutation({
    mutationFn: (demandId: string) => api.approveDemand(demandId),
    onSuccess: () => {
      toast({ title: 'Travail approuvé avec succès' });
      queryClient.invalidateQueries({ queryKey: ['/api/demands/completed'] });
    },
    onError: () => {
      toast({ 
        title: 'Erreur lors de l\'approbation', 
        variant: 'destructive' 
      });
    },
  });

  if (!user) return null;

  // Filter only completed demands that need approval
  const completedDemands = completedWork?.filter(demand => demand.status === 'completed') || [];

  return (
    <div className="pl-64 min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Approbation des Travaux
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Approuvez les travaux terminés par les techniciens
          </p>
        </div>

        {isLoading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="text-gray-600 dark:text-gray-400 mt-2">Chargement...</p>
          </div>
        ) : completedDemands.length === 0 ? (
          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardContent className="text-center py-8">
              <CheckCircle2 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400">
                Aucun travail en attente d'approbation
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6">
            {completedDemands.map((demand) => (
              <Card 
                key={demand.id} 
                className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white">
                      Demande #{demand.id.slice(-6)}
                    </CardTitle>
                    <Badge 
                      variant="outline" 
                      className="bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800"
                    >
                      <Clock className="w-3 h-3 mr-1" />
                      En attente d'approbation
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white mb-2">Description</h4>
                    <p className="text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-900 p-3 rounded-lg">
                      {demand.description}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center space-x-2">
                      <User className="w-4 h-4 text-gray-500" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        Agent: {demand.user_name || 'N/A'}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Wrench className="w-4 h-4 text-gray-500" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        Technicien: {demand.assigned_tech_name || 'N/A'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
                    <Clock className="w-4 h-4" />
                    <span>Créé le: {new Date(demand.created_at).toLocaleDateString('fr-FR')}</span>
                    <span>•</span>
                    <span>Mis à jour: {new Date(demand.updated_at).toLocaleDateString('fr-FR')}</span>
                  </div>

                  <div className="flex justify-end pt-4">
                    <Button
                      onClick={() => approveDemandMutation.mutate(demand.id)}
                      disabled={approveDemandMutation.isPending}
                      className="bg-green-600 hover:bg-green-700 text-white"
                      data-testid={`button-approve-${demand.id}`}
                    >
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      {approveDemandMutation.isPending ? 'Approbation...' : 'Approuver'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}