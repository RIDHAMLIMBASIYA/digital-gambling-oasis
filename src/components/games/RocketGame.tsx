import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import { Rocket, TrendingUp, X } from 'lucide-react';

interface RocketGameProps {
  balance: number;
  setBalance: (balance: number) => void;
}

const RocketGame = ({ balance, setBalance }: RocketGameProps) => {
  const { user } = useAuth();
  const [betAmount, setBetAmount] = useState(10);
  const [multiplier, setMultiplier] = useState(1.00);
  const [gameState, setGameState] = useState<'waiting' | 'flying' | 'crashed' | 'cashed-out'>('waiting');
  const [autoCashOut, setAutoCashOut] = useState(2.0);
  const [gameHistory, setGameHistory] = useState<number[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const crashPointRef = useRef<number>(0);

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

  const startGame = () => {
    if (!user || betAmount > balance || betAmount <= 0) return;
    
    playSound('click');
    setBalance(parseFloat((balance - betAmount).toFixed(2)));
    setIsPlaying(true);
    setGameState('flying');
    setMultiplier(1.00);
    
    // Generate crash point with better distribution and ensure it's at least 1.01
    const randomValue = Math.random();
    crashPointRef.current = parseFloat((1.01 + Math.pow(randomValue, 3) * 15).toFixed(2));
    
    console.log('Game started - Crash point:', crashPointRef.current);
    
    playSound('rocket');
    
    // Start multiplier animation
    intervalRef.current = setInterval(() => {
      setMultiplier(prev => {
        const increment = 0.01; // Fixed increment for consistent behavior
        const newMultiplier = parseFloat((prev + increment).toFixed(2));
        
        console.log('Current multiplier:', newMultiplier, 'Crash point:', crashPointRef.current);
        
        // Check for crash FIRST (before auto cash out)
        if (newMultiplier >= crashPointRef.current) {
          console.log('CRASH! Multiplier reached crash point');
          crash();
          return crashPointRef.current;
        }
        
        // Auto cash out (only if we haven't crashed)
        if (newMultiplier >= autoCashOut && autoCashOut > 1) {
          console.log('Auto cash out triggered at:', newMultiplier);
          cashOut(newMultiplier);
          return newMultiplier;
        }
        
        return newMultiplier;
      });
    }, 100); // Slightly slower for better visibility
  };

  const cashOut = (currentMultiplier?: number) => {
    if (gameState !== 'flying') return;
    
    const finalMultiplier = currentMultiplier || multiplier;
    const winAmount = parseFloat((betAmount * finalMultiplier).toFixed(2));
    
    console.log('Cashing out at:', finalMultiplier, 'Win amount:', winAmount);
    
    setBalance(parseFloat((balance + winAmount).toFixed(2)));
    setGameState('cashed-out');
    setIsPlaying(false);
    
    playSound('cashout');
    setTimeout(() => playSound('win'), 200);
    
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    
    // Add to history
    setGameHistory(prev => [finalMultiplier, ...prev.slice(0, 9)]);
    
    setTimeout(() => {
      setGameState('waiting');
    }, 3000);
  };

  const crash = () => {
    console.log('Game crashed at:', crashPointRef.current);
    setGameState('crashed');
    setIsPlaying(false);
    
    playSound('crash');
    setTimeout(() => playSound('lose'), 300);
    
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    
    // Add to history
    setGameHistory(prev => [crashPointRef.current, ...prev.slice(0, 9)]);
    
    setTimeout(() => {
      setGameState('waiting');
    }, 3000);
  };

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const formatCurrency = (amount: number) => {
    return `₿ ${amount.toFixed(2)}`;
  };

  return (
    <div className="min-h-screen bg-[#0f1419] text-white p-4">
      {watermark}
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Game Area */}
          <div className="lg:col-span-2">
            <Card className="bg-[#1a2c38] border-[#2f4553] h-96">
              <CardContent className="p-6 h-full flex flex-col justify-center items-center relative">
                <div className="text-center">
                  <div className={`text-8xl font-bold transition-all duration-100 ${
                    gameState === 'flying' ? 'text-[#00d4aa] animate-pulse' :
                    gameState === 'crashed' ? 'text-red-500' :
                    gameState === 'cashed-out' ? 'text-yellow-500' :
                    'text-white'
                  }`}>
                    {multiplier.toFixed(2)}x
                  </div>
                  
                  <div className="mt-4">
                    <Rocket 
                      className={`w-16 h-16 mx-auto transition-all duration-100 ${
                        gameState === 'flying' ? 'text-[#00d4aa] animate-bounce' :
                        gameState === 'crashed' ? 'text-red-500' :
                        'text-gray-400'
                      }`} 
                    />
                  </div>
                  
                  {gameState === 'crashed' && (
                    <div className="mt-4 text-red-500 font-bold text-xl animate-pulse">
                      💥 CRASHED AT {crashPointRef.current.toFixed(2)}x
                    </div>
                  )}
                  
                  {gameState === 'cashed-out' && (
                    <div className="mt-4 text-yellow-500 font-bold text-xl">
                      ✅ CASHED OUT AT {multiplier.toFixed(2)}x
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* History */}
            <Card className="bg-[#1a2c38] border-[#2f4553] mt-4">
              <CardHeader>
                <CardTitle className="text-white text-lg flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Recent Games
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex space-x-2 overflow-x-auto">
                  {gameHistory.length === 0 ? (
                    <div className="text-gray-400 text-sm">No games played yet</div>
                  ) : (
                    gameHistory.map((crash, index) => (
                      <div
                        key={index}
                        className={`px-3 py-2 rounded text-sm font-bold whitespace-nowrap ${
                          crash >= 2 ? 'bg-[#00d4aa] text-black' :
                          crash >= 1.5 ? 'bg-yellow-500 text-black' :
                          'bg-red-500 text-white'
                        }`}
                      >
                        {crash.toFixed(2)}x
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Controls */}
          <div className="space-y-4">
            <Card className="bg-[#1a2c38] border-[#2f4553]">
              <CardHeader>
                <CardTitle className="text-white text-lg">Place Bet</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Bet Amount</label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      step="0.01"
                      value={betAmount}
                      onChange={(e) => setBetAmount(parseFloat(e.target.value) || 0)}
                      className="bg-[#0f1419] border-[#2f4553] text-white"
                      disabled={isPlaying}
                      placeholder="0.00"
                    />
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => setBetAmount(Math.max(0, betAmount / 2))}
                      disabled={isPlaying}
                      className="border-[#2f4553] text-white"
                    >
                      ½
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => setBetAmount(betAmount * 2)}
                      disabled={isPlaying}
                      className="border-[#2f4553] text-white"
                    >
                      2×
                    </Button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-2">Auto Cash Out</label>
                  <Input
                    type="number"
                    step="0.1"
                    value={autoCashOut}
                    onChange={(e) => setAutoCashOut(parseFloat(e.target.value) || 2.0)}
                    className="bg-[#0f1419] border-[#2f4553] text-white"
                    disabled={isPlaying}
                    placeholder="2.00"
                  />
                </div>

                {gameState === 'waiting' ? (
                  <Button
                    onClick={startGame}
                    disabled={!user || betAmount > balance || betAmount <= 0}
                    className="w-full bg-[#00d4aa] hover:bg-[#00b894] text-black font-bold py-3"
                  >
                    Bet {formatCurrency(betAmount)}
                  </Button>
                ) : gameState === 'flying' ? (
                  <Button
                    onClick={() => cashOut()}
                    className="w-full bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-3 animate-pulse"
                  >
                    Cash Out {formatCurrency(betAmount * multiplier)}
                  </Button>
                ) : (
                  <Button
                    disabled
                    className="w-full bg-gray-600 text-white font-bold py-3"
                  >
                    {gameState === 'crashed' ? 'Game Crashed' : 'Cashed Out'}
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Stats */}
            <Card className="bg-[#1a2c38] border-[#2f4553]">
              <CardHeader>
                <CardTitle className="text-white text-lg">Game Stats</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Balance:</span>
                    <span className="text-white font-bold">{formatCurrency(balance)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Current Bet:</span>
                    <span className="text-white font-bold">{formatCurrency(betAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Potential Win:</span>
                    <span className="text-[#00d4aa] font-bold">
                      {formatCurrency(betAmount * multiplier)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Auto Cash Out:</span>
                    <span className="text-yellow-400 font-bold">{autoCashOut.toFixed(2)}x</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Next Crash Point:</span>
                    <span className="text-red-400 font-bold">
                      {gameState === 'flying' ? '???' : crashPointRef.current.toFixed(2)}x
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RocketGame;
