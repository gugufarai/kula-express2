import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useMyDriver } from '@/hooks/useDeliveries';
import { Bike, LayoutDashboard, History, LogOut, Menu, X, Map } from 'lucide-react';

interface DriverLayoutProps {
  children: React.ReactNode;
}

const DriverLayout: React.FC<DriverLayoutProps> = ({ children }) => {
  const { signOut } = useAuth();
  const { data: driver } = useMyDriver();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { path: '/driver/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/driver/map', label: 'Mapa', icon: Map },
    { path: '/driver/history', label: 'Histórico', icon: History },
  ];

  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith('/driver/delivery');

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-card border-b">
        <div className="flex items-center justify-between p-4 max-w-4xl mx-auto">
          <Link to="/driver/dashboard" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <Bike className="h-5 w-5 text-primary-foreground" />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg">KULA</span>
              <Badge variant="outline" className="text-xs">Motorista</Badge>
            </div>
          </Link>

          {/* Status Badge */}
          {driver && (
            <div className="hidden sm:flex items-center gap-2">
              <Badge variant={driver.is_available ? 'default' : 'secondary'}>
                {driver.is_available ? '🟢 Online' : '⚪ Offline'}
              </Badge>
            </div>
          )}

          {/* Mobile Menu Button */}
          <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </Button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="absolute top-full left-0 right-0 bg-card border-b shadow-lg">
            <nav className="p-4 space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive(item.path)
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-muted'
                  }`}
                >
                  <item.icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </Link>
              ))}
              <Button variant="ghost" className="w-full justify-start gap-3 mt-2" onClick={() => signOut()}>
                <LogOut className="h-5 w-5" />
                <span>Sair</span>
              </Button>
            </nav>
          </div>
        )}
      </header>

      {/* Bottom Navigation - Mobile */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t md:hidden">
        <div className="flex items-center justify-around p-2">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg ${
                isActive(item.path)
                  ? 'text-primary'
                  : 'text-muted-foreground'
              }`}
            >
              <item.icon className="h-6 w-6" />
              <span className="text-xs">{item.label}</span>
            </Link>
          ))}
          <button
            onClick={() => signOut()}
            className="flex flex-col items-center gap-1 px-4 py-2 rounded-lg text-muted-foreground"
          >
            <LogOut className="h-6 w-6" />
            <span className="text-xs">Sair</span>
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="pt-20 pb-20 md:pb-8">
        {children}
      </main>
    </div>
  );
};

export default DriverLayout;
