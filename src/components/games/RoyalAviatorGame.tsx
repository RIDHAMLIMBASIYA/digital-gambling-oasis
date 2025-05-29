
import { useState, useEffect, useRef } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

interface RoyalAviatorGameProps {
  balance: number;
  setBalance: (balance: number) => void;
}

const RoyalAviatorGame = ({ balance, setBalance }: RoyalAviatorGameProps) => {
  const [gameState, setGameState] = useState<'waiting' | 'flying' | 'crashed' | 'cashed-out'>('waiting');
  const [betAmount, setBetAmount] = useState(0);
  const [multiplier, setMultiplier] = useState(1.0);
  const [crashPoint, setCrashPoint] = useState(0);
  const [hasBet, setHasBet] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [gameResult, setGameResult] = useState<'win' | 'lose'>('lose');
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const watermark = (
    <div className="fixed bottom-4 right-4 z-50 bg-black/80 backdrop-blur-sm rounded-lg px-3 py-2 text-white text-sm border border-slate-700">
      <div className="font-bold">Royal Aviator - RIDHAM</div>
    </div>
  );

  const playSound = (type: 'win' | 'lose' | 'click' | 'fly' | 'crash') => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      switch (type) {
        case 'fly':
          oscillator.frequency.setValueAtTime(300, audioContext.currentTime);
          oscillator.frequency.exponentialRampToValueAtTime(600, audioContext.currentTime + 1);
          break;
        case 'crash':
          oscillator.frequency.setValueAtTime(500, audioContext.currentTime);
          oscillator.frequency.exponentialRampToValueAtTime(100, audioContext.currentTime + 0.5);
          break;
        case 'win':
          oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
          oscillator.frequency.setValueAtTime(1000, audioContext.currentTime + 0.2);
          break;
        case 'lose':
          oscillator.frequency.setValueAtTime(300, audioContext.currentTime);
          oscillator.frequency.setValueAtTime(150, audioContext.currentTime + 0.3);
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

  const generateCrashPoint = () => {
    const random = Math.random();
    if (random < 0.4) return 1.01 + Math.random() * 2; // 1.01x - 3x
    if (random < 0.7) return 3 + Math.random() * 4; // 3x - 7x
    return 7 + Math.random() * 8; // 7x - 15x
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
    setCrashPoint(newCrashPoint);
    setGameState('flying');
    setMultiplier(1.0);
    setShowResult(false);
    playSound('fly');
    
    intervalRef.current = setInterval(() => {
      setMultiplier(prev => {
        const increment = Math.random() * 0.05 + 0.02;
        const newMultiplier = parseFloat((prev + increment).toFixed(2));
        
        if (newMultiplier >= crashPoint) {
          setGameState('crashed');
          playSound('crash');
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
          }
          
          if (hasBet) {
            setGameResult('lose');
            setShowResult(true);
            playSound('lose');
          }
          
          return parseFloat(crashPoint.toFixed(2));
        }
        
        return newMultiplier;
      });
    }, 150);
  };

  const cashOut = () => {
    if (gameState === 'flying' && hasBet) {
      const winnings = parseFloat((betAmount * multiplier).toFixed(2));
      setBalance(parseFloat((balance + winnings).toFixed(2)));
      setGameState('cashed-out');
      setGameResult('win');
      setShowResult(true);
      playSound('win');
      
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
    <div className="max-w-4xl mx-auto space-y-6">
      {watermark}
      
      {/* Result Popup */}
      {showResult && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="bg-slate-800 border-slate-700 p-6 text-center max-w-sm">
            <div className={`text-6xl mb-4 ${gameResult === 'win' ? 'animate-bounce' : 'animate-pulse'}`}>
              {gameResult === 'win' ? '✈️🎉' : '💥✈️'}
            </div>
            <h3 className={`text-2xl font-bold mb-2 ${gameResult === 'win' ? 'text-green-400' : 'text-red-400'}`}>
              {gameResult === 'win' ? 'Flight Success!' : 'Plane Crashed!'}
            </h3>
            <p className="text-white mb-4">
              {gameResult === 'win' 
                ? `Cashed out at ${multiplier.toFixed(2)}x for ₿${(betAmount * multiplier).toFixed(2)}!`
                : `Plane crashed at ${multiplier.toFixed(2)}x!`
              }
            </p>
            <Button onClick={() => setShowResult(false)} className="w-full">
              Continue
            </Button>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card className="bg-slate-800/50 border-slate-700 p-6 h-80">
            <div className="h-full flex flex-col items-center justify-center relative">
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-sky-900/20"></div>
              
              {gameState === 'waiting' && (
                <div className="text-center z-10">
                  <div className="text-6xl mb-4">✈️</div>
                  <div className="text-xl text-slate-400">Ready for takeoff...</div>
                </div>
              )}

              {(gameState === 'flying' || gameState === 'crashed' || gameState === 'cashed-out') && (
                <div className="text-center z-10">
                  <div className={`text-7xl font-bold mb-4 ${
                    gameState === 'crashed' ? 'text-red-400 animate-pulse' : 
                    gameState === 'cashed-out' ? 'text-green-400' : 'text-white'
                  }`}>
                    {multiplier.toFixed(2)}x
                  </div>
                  
                  {gameState === 'flying' && (
                    <div className="text-xl text-slate-400">✈️ Flying high...</div>
                  )}
                  
                  {gameState === 'crashed' && (
                    <div className="text-xl text-red-400">💥 Crashed at {crashPoint.toFixed(2)}x!</div>
                  )}
                  
                  {gameState === 'cashed-out' && (
                    <div className="text-xl text-green-400">✈️ Safe landing at {multiplier.toFixed(2)}x!</div>
                  )}
                </div>
              )}
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="bg-slate-800/50 border-slate-700 p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Flight Controls</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-slate-400 mb-2">Bet Amount</label>
                <Input
                  type="number"
                  step="0.01"
                  value={betAmount}
                  onChange={(e) => setBetAmount(parseFloat(e.target.value) || 0)}
                  className="bg-slate-700 border-slate-600"
                  placeholder="0.00"
                  disabled={gameState !== 'waiting'}
                />
              </div>

              {gameState === 'waiting' && (
                <Button 
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  onClick={startGame}
                  disabled={betAmount <= 0 || betAmount > balance}
                >
                  Take Flight (₿ {betAmount.toFixed(2)})
                </Button>
              )}

              {gameState === 'flying' && hasBet && (
                <Button 
                  className="w-full bg-green-600 hover:bg-green-700 animate-pulse"
                  onClick={cashOut}
                >
                  Cash Out ({multiplier.toFixed(2)}x)
                </Button>
              )}

              {(gameState === 'crashed' || gameState === 'cashed-out') && (
                <Button 
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  onClick={resetGame}
                >
                  New Flight
                </Button>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default RoyalAviatorGame;
