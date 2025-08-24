import { Link, useLocation } from 'wouter';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { hasRole } from '@/lib/auth';
import { api } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';

const navigation = [
  { name: 'Dashboard', href: '/', icon: 'fas fa-chart-line', roles: ['user', 'agent', 'tech', 'admin'] },
  { name: 'Profil', href: '/profile', icon: 'fas fa-user', roles: ['user', 'agent', 'tech', 'admin'] },
  { name: 'Demande', href: '/demande', icon: 'fas fa-plus-circle', roles: ['agent'] },
  { name: 'Fiche de Panne', href: '/fiche', icon: 'fas fa-clipboard-list', roles: ['agent'] },
  { name: 'Travaux en cours', href: '/work', icon: 'fas fa-wrench', roles: ['tech'] },
  { name: 'Approbation', href: '/approbation', icon: 'fas fa-check-circle', roles: ['admin'] },
  { name: 'PC', href: '/pc', icon: 'fas fa-desktop', roles: ['admin'] },
];

export default function NavBar() {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [location] = useLocation();
  const { toast } = useToast();

  const handleLogout = async () => {
    try {
      await api.logout();
      logout();
      toast({ title: 'Déconnecté avec succès' });
    } catch (error) {
      toast({ 
        title: 'Erreur lors de la déconnexion', 
        variant: 'destructive' 
      });
    }
  };

  if (!user) return null;

  return (
    <div className="fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-gray-900 shadow-lg border-r border-slate-200 dark:border-gray-700">
      {/* Logo and Brand */}
      <div className="flex items-center px-6 py-5 border-b border-slate-200 dark:border-gray-700">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <i className="fas fa-tools text-white text-sm"></i>
          </div>
          <div>
            <h1 className="text-lg font-semibold text-slate-800 dark:text-white">Support IT</h1>
            <p className="text-xs text-slate-500">Système de gestion</p>
          </div>
        </div>
      </div>

      {/* User Info */}
      <div className="px-6 py-4 border-b border-slate-200 dark:border-gray-700 bg-slate-50 dark:bg-gray-800">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
            {user.avatar_url ? (
              <img src={user.avatar_url} alt={user.name} className="w-10 h-10 rounded-full" />
            ) : (
              <i className="fas fa-user text-primary"></i>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-800 dark:text-white truncate">{user.name}</p>
            <div className="flex items-center space-x-2">
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary capitalize">
                {user.role}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 px-4 py-4 space-y-1">
        {navigation
          .filter(item => hasRole(user, item.roles))
          .map((item) => {
            const isActive = location === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                  isActive
                    ? 'text-primary bg-primary/5 border-l-4 border-primary'
                    : 'text-slate-600 dark:text-gray-300 hover:text-slate-800 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-gray-800'
                }`}
                data-testid={`nav-${item.name.toLowerCase().replace(' ', '-')}`}
              >
                <i className={`${item.icon} w-5 h-5 mr-3`}></i>
                {item.name}
              </Link>
            );
          })}

        {/* Theme Toggle */}
        <div className="pt-4 mt-4 border-t border-slate-200 dark:border-gray-700">
          <Button
            onClick={toggleTheme}
            variant="ghost"
            size="sm"
            className="flex items-center w-full px-3 py-2 text-sm font-medium text-slate-600 dark:text-gray-300 hover:text-slate-800 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-gray-800 rounded-lg transition-colors justify-start"
            data-testid="button-theme-toggle"
          >
            {isDark ? (
              <Sun className="w-4 h-4 mr-3" />
            ) : (
              <Moon className="w-4 h-4 mr-3" />
            )}
            {isDark ? 'Mode Clair' : 'Mode Sombre'}
          </Button>
        </div>

        {/* Logout */}
        <div className="pt-2">
          <button
            onClick={handleLogout}
            className="flex items-center w-full px-3 py-2 text-sm font-medium text-red-600 hover:text-red-800 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
            data-testid="button-logout"
          >
            <i className="fas fa-sign-out-alt w-5 h-5 mr-3"></i>
            Déconnexion
          </button>
        </div>
      </nav>
    </div>
  );
}
