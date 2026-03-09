import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { LogOut, User } from 'lucide-react';
import { useGetCallerProfile } from '../hooks/useQueries';

export default function Header() {
  const { identity, clear, isLoggingIn } = useInternetIdentity();
  const queryClient = useQueryClient();
  const { data: userProfile } = useGetCallerProfile();

  const isAuthenticated = !!identity;

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
  };

  return (
    <header className="sticky top-0 z-50 border-b border-sky-100 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <img src="/assets/generated/evershine-logo.dim_200x200.png" alt="Evershine Cleaners" className="h-10 w-10" />
          <span className="text-xl font-bold text-gray-900">Evershine Cleaners</span>
        </div>

        {isAuthenticated && (
          <div className="flex items-center gap-4">
            {userProfile && (
              <div className="flex items-center gap-2 text-sm">
                <User className="h-4 w-4 text-sky-600" />
                <span className="hidden font-medium text-gray-700 sm:inline">{userProfile.name}</span>
              </div>
            )}
            <Button
              onClick={handleLogout}
              disabled={isLoggingIn}
              variant="outline"
              size="sm"
              className="border-sky-200 hover:bg-sky-50"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}
