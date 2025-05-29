
import { useState, useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Home, Gamepad2, Users, Wallet, Menu, X, LogOut } from 'lucide-react';
import MinesGame from '@/components/games/MinesGame';
import RocketGame from '@/components/games/RocketGame';
import DragonTowerGame from '@/components/games/DragonTowerGame';
import RoyalBlackjackGame from '@/components/games/RoyalBlackjackGame';
import RouletteRoyaleGame from '@/components/games/RouletteRoyaleGame';
import RapidDiceGame from '@/components/games/RapidDiceGame';
import RoyalAviatorGame from '@/components/games/RoyalAviatorGame';
import RichesWheelGame from '@/components/games/RichesWheelGame';
import RoyalPlinkoGame from '@/components/games/RoyalPlinkoGame';
import RoyalKeno from '@/components/games/RoyalKeno';
import RapidCoinFlip from '@/components/games/RapidCoinFlip';
import RoyalHiLo from '@/components/games/RoyalHiLo';
import RiskyLimbo from '@/components/games/RiskyLimbo';
import ComingSoonGame from '@/components/games/ComingSoonGame';
import AuthModal from '@/components/auth/AuthModal';
import WalletModal from '@/components/wallet/WalletModal';
import { useAuth } from '@/contexts/AuthContext';

const Index = () => {
  const [activeGame, setActiveGame] = useState('lobby');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [walletModalOpen, setWalletModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const { user, balance, setBalance, logout } = useAuth();

  const playSound = (type: 'click' | 'nav' | 'login' | 'logout') => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      switch (type) {
        case 'click':
          oscillator.frequency.setValueAtTime(600, audioContext.currentTime);
          break;
        case 'nav':
          oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
          break;
        case 'login':
          oscillator.frequency.setValueAtTime(700, audioContext.currentTime);
          oscillator.frequency.setValueAtTime(900, audioContext.currentTime + 0.1);
          break;
        case 'logout':
          oscillator.frequency.setValueAtTime(500, audioContext.currentTime);
          oscillator.frequency.setValueAtTime(300, audioContext.currentTime + 0.1);
          break;
      }
      
      gainNode.gain.setValueAtTime(0.05, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.2);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.2);
    } catch (error) {
      console.log('Audio not supported');
    }
  };

  const games = [
    { id: 'rmines', name: 'Royal Mines', icon: '💣', players: '4,240', implemented: true },
    { id: 'rrocket', name: 'Rocket Rush', icon: '🚀', players: '6,014', implemented: true },
    { id: 'rdragon', name: 'Royal Dragon Tower', icon: '🐉', players: '2,722', implemented: true },
    { id: 'rblackjack', name: 'Royal Blackjack', icon: '🃏', players: '3,856', implemented: true },
    { id: 'rroulette', name: 'Roulette Royale', icon: '🎰', players: '5,123', implemented: true },
    { id: 'rdice', name: 'Rapid Dice', icon: '🎲', players: '4,567', implemented: true },
    { id: 'raviator', name: 'Royal Aviator', icon: '✈️', players: '4,321', implemented: true },
    { id: 'rwheel', name: 'Riches Wheel', icon: '🎡', players: '3,234', implemented: true },
    { id: 'rplinko', name: 'Royal Plinko', icon: '⚪', players: '3,789', implemented: true },
    { id: 'rkeno', name: 'Royal Keno', icon: '🔢', players: '1,876', implemented: true },
    { id: 'rcoinflip', name: 'Rapid Coin Flip', icon: '🪙', players: '4,123', implemented: true },
    { id: 'rhilo', name: 'Royal HiLo', icon: '📊', players: '2,654', implemented: true },
    { id: 'rlimbo', name: 'Risky Limbo', icon: '📈', players: '2,945', implemented: true },
    { id: 'rbaccarat', name: 'Royal Baccarat', icon: '♠️', players: '2,341', implemented: false },
    { id: 'rslots', name: 'Royal Slots', icon: '🎰', players: '7,890', implemented: false },
    { id: 'rpoker', name: 'Royal Poker', icon: '♦️', players: '3,567', implemented: false },
    { id: 'rcrash', name: 'Rapid Crash', icon: '💥', players: '5,432', implemented: false },
    { id: 'rspaceman', name: 'Rocket Spaceman', icon: '👨‍🚀', players: '2,876', implemented: false }
  ];

  const filteredGames = useMemo(() => {
    if (!searchQuery.trim()) return games;
    return games.filter(game => 
      game.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      game.icon.includes(searchQuery)
    );
  }, [searchQuery]);

  const formatBalance = (amount: number): string => {
    return amount.toFixed(2);
  };

  const handleAuthModal = (mode: 'login' | 'register') => {
    playSound(mode === 'login' ? 'login' : 'click');
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  const closeSidebar = () => setSidebarOpen(false);

  const handleGameClick = (gameId: string) => {
    playSound('nav');
    setActiveGame(gameId);
    closeSidebar();
  };

  const handleLogout = () => {
    playSound('logout');
    logout();
  };

  const renderActiveGame = () => {
    const game = games.find(g => g.id === activeGame);
    
    if (!game?.implemented && activeGame !== 'lobby') {
      return (
        <ComingSoonGame
          gameName={game?.name || 'Game'}
          gameIcon={game?.icon || '🎮'}
          onBack={() => setActiveGame('lobby')}
        />
      );
    }

    switch (activeGame) {
      case 'rmines':
        return <MinesGame balance={balance} setBalance={setBalance} />;
      case 'rrocket':
        return <RocketGame balance={balance} setBalance={setBalance} />;
      case 'rdragon':
        return <DragonTowerGame balance={balance} setBalance={setBalance} />;
      case 'rblackjack':
        return <RoyalBlackjackGame balance={balance} setBalance={setBalance} />;
      case 'rroulette':
        return <RouletteRoyaleGame balance={balance} setBalance={setBalance} />;
      case 'rdice':
        return <RapidDiceGame balance={balance} setBalance={setBalance} />;
      case 'raviator':
        return <RoyalAviatorGame balance={balance} setBalance={setBalance} />;
      case 'rwheel':
        return <RichesWheelGame balance={balance} setBalance={setBalance} />;
      case 'rplinko':
        return <RoyalPlinkoGame balance={balance} setBalance={setBalance} />;
      case 'rkeno':
        return <RoyalKeno balance={balance} setBalance={setBalance} />;
      case 'rcoinflip':
        return <RapidCoinFlip balance={balance} setBalance={setBalance} />;
      case 'rhilo':
        return <RoyalHiLo balance={balance} setBalance={setBalance} />;
      case 'rlimbo':
        return <RiskyLimbo balance={balance} setBalance={setBalance} />;
      default:
        return (
          <div className="space-y-8">
            {/* Professional Watermark */}
            <div className="fixed bottom-4 right-4 z-50 bg-black/80 backdrop-blur-sm rounded-lg px-3 py-2 text-white text-sm border border-slate-700">
              <div className="font-bold">RoyalStake Casino</div>
              <div className="text-xs text-slate-400">Developed by RIDHAM</div>
            </div>

            {/* Featured Game Banner */}
            <Card className="bg-gradient-to-r from-blue-600 to-purple-600 border-0 text-white">
              <div className="p-4 md:p-8 flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="text-center md:text-left">
                  <div className="bg-white/20 px-3 py-1 rounded-full text-sm font-medium mb-4 inline-block">
                    Exclusive Releases
                  </div>
                  <h2 className="text-2xl md:text-3xl font-bold mb-2">Royal Casino</h2>
                  <p className="text-white/80 mb-4">Provably Fair Gaming Experience</p>
                  <Button 
                    variant="secondary" 
                    className="bg-white text-blue-600 hover:bg-white/90"
                    onClick={() => playSound('click')}
                  >
                    Play Now
                  </Button>
                </div>
                <div className="w-24 h-24 md:w-32 md:h-32 bg-white/10 rounded-lg flex items-center justify-center text-4xl md:text-6xl">
                  🎲
                </div>
              </div>
            </Card>

            {/* Game Categories */}
            <div>
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Gamepad2 className="w-5 h-5" />
                All Games
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 md:gap-6">
                {filteredGames.map((game) => (
                  <Card 
                    key={game.id} 
                    className="bg-slate-800/50 border-slate-700 hover:bg-slate-700/50 transition-all cursor-pointer group relative"
                    onClick={() => handleGameClick(game.id)}
                  >
                    <div className="p-3 md:p-6">
                      <div className="text-2xl md:text-4xl mb-2 md:mb-4 group-hover:scale-110 transition-transform">
                        {game.icon}
                      </div>
                      <h4 className="text-sm md:text-xl font-bold text-white mb-1 md:mb-2 truncate">{game.name}</h4>
                      <p className="text-slate-400 text-xs md:text-sm">
                        <span className={`inline-block w-1.5 h-1.5 md:w-2 md:h-2 rounded-full mr-1 md:mr-2 ${game.implemented ? 'bg-green-500' : 'bg-yellow-500'}`}></span>
                        {game.players}
                      </p>
                      {!game.implemented && (
                        <div className="absolute top-2 right-2">
                          <span className="bg-yellow-500 text-black text-xs px-2 py-1 rounded-full font-bold">
                            Soon
                          </span>
                        </div>
                      )}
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
        <div className="container mx-auto px-3 md:px-4 py-3 md:py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 md:gap-4">
            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden p-2"
              onClick={() => {
                playSound('click');
                setSidebarOpen(!sidebarOpen);
              }}
            >
              {sidebarOpen ? <X className="w-4 h-4 md:w-5 md:h-5" /> : <Menu className="w-4 h-4 md:w-5 md:h-5" />}
            </Button>
            <div className="text-lg md:text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              RoyalStake
            </div>
          </div>
          
          <div className="hidden lg:flex items-center gap-6">
            <Input 
              placeholder="Search games..." 
              className="w-64 bg-slate-700 border-slate-600"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2 md:gap-4">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => {
                playSound('nav');
                setActiveGame('lobby');
              }}
              className="text-white hover:text-blue-300 p-2"
            >
              <Home className="w-3 h-3 md:w-4 md:h-4 md:mr-2" />
              <span className="hidden md:inline">Home</span>
            </Button>
            
            {user ? (
              <>
                <div className="hidden sm:block text-right">
                  <div className="text-xs text-slate-400">Balance</div>
                  <div className="font-mono text-sm md:text-lg">₿ {formatBalance(balance)}</div>
                </div>
                <div className="hidden md:block text-right">
                  <div className="text-sm text-slate-400">Welcome</div>
                  <div className="text-sm font-medium">{user.username}</div>
                </div>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => {
                    playSound('click');
                    setWalletModalOpen(true);
                  }}
                  className="border-slate-600 text-xs md:text-sm p-2 md:px-3"
                >
                  <Wallet className="w-3 h-3 md:w-4 md:h-4 md:mr-2" />
                  <span className="hidden md:inline">Wallet</span>
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={handleLogout}
                  className="text-red-400 hover:text-red-300 p-2"
                >
                  <LogOut className="w-3 h-3 md:w-4 md:h-4" />
                </Button>
              </>
            ) : (
              <div className="flex gap-1 md:gap-2">
                <Button 
                  className="bg-blue-600 hover:bg-blue-700 text-xs md:text-sm px-2 md:px-4"
                  onClick={() => handleAuthModal('login')}
                >
                  Login
                </Button>
                <Button 
                  className="bg-green-600 hover:bg-green-700 text-xs md:text-sm px-2 md:px-4"
                  onClick={() => handleAuthModal('register')}
                >
                  Register
                </Button>
              </div>
            )}
          </div>
        </div>
        
        {/* Mobile Search Bar */}
        <div className="lg:hidden px-3 pb-3">
          <Input 
            placeholder="Search games..." 
            className="w-full bg-slate-700 border-slate-600"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className={`bg-slate-800 w-64 min-h-screen transition-transform duration-300 ease-in-out lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} fixed lg:sticky top-16 z-40 overflow-y-auto`}>
          <nav className="p-4 space-y-2">
            <Button
              variant={activeGame === 'lobby' ? 'secondary' : 'ghost'}
              className="w-full justify-start"
              onClick={() => handleGameClick('lobby')}
            >
              <Home className="w-4 h-4 mr-2" />
              Home
            </Button>
            <Button
              variant="ghost"
              className="w-full justify-start"
              onClick={() => {
                playSound('click');
                setWalletModalOpen(true);
              }}
              disabled={!user}
            >
              <Wallet className="w-4 h-4 mr-2" />
              Wallet
            </Button>
            
            <div className="pt-4 border-t border-slate-700">
              <h4 className="text-sm font-semibold text-slate-400 mb-2">GAMES</h4>
              <div className="space-y-1">
                {filteredGames.map((game) => (
                  <Button
                    key={game.id}
                    variant={activeGame === game.id ? 'secondary' : 'ghost'}
                    className="w-full justify-start text-sm py-2 relative"
                    onClick={() => handleGameClick(game.id)}
                  >
                    <span className="mr-2 text-base">{game.icon}</span>
                    <span className="truncate">{game.name}</span>
                    {!game.implemented && (
                      <span className="ml-auto text-xs bg-yellow-500 text-black px-1 rounded">Soon</span>
                    )}
                  </Button>
                ))}
              </div>
            </div>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-3 md:p-6 lg:ml-0">
          {/* Mobile Balance Display */}
          {user && (
            <div className="sm:hidden mb-4 p-3 bg-slate-800/50 rounded-lg">
              <div className="flex justify-between items-center">
                <div>
                  <div className="text-xs text-slate-400">Balance</div>
                  <div className="font-mono text-lg">₿ {formatBalance(balance)}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-400">Welcome</div>
                  <div className="text-sm font-medium">{user.username}</div>
                </div>
              </div>
            </div>
          )}
          
          {renderActiveGame()}
        </main>
      </div>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={closeSidebar}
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
