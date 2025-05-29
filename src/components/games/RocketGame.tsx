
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
  const [hasBet, setHasBet] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [gameResult, setGameResult] = useState<'win' | 'lose'>('lose');
  const [winAmount, setWinAmount] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const watermark = (
    <div className="fixed bottom-4 right-4 z-50 bg-black/80 backdrop-blur-sm rounded-lg px-3 py-2 text-white text-sm border border-slate-700">
      <div className="font-bold">Rocket Rush - RIDHAM</div>
    </div>
  );

  const playSound = (type: 'win' | 'lose' | 'click' | 'rocket' | 'crash' | 'cashout') => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      switch (type) {
        case 'rocket':
          oscillator.frequency.setValueAtTime(200, audioContext.currentTime);
          oscillator.frequency.exponentialRampToValueAtTime(800, audioContext.currentTime + 2);
          break;
        case 'crash':
          oscillator.frequency.setValueAtTime(400, audioContext.currentTime);
          oscillator.frequency.exponentialRampToValueAtTime(50, audioContext.currentTime + 0.5);
          break;
        case 'win':
          oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
          oscillator.frequency.setValueAtTime(1200, audioContext.currentTime + 0.1);
          oscillator.frequency.setValueAtTime(1000, audioContext.currentTime + 0.2);
          break;
        case 'lose':
          oscillator.frequency.setValueAtTime(300, audioContext.currentTime);
          oscillator.frequency.setValueAtTime(150, audioContext.currentTime + 0.3);
          break;
        case 'cashout':
          oscillator.frequency.setValueAtTime(600, audioContext.currentTime);
          oscillator.frequency.setValueAtTime(800, audioContext.currentTime + 0.1);
          break;
        case 'click':
          oscillator.frequency.setValueAtTime(600, audioContext.currentTime);
          break;
      }
      
      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    } catch (error) {
      console.log('Audio not supported');
    }
  };

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const generateCrashPoint = () => {
    const random = Math.random();
    // Better distribution for more realistic crash points
    if (random < 0.3) return 1.01 + Math.random() * 1.5; // 1.01x - 2.5x (30% chance)
    if (random < 0.6) return 2.5 + Math.random() * 2.5; // 2.5x - 5x (30% chance)
    if (random < 0.85) return 5 + Math.random() * 5; // 5x - 10x (25% chance)
    return 10 + Math.random() * 40; // 10x - 50x (15% chance)
  };

  const startGame = () => {
    if (betAmount <= 0 || betAmount > balance) {
      playSound('lose');
      return;
    }
    
    playSound('click');
    setBalance(parseFloat((balance - betAmount).toFixed(2)));
    setHasBet(true);
    const newCrashPoint = generateCrashPoint();
    setCrashPoint(parseFloat(newCrashPoint.toFixed(2)));
    setGameState('countdown');
    setCountdown(3);
    setMultiplier(1.0);
    setShowResult(false);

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
    playSound('rocket');
    
    intervalRef.current = setInterval(() => {
      setMultiplier(prev => {
        // Variable increment speed for more realistic flight
        const baseIncrement = 0.01;
        const randomFactor = 0.5 + Math.random() * 0.5; // 0.5 to 1.0
        const increment = baseIncrement * randomFactor;
        const newMultiplier = parseFloat((prev + increment).toFixed(2));
        
        // Check if we should crash
        if (newMultiplier >= crashPoint) {
          setGameState('crashed');
          playSound('crash');
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
          }
          
          if (hasBet) {
            setGameResult('lose');
            setWinAmount(0);
            setShowResult(true);
            setTimeout(() => playSound('lose'), 300);
          }
          
          return parseFloat(crashPoint.toFixed(2));
        }
        
        // Auto cash out check
        if (newMultiplier >= autoCashOut && autoCashOut > 1 && hasBet && gameState === 'flying') {
          cashOut(newMultiplier);
          return newMultiplier;
        }
        
        return newMultiplier;
      });
    }, 50); // Faster update for smoother animation
  };

  const cashOut = (currentMultiplier?: number) => {
    const finalMultiplier = currentMultiplier || multiplier;
    if ((gameState === 'flying' || gameState === 'countdown') && hasBet) {
      const winnings = parseFloat((betAmount * finalMultiplier).toFixed(2));
      setBalance(parseFloat((balance + winnings).toFixed(2)));
      setGameState('cashed-out');
      setGameResult('win');
      setWinAmount(winnings);
      setShowResult(true);
      playSound('cashout');
      setTimeout(() => playSound('win'), 200);
      
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }
  };

  const resetGame = () => {
    playSound('click');
    setGameState('waiting');
    setMultiplier(1.0);
    setCrashPoint(0);
    setHasBet(false);
    setShowResult(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {watermark}
      
      {/* Result Popup */}
      {showResult && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="bg-slate-800 border-slate-700 p-6 text-center max-w-sm">
            <div className={`text-6xl mb-4 ${gameResult === 'win' ? 'animate-bounce' : 'animate-pulse'}`}>
              {gameResult === 'win' ? '🚀🎉' : '💥💣'}
            </div>
            <h3 className={`text-2xl font-bold mb-2 ${gameResult === 'win' ? 'text-green-400' : 'text-red-400'}`}>
              {gameResult === 'win' ? 'You Won!' : 'You Lost!'}
            </h3>
            <p className="text-white mb-4">
              {gameResult === 'win' 
                ? `Cashed out at ${multiplier.toFixed(2)}x for ₿${winAmount.toFixed(2)}!`
                : `Rocket crashed at ${multiplier.toFixed(2)}x!`
              }
            </p>
            <Button onClick={() => setShowResult(false)} className="w-full">
              Continue
            </Button>
          </Card>
        </div>
      )}
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Game Display */}
        <div className="lg:col-span-2">
          <Card className="bg-slate-800/50 border-slate-700 p-6 h-96">
            <div className="h-full flex flex-col items-center justify-center relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-blue-900/20"></div>
              
              {gameState === 'waiting' && (
                <div className="text-center z-10">
                  <div className="text-6xl mb-4">🚀</div>
                  <div className="text-xl text-slate-400">Waiting for next round...</div>
                </div>
              )}

              {gameState === 'countdown' && (
                <div className="text-center z-10">
                  <div className="text-8xl font-bold text-white mb-4 animate-pulse">{countdown}</div>
                  <div className="text-xl text-slate-400">Get ready for takeoff!</div>
                </div>
              )}

              {(gameState === 'flying' || gameState === 'crashed' || gameState === 'cashed-out') && (
                <div className="text-center z-10">
                  <div className={`text-8xl font-bold mb-4 transition-all duration-300 ${
                    gameState === 'crashed' ? 'text-red-400 animate-pulse' : 
                    gameState === 'cashed-out' ? 'text-green-400' : 'text-white animate-bounce'
                  }`}>
                    {multiplier.toFixed(2)}x
                  </div>
                  
                  {gameState === 'flying' && (
                    <div className="text-xl text-slate-400 animate-bounce">🚀 Flying...</div>
                  )}
                  
                  {gameState === 'crashed' && (
                    <div className="text-xl text-red-400">💥 CRASHED at {crashPoint.toFixed(2)}x!</div>
                  )}
                  
                  {gameState === 'cashed-out' && (
                    <div className="text-xl text-green-400">
                      ✅ Cashed out at {multiplier.toFixed(2)}x
                    </div>
                  )}
                </div>
              )}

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
                    step="0.01"
                    value={betAmount}
                    onChange={(e) => setBetAmount(parseFloat(e.target.value) || 0)}
                    className="bg-slate-700 border-slate-600"
                    placeholder="0.00"
                    disabled={gameState !== 'waiting'}
                  />
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setBetAmount(Math.max(0, betAmount / 2))}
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
                  Place Bet (₿ {betAmount.toFixed(2)})
                </Button>
              )}

              {gameState === 'flying' && hasBet && (
                <Button 
                  className="w-full bg-yellow-600 hover:bg-yellow-700 animate-pulse"
                  onClick={() => cashOut()}
                >
                  Cash Out (₿{(betAmount * multiplier).toFixed(2)})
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
                <span className="text-white">₿ {betAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Potential Win:</span>
                <span className="text-green-400">
                  ₿ {(betAmount * multiplier).toFixed(2)}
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
