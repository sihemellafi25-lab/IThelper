import { useAuth } from '@/contexts/AuthContext';
import { hasRole } from '@/lib/auth';
import { ReactNode } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { AlertCircle } from 'lucide-react';

interface RoleGateProps {
  children: ReactNode;
  allowed: string[];
  fallback?: ReactNode;
}

export default function RoleGate({ children, allowed, fallback }: RoleGateProps) {
  const { user } = useAuth();

  if (!user || !hasRole(user, allowed)) {
    if (fallback) {
      return <>{fallback}</>;
    }

    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-slate-50">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6">
            <div className="flex mb-4 gap-2">
              <AlertCircle className="h-8 w-8 text-red-500" />
              <h1 className="text-2xl font-bold text-slate-800">Accès refusé</h1>
            </div>
            <p className="mt-4 text-sm text-slate-600">
              Vous n'avez pas les permissions nécessaires pour accéder à cette page.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
