
import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Home, Gamepad2, TrendingUp, Users, Wallet, Settings, Menu, X, LogOut } from 'lucide-react';
import MinesGame from '@/components/games/MinesGame';
import RocketGame from '@/components/games/RocketGame';
import DragonTowerGame from '@/components/games/DragonTowerGame';
import AuthModal from '@/components/auth/AuthModal';
import WalletModal from '@/components/wallet/WalletModal';
import { useAuth } from '@/contexts/AuthContext';

const Index = () => {
  const [activeGame, setActiveGame] = useState('lobby');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [walletModalOpen, setWalletModalOpen] = useState(false);
  
  const { user, balance, setBalance, logout } = useAuth();

  const games = [
    { id: 'mines', name: 'Mines', icon: '💣', players: '4,240' },
    { id: 'rocket', name: 'Rocket', icon: '🚀', players: '6,014' },
    { id: 'dragontower', name: 'Dragon Tower', icon: '🐉', players: '2,722' },
  ];

  const handleAuthModal = (mode: 'login' | 'register') => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  const renderActiveGame = () => {
    switch (activeGame) {
      case 'mines':
        return <MinesGame balance={balance} setBalance={setBalance} />;
      case 'rocket':
        return <RocketGame balance={balance} setBalance={setBalance} />;
      case 'dragontower':
        return <DragonTowerGame balance={balance} setBalance={setBalance} />;
      default:
        return (
          <div className="space-y-8">
            {/* Featured Game Banner */}
            <Card className="bg-gradient-to-r from-blue-600 to-purple-600 border-0 text-white">
              <div className="p-8 flex items-center justify-between">
                <div>
                  <div className="bg-white/20 px-3 py-1 rounded-full text-sm font-medium mb-4 inline-block">
                    Exclusive Releases
                  </div>
                  <h2 className="text-3xl font-bold mb-2">Crypto Casino</h2>
                  <p className="text-white/80 mb-4">Provably Fair Gaming Experience</p>
                  <Button variant="secondary" className="bg-white text-blue-600 hover:bg-white/90">
                    Play Now
                  </Button>
                </div>
                <div className="w-32 h-32 bg-white/10 rounded-lg flex items-center justify-center text-6xl">
                  🎲
                </div>
              </div>
            </Card>

            {/* Game Categories */}
            <div>
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Gamepad2 className="w-5 h-5" />
                Popular Games
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {games.map((game) => (
                  <Card 
                    key={game.id} 
                    className="bg-slate-800/50 border-slate-700 hover:bg-slate-700/50 transition-all cursor-pointer group"
                    onClick={() => setActiveGame(game.id)}
                  >
                    <div className="p-6">
                      <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">
                        {game.icon}
                      </div>
                      <h4 className="text-xl font-bold text-white mb-2">{game.name}</h4>
                      <p className="text-slate-400 text-sm">
                        <span className="inline-block w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                        {game.players} playing
                      </p>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      {/* Header */}
      <header className="bg-slate-800/80 backdrop-blur-sm border-b border-slate-700 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
            <div className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              CryptoStake
            </div>
          </div>
          
          <div className="hidden md:flex items-center gap-6">
            <Input 
              placeholder="Search games..." 
              className="w-64 bg-slate-700 border-slate-600"
            />
          </div>

          <div className="flex items-center gap-4">
            {user ? (
              <>
                <div className="text-right">
                  <div className="text-sm text-slate-400">Balance</div>
                  <div className="font-mono text-lg">₿ {balance.toFixed(8)}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-slate-400">Welcome</div>
                  <div className="text-sm font-medium">{user.username}</div>
                </div>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setWalletModalOpen(true)}
                  className="border-slate-600"
                >
                  <Wallet className="w-4 h-4 mr-2" />
                  Wallet
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={logout}
                  className="text-red-400 hover:text-red-300"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              </>
            ) : (
              <>
                <Button 
                  className="bg-blue-600 hover:bg-blue-700"
                  onClick={() => handleAuthModal('login')}
                >
                  Login
                </Button>
                <Button 
                  className="bg-green-600 hover:bg-green-700"
                  onClick={() => handleAuthModal('register')}
                >
                  Register
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className={`bg-slate-800 w-64 min-h-screen transition-transform md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} fixed md:sticky top-16 z-40`}>
          <nav className="p-4 space-y-2">
            <Button
              variant={activeGame === 'lobby' ? 'secondary' : 'ghost'}
              className="w-full justify-start"
              onClick={() => setActiveGame('lobby')}
            >
              <Home className="w-4 h-4 mr-2" />
              Lobby
            </Button>
            <Button
              variant="ghost"
              className="w-full justify-start"
            >
              <TrendingUp className="w-4 h-4 mr-2" />
              Live Bets
            </Button>
            <Button
              variant="ghost"
              className="w-full justify-start"
            >
              <Users className="w-4 h-4 mr-2" />
              Leaderboard
            </Button>
            <Button
              variant="ghost"
              className="w-full justify-start"
              onClick={() => setWalletModalOpen(true)}
              disabled={!user}
            >
              <Wallet className="w-4 h-4 mr-2" />
              Wallet
            </Button>
            
            <div className="pt-4 border-t border-slate-700">
              <h4 className="text-sm font-semibold text-slate-400 mb-2">GAMES</h4>
              {games.map((game) => (
                <Button
                  key={game.id}
                  variant={activeGame === game.id ? 'secondary' : 'ghost'}
                  className="w-full justify-start mb-1"
                  onClick={() => setActiveGame(game.id)}
                >
                  <span className="mr-2">{game.icon}</span>
                  {game.name}
                </Button>
              ))}
            </div>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6 md:ml-0">
          {renderActiveGame()}
        </main>
      </div>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Modals */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        mode={authMode}
        onSwitchMode={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
      />
      
      <WalletModal
        isOpen={walletModalOpen}
        onClose={() => setWalletModalOpen(false)}
      />
    </div>
  );
};

export default Index;
