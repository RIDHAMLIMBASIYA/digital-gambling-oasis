
import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plane, TrendingUp } from 'lucide-react';

interface RoyalAviatorGameProps {
  balance: number;
  setBalance: (balance: number) => void;
}

const RoyalAviatorGame = ({ balance, setBalance }: RoyalAviatorGameProps) => {
  const [gameState, setGameState] = useState<'waiting' | 'flying' | 'crashed' | 'cashed-out'>('waiting');
  const [betAmount, setBetAmount] = useState(10);
  const [multiplier, setMultiplier] = useState(1.0);
  const [crashPoint, setCrashPoint] = useState(0);
  const [hasBet, setHasBet] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [gameResult, setGameResult] = useState<'win' | 'lose'>('lose');
  const [autoCashOut, setAutoCashOut] = useState(2.0);
  const [gameHistory, setGameHistory] = useState<number[]>([]);
  const [currency, setCurrency] = useState('BTC');
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const crashPointRef = useRef<number>(0);

  const currencies = {
    BTC: { symbol: '₿', rate: 1, name: 'Bitcoin' },
    USD: { symbol: '$', rate: 50000, name: 'US Dollar' },
    EUR: { symbol: '€', rate: 45000, name: 'Euro' },
    GBP: { symbol: '£', rate: 40000, name: 'British Pound' },
    INR: { symbol: '₹', rate: 4200000, name: 'Indian Rupee' },
    JPY: { symbol: '¥', rate: 7500000, name: 'Japanese Yen' },
    CAD: { symbol: 'C$', rate: 68000, name: 'Canadian Dollar' },
    AUD: { symbol: 'A$', rate: 75000, name: 'Australian Dollar' }
  };

  const formatCurrency = (amount: number) => {
    const curr = currencies[currency as keyof typeof currencies];
    const convertedAmount = amount * curr.rate;
    return `${curr.symbol} ${convertedAmount.toLocaleString('en-US', { 
      minimumFractionDigits: currency === 'BTC' ? 2 : 0,
      maximumFractionDigits: currency === 'BTC' ? 2 : 0
    })}`;
  };

  const watermark = (
    <div className="fixed bottom-4 right-4 z-50 bg-black/80 backdrop-blur-sm rounded-lg px-3 py-2 text-white text-sm border border-slate-700">
      <div className="font-bold">Royal Aviator - RIDHAM</div>
    </div>
  );

  const playSound = (type: 'win' | 'lose' | 'click' | 'fly' | 'crash' | 'cashout') => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      switch (type) {
        case 'fly':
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

  const generateCrashPoint = () => {
    const randomValue = Math.random();
    return parseFloat((1.01 + Math.pow(randomValue, 3) * 15).toFixed(2));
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
    crashPointRef.current = newCrashPoint;
    setGameState('flying');
    setMultiplier(1.0);
    setShowResult(false);
    playSound('fly');
    
    console.log('Game started - Crash point:', newCrashPoint);
    
    intervalRef.current = setInterval(() => {
      setMultiplier(prev => {
        const increment = 0.01;
        const newMultiplier = parseFloat((prev + increment).toFixed(2));
        
        console.log('Current multiplier:', newMultiplier, 'Crash point:', crashPointRef.current);
        
        // Check for crash FIRST
        if (newMultiplier >= crashPointRef.current) {
          console.log('CRASH! Multiplier reached crash point');
          crash();
          return crashPointRef.current;
        }
        
        // Auto cash out (only if we haven't crashed)
        if (newMultiplier >= autoCashOut && autoCashOut > 1 && hasBet) {
          console.log('Auto cash out triggered at:', newMultiplier);
          cashOut(newMultiplier);
          return newMultiplier;
        }
        
        return newMultiplier;
      });
    }, 100);
  };

  const cashOut = (currentMultiplier?: number) => {
    if (gameState !== 'flying' || !hasBet) return;
    
    const finalMultiplier = currentMultiplier || multiplier;
    const winnings = parseFloat((betAmount * finalMultiplier).toFixed(2));
    
    console.log('Cashing out at:', finalMultiplier, 'Win amount:', winnings);
    
    setBalance(parseFloat((balance + winnings).toFixed(2)));
    setGameState('cashed-out');
    setGameResult('win');
    setShowResult(true);
    playSound('cashout');
    setTimeout(() => playSound('win'), 200);
    
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    
    // Add to history
    setGameHistory(prev => [finalMultiplier, ...prev.slice(0, 9)]);
  };

  const crash = () => {
    console.log('Game crashed at:', crashPointRef.current);
    setGameState('crashed');
    setGameResult('lose');
    setShowResult(true);
    playSound('crash');
    setTimeout(() => playSound('lose'), 300);
    
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    
    // Add to history
    setGameHistory(prev => [crashPointRef.current, ...prev.slice(0, 9)]);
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

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#0f1419] text-white p-4">
      {watermark}
      
      {/* Result Popup */}
      {showResult && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="bg-[#1a2c38] border-[#2f4553] p-6 text-center max-w-sm">
            <div className={`text-6xl mb-4 ${gameResult === 'win' ? 'animate-bounce' : 'animate-pulse'}`}>
              {gameResult === 'win' ? '✈️🎉' : '💥✈️'}
            </div>
            <h3 className={`text-2xl font-bold mb-2 ${gameResult === 'win' ? 'text-[#00d4aa]' : 'text-red-400'}`}>
              {gameResult === 'win' ? 'Flight Success!' : 'Plane Crashed!'}
            </h3>
            <p className="text-white mb-4">
              {gameResult === 'win' 
                ? `Cashed out at ${multiplier.toFixed(2)}x for ${formatCurrency(betAmount * multiplier)}!`
                : `Plane crashed at ${multiplier.toFixed(2)}x!`
              }
            </p>
            <Button onClick={() => setShowResult(false)} className="w-full">
              Continue
            </Button>
          </Card>
        </div>
      )}

      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card className="bg-[#1a2c38] border-[#2f4553] h-96">
              <CardContent className="p-6 h-full flex flex-col items-center justify-center relative">
                <div className="absolute inset-0 bg-gradient-to-t from-[#0f1419] to-sky-900/20"></div>
                
                <div className="text-center z-10">
                  <div className={`text-8xl font-bold transition-all duration-100 ${
                    gameState === 'flying' ? 'text-[#00d4aa] animate-pulse' :
                    gameState === 'crashed' ? 'text-red-500' :
                    gameState === 'cashed-out' ? 'text-yellow-500' :
                    'text-white'
                  }`}>
                    {multiplier.toFixed(2)}x
                  </div>
                  
                  <div className="mt-4">
                    <Plane 
                      className={`w-16 h-16 mx-auto transition-all duration-100 ${
                        gameState === 'flying' ? 'text-[#00d4aa] animate-bounce' :
                        gameState === 'crashed' ? 'text-red-500' :
                        'text-gray-400'
                      }`} 
                    />
                  </div>
                  
                  {gameState === 'crashed' && (
                    <div className="mt-4 text-red-500 font-bold text-xl animate-pulse">
                      💥 CRASHED AT {crashPoint.toFixed(2)}x
                    </div>
                  )}
                  
                  {gameState === 'cashed-out' && (
                    <div className="mt-4 text-yellow-500 font-bold text-xl">
                      ✅ CASHED OUT AT {multiplier.toFixed(2)}x
                    </div>
                  )}
                  
                  {gameState === 'waiting' && (
                    <div className="mt-4 text-slate-400 text-xl">Ready for takeoff...</div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* History */}
            <Card className="bg-[#1a2c38] border-[#2f4553] mt-4">
              <CardHeader>
                <CardTitle className="text-white text-lg flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Recent Flights
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex space-x-2 overflow-x-auto">
                  {gameHistory.length === 0 ? (
                    <div className="text-gray-400 text-sm">No flights yet</div>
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

          <div className="space-y-4">
            <Card className="bg-[#1a2c38] border-[#2f4553]">
              <CardHeader>
                <CardTitle className="text-white text-lg">Flight Controls</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Currency</label>
                  <Select value={currency} onValueChange={setCurrency}>
                    <SelectTrigger className="bg-[#0f1419] border-[#2f4553] text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#1a2c38] border-[#2f4553]">
                      {Object.entries(currencies).map(([code, curr]) => (
                        <SelectItem key={code} value={code} className="text-white hover:bg-[#2f4553]">
                          {curr.symbol} {curr.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-2">Bet Amount</label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      step="0.01"
                      value={betAmount}
                      onChange={(e) => setBetAmount(parseFloat(e.target.value) || 0)}
                      className="bg-[#0f1419] border-[#2f4553] text-white"
                      placeholder="0.00"
                      disabled={gameState !== 'waiting'}
                    />
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => setBetAmount(Math.max(0, betAmount / 2))}
                      disabled={gameState !== 'waiting'}
                      className="border-[#2f4553] text-white"
                    >
                      ½
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => setBetAmount(betAmount * 2)}
                      disabled={gameState !== 'waiting'}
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
                    disabled={gameState !== 'waiting'}
                    placeholder="2.00"
                  />
                </div>

                {gameState === 'waiting' && (
                  <Button 
                    className="w-full bg-[#00d4aa] hover:bg-[#00b894] text-black font-bold py-3"
                    onClick={startGame}
                    disabled={betAmount <= 0 || betAmount > balance}
                  >
                    Take Flight {formatCurrency(betAmount)}
                  </Button>
                )}

                {gameState === 'flying' && hasBet && (
                  <Button 
                    className="w-full bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-3 animate-pulse"
                    onClick={() => cashOut()}
                  >
                    Cash Out {formatCurrency(betAmount * multiplier)}
                  </Button>
                )}

                {(gameState === 'crashed' || gameState === 'cashed-out') && (
                  <Button 
                    className="w-full bg-[#00d4aa] hover:bg-[#00b894] text-black font-bold py-3"
                    onClick={resetGame}
                  >
                    New Flight
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Stats */}
            <Card className="bg-[#1a2c38] border-[#2f4553]">
              <CardHeader>
                <CardTitle className="text-white text-lg">Flight Stats</CardTitle>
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
                      {gameState === 'flying' ? '???' : crashPoint.toFixed(2)}x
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

export default RoyalAviatorGame;
