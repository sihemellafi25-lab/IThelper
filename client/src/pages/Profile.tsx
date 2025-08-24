import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    avatar_url: user?.avatar_url || '',
  });

  const { data: profileData } = useQuery({
    queryKey: ['/api/users', user?.id],
    queryFn: () => user?.id ? api.getUser(user.id) : Promise.reject('No user ID'),
    enabled: !!user?.id,
  });

  const updateProfileMutation = useMutation({
    mutationFn: (updates: any) => api.updateUser(user!.id, updates),
    onSuccess: (updatedUser) => {
      updateUser(updatedUser);
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id] });
      toast({ title: 'Profil mis à jour avec succès' });
      setEditing(false);
    },
    onError: (error) => {
      toast({
        title: 'Erreur lors de la mise à jour',
        description: error instanceof Error ? error.message : 'Une erreur est survenue',
        variant: 'destructive',
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfileMutation.mutate(formData);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || '',
      phone: user?.phone || '',
      avatar_url: user?.avatar_url || '',
    });
    setEditing(false);
  };

  if (!user) return null;

  const displayUser = profileData || user;

  return (
    <div className="ml-64">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="px-6 py-4">
          <h2 className="text-2xl font-bold text-slate-800">Profil</h2>
          <p className="text-sm text-slate-600 mt-1">Gérez vos informations personnelles</p>
        </div>
      </header>

      <main className="p-6">
        <div className="max-w-2xl">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Informations personnelles</span>
                {!editing && (
                  <Button
                    variant="outline"
                    onClick={() => setEditing(true)}
                    data-testid="button-edit-profile"
                  >
                    <i className="fas fa-edit mr-2"></i>
                    Modifier
                  </Button>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Avatar */}
              <div className="flex items-center space-x-4">
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center">
                  {displayUser.avatar_url ? (
                    <img
                      src={displayUser.avatar_url}
                      alt={displayUser.name}
                      className="w-20 h-20 rounded-full object-cover"
                      data-testid="img-avatar"
                    />
                  ) : (
                    <i className="fas fa-user text-primary text-2xl"></i>
                  )}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-800" data-testid="text-username">
                    {displayUser.name}
                  </h3>
                  <p className="text-slate-600">{displayUser.email}</p>
                  <Badge variant="secondary" className="mt-1 capitalize">
                    {displayUser.role}
                  </Badge>
                </div>
              </div>

              {editing ? (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="name">Nom</Label>
                    <Input
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      data-testid="input-name"
                    />
                  </div>

                  <div>
                    <Label htmlFor="phone">Téléphone</Label>
                    <Input
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+33 1 23 45 67 89"
                      data-testid="input-phone"
                    />
                  </div>

                  <div>
                    <Label htmlFor="avatar_url">URL de l'avatar</Label>
                    <Input
                      id="avatar_url"
                      name="avatar_url"
                      type="url"
                      value={formData.avatar_url}
                      onChange={handleChange}
                      placeholder="https://example.com/avatar.jpg"
                      data-testid="input-avatar"
                    />
                  </div>

                  <div className="flex space-x-3">
                    <Button
                      type="submit"
                      disabled={updateProfileMutation.isPending}
                      data-testid="button-save-profile"
                    >
                      {updateProfileMutation.isPending ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Enregistrement...
                        </>
                      ) : (
                        'Enregistrer'
                      )}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleCancel}
                      data-testid="button-cancel-edit"
                    >
                      Annuler
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  <div>
                    <Label className="text-slate-600">Email</Label>
                    <p className="text-slate-800 font-medium" data-testid="text-email">
                      {displayUser.email}
                    </p>
                  </div>

                  <div>
                    <Label className="text-slate-600">Téléphone</Label>
                    <p className="text-slate-800 font-medium" data-testid="text-phone">
                      {displayUser.phone || 'Non renseigné'}
                    </p>
                  </div>

                  <div>
                    <Label className="text-slate-600">Rôle</Label>
                    <p className="text-slate-800 font-medium capitalize" data-testid="text-role">
                      {displayUser.role}
                    </p>
                  </div>

                  <div>
                    <Label className="text-slate-600">Membre depuis</Label>
                    <p className="text-slate-800 font-medium" data-testid="text-created-at">
                      {new Date(displayUser.created_at).toLocaleDateString('fr-FR', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
