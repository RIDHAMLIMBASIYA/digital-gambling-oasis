
import { useState, useEffect, useRef } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

interface RocketGameProps {
  balance: number;
  setBalance: (balance: number) => void;
}

const RocketGame = ({ balance, setBalance }: RocketGameProps) => {
  const [gameState, setGameState] = useState<'waiting' | 'countdown' | 'flying' | 'crashed' | 'cashed-out'>('waiting');
  const [betAmount, setBetAmount] = useState(0);
  const [multiplier, setMultiplier] = useState(1.0);
  const [crashPoint, setCrashPoint] = useState(0);
  const [autoCashOut, setAutoCashOut] = useState(2.0);
  const [countdown, setCountdown] = useState(5);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const generateCrashPoint = () => {
    // Simple crash point generation (in real implementation, this would be provably fair)
    return 1 + Math.random() * 10;
  };

  const startGame = () => {
    if (betAmount <= 0 || betAmount > balance) return;
    
    setBalance(balance - betAmount);
    setCrashPoint(generateCrashPoint());
    setGameState('countdown');
    setCountdown(5);
    setMultiplier(1.0);

    const countdownInterval = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(countdownInterval);
          startFlight();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const startFlight = () => {
    setGameState('flying');
    
    intervalRef.current = setInterval(() => {
      setMultiplier(prev => {
        const newMultiplier = prev + 0.01;
        
        if (newMultiplier >= crashPoint) {
          setGameState('crashed');
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
          }
          return crashPoint;
        }
        
        // Auto cash out
        if (newMultiplier >= autoCashOut) {
          cashOut(newMultiplier);
          return newMultiplier;
        }
        
        return newMultiplier;
      });
    }, 50);
  };

  const cashOut = (currentMultiplier?: number) => {
    const finalMultiplier = currentMultiplier || multiplier;
    if (gameState === 'flying') {
      const winnings = betAmount * finalMultiplier;
      setBalance(balance + winnings);
      setGameState('cashed-out');
      
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }
  };

  const resetGame = () => {
    setGameState('waiting');
    setMultiplier(1.0);
    setCrashPoint(0);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Game Display */}
        <div className="lg:col-span-2">
          <Card className="bg-slate-800/50 border-slate-700 p-6 h-96">
            <div className="h-full flex flex-col items-center justify-center relative overflow-hidden">
              {/* Background */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-blue-900/20"></div>
              
              {gameState === 'waiting' && (
                <div className="text-center z-10">
                  <div className="text-6xl mb-4">🚀</div>
                  <div className="text-xl text-slate-400">Waiting for next round...</div>
                </div>
              )}

              {gameState === 'countdown' && (
                <div className="text-center z-10">
                  <div className="text-8xl font-bold text-white mb-4">{countdown}</div>
                  <div className="text-xl text-slate-400">Get ready for takeoff!</div>
                </div>
              )}

              {(gameState === 'flying' || gameState === 'crashed' || gameState === 'cashed-out') && (
                <div className="text-center z-10">
                  <div className={`text-8xl font-bold mb-4 transition-all duration-300 ${
                    gameState === 'crashed' ? 'text-red-400 animate-pulse' : 
                    gameState === 'cashed-out' ? 'text-green-400' : 'text-white'
                  }`}>
                    {multiplier.toFixed(2)}x
                  </div>
                  
                  {gameState === 'flying' && (
                    <div className="text-xl text-slate-400 animate-bounce">🚀 Flying...</div>
                  )}
                  
                  {gameState === 'crashed' && (
                    <div className="text-xl text-red-400">💥 CRASHED!</div>
                  )}
                  
                  {gameState === 'cashed-out' && (
                    <div className="text-xl text-green-400">
                      ✅ Cashed out at {multiplier.toFixed(2)}x
                    </div>
                  )}
                </div>
              )}

              {/* Multiplier trail effect */}
              {gameState === 'flying' && (
                <div className="absolute bottom-0 left-0 right-0 h-2 bg-gradient-to-r from-green-400 to-yellow-400 animate-pulse"></div>
              )}
            </div>
          </Card>
        </div>

        {/* Controls */}
        <div className="space-y-4">
          <Card className="bg-slate-800/50 border-slate-700 p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Bet Controls</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-slate-400 mb-2">Bet Amount</label>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    step="0.00000001"
                    value={betAmount}
                    onChange={(e) => setBetAmount(parseFloat(e.target.value) || 0)}
                    className="bg-slate-700 border-slate-600"
                    placeholder="0.00000000"
                    disabled={gameState !== 'waiting'}
                  />
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setBetAmount(betAmount / 2)}
                    disabled={gameState !== 'waiting'}
                  >
                    ½
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setBetAmount(betAmount * 2)}
                    disabled={gameState !== 'waiting'}
                  >
                    2×
                  </Button>
                </div>
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-2">Auto Cash Out</label>
                <Input
                  type="number"
                  step="0.01"
                  value={autoCashOut}
                  onChange={(e) => setAutoCashOut(parseFloat(e.target.value) || 2.0)}
                  className="bg-slate-700 border-slate-600"
                  placeholder="2.00"
                  disabled={gameState === 'flying'}
                />
              </div>

              {gameState === 'waiting' && (
                <Button 
                  className="w-full bg-green-600 hover:bg-green-700"
                  onClick={startGame}
                  disabled={betAmount <= 0 || betAmount > balance}
                >
                  Place Bet
                </Button>
              )}

              {gameState === 'flying' && (
                <Button 
                  className="w-full bg-yellow-600 hover:bg-yellow-700"
                  onClick={() => cashOut()}
                >
                  Cash Out ({multiplier.toFixed(2)}x)
                </Button>
              )}

              {(gameState === 'crashed' || gameState === 'cashed-out') && (
                <Button 
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  onClick={resetGame}
                >
                  New Round
                </Button>
              )}
            </div>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700 p-6">
            <h4 className="text-sm font-semibold text-slate-400 mb-4">Recent Multipliers</h4>
            <div className="flex flex-wrap gap-2">
              {[2.45, 1.23, 5.67, 1.89, 3.21, 1.05, 8.90, 2.10].map((mult, index) => (
                <Badge 
                  key={index} 
                  variant="outline" 
                  className={`
                    ${mult >= 2 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}
                  `}
                >
                  {mult.toFixed(2)}x
                </Badge>
              ))}
            </div>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700 p-6">
            <h4 className="text-sm font-semibold text-slate-400 mb-2">Current Bet</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Bet Amount:</span>
                <span className="text-white">₿ {betAmount.toFixed(8)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Potential Win:</span>
                <span className="text-green-400">
                  ₿ {(betAmount * multiplier).toFixed(8)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Auto Cash Out:</span>
                <span className="text-yellow-400">{autoCashOut.toFixed(2)}x</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default RocketGame;
