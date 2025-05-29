
import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface RoyalKenoProps {
  balance: number;
  setBalance: (balance: number) => void;
}

const RoyalKeno = ({ balance, setBalance }: RoyalKenoProps) => {
  const [betAmount, setBetAmount] = useState(0);
  const [selectedNumbers, setSelectedNumbers] = useState<number[]>([]);
  const [gameStarted, setGameStarted] = useState(false);
  const [drawnNumbers, setDrawnNumbers] = useState<number[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [gameResult, setGameResult] = useState<'win' | 'lose'>('lose');
  const [winAmount, setWinAmount] = useState(0);

  const watermark = (
    <div className="fixed bottom-4 right-4 z-50 bg-black/80 backdrop-blur-sm rounded-lg px-3 py-2 text-white text-sm border border-slate-700">
      <div className="font-bold">Royal Keno - RIDHAM</div>
    </div>
  );

  const playSound = (type: 'win' | 'lose' | 'click' | 'select' | 'draw') => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      switch (type) {
        case 'select':
          oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
          break;
        case 'draw':
          oscillator.frequency.setValueAtTime(600, audioContext.currentTime);
          oscillator.frequency.setValueAtTime(800, audioContext.currentTime + 0.1);
          break;
        case 'win':
          oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
          oscillator.frequency.setValueAtTime(1000, audioContext.currentTime + 0.2);
          break;
        case 'lose':
          oscillator.frequency.setValueAtTime(300, audioContext.currentTime);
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

  const selectNumber = (number: number) => {
    if (gameStarted) return;
    
    playSound('select');
    if (selectedNumbers.includes(number)) {
      setSelectedNumbers(selectedNumbers.filter(n => n !== number));
    } else if (selectedNumbers.length < 10) {
      setSelectedNumbers([...selectedNumbers, number]);
    }
  };

  const startGame = () => {
    if (betAmount <= 0 || betAmount > balance || selectedNumbers.length === 0) {
      playSound('lose');
      return;
    }

    playSound('click');
    setBalance(parseFloat((balance - betAmount).toFixed(2)));
    setGameStarted(true);
    
    // Draw 20 random numbers
    const drawn: number[] = [];
    while (drawn.length < 20) {
      const num = Math.floor(Math.random() * 80) + 1;
      if (!drawn.includes(num)) {
        drawn.push(num);
      }
    }
    
    setDrawnNumbers(drawn);
    
    // Calculate matches
    const matches = selectedNumbers.filter(num => drawn.includes(num)).length;
    const multipliers = [0, 0, 0, 3.6, 1, 1.2, 1.4, 1.8, 3, 10, 25];
    const multiplier = multipliers[matches] || 0;
    const winnings = parseFloat((betAmount * multiplier).toFixed(2));
    
    setTimeout(() => {
      if (winnings > 0) {
        setBalance(parseFloat((balance + winnings).toFixed(2)));
        setGameResult('win');
        setWinAmount(winnings);
        playSound('win');
      } else {
        setGameResult('lose');
        playSound('lose');
      }
      setShowResult(true);
    }, 2000);
  };

  const resetGame = () => {
    playSound('click');
    setGameStarted(false);
    setSelectedNumbers([]);
    setDrawnNumbers([]);
    setShowResult(false);
    setWinAmount(0);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {watermark}
      
      {/* Result Popup */}
      {showResult && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="bg-slate-800 border-slate-700 p-6 text-center max-w-sm">
            <div className={`text-6xl mb-4 ${gameResult === 'win' ? 'animate-bounce' : 'animate-pulse'}`}>
              {gameResult === 'win' ? '🎯🎉' : '😞💔'}
            </div>
            <h3 className={`text-2xl font-bold mb-2 ${gameResult === 'win' ? 'text-green-400' : 'text-red-400'}`}>
              {gameResult === 'win' ? 'Numbers Hit!' : 'Better Luck Next Time'}
            </h3>
            <p className="text-white mb-4">
              {gameResult === 'win' 
                ? `You won ₿${winAmount.toFixed(2)}!`
                : `No winning numbers this time.`
              }
            </p>
            <Button onClick={() => setShowResult(false)} className="w-full">
              Continue
            </Button>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Game Board */}
        <div className="lg:col-span-3">
          <Card className="bg-slate-800/50 border-slate-700 p-6">
            <h3 className="text-xl font-bold text-white mb-4">Select Numbers (Max 10)</h3>
            <div className="grid grid-cols-10 gap-2 mb-6">
              {Array.from({length: 80}, (_, i) => i + 1).map(number => (
                <button
                  key={number}
                  onClick={() => selectNumber(number)}
                  disabled={gameStarted}
                  className={`
                    w-10 h-10 rounded text-sm font-bold transition-all
                    ${selectedNumbers.includes(number) 
                      ? 'bg-blue-600 text-white' 
                      : drawnNumbers.includes(number) && gameStarted
                        ? selectedNumbers.includes(number)
                          ? 'bg-green-600 text-white animate-pulse'
                          : 'bg-yellow-600 text-white'
                        : 'bg-slate-700 text-white hover:bg-slate-600'
                    }
                    ${gameStarted ? 'cursor-not-allowed' : 'cursor-pointer'}
                  `}
                >
                  {number}
                </button>
              ))}
            </div>
          </Card>
        </div>

        {/* Game Controls */}
        <div className="space-y-4">
          <Card className="bg-slate-800/50 border-slate-700 p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Game Settings</h3>
            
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
                  disabled={gameStarted}
                />
              </div>

              <div className="text-center">
                <div className="text-sm text-slate-400">Selected Numbers</div>
                <div className="text-lg font-bold text-white">{selectedNumbers.length}/10</div>
              </div>

              {!gameStarted ? (
                <Button 
                  className="w-full bg-green-600 hover:bg-green-700"
                  onClick={startGame}
                  disabled={betAmount <= 0 || betAmount > balance || selectedNumbers.length === 0}
                >
                  Start Game (₿ {betAmount.toFixed(2)})
                </Button>
              ) : (
                <Button 
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  onClick={resetGame}
                  disabled={!showResult}
                >
                  New Game
                </Button>
              )}
            </div>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700 p-6">
            <h4 className="text-sm font-semibold text-slate-400 mb-4">Payout Table</h4>
            <div className="text-xs text-slate-400 space-y-1">
              <div className="flex justify-between">
                <span>3 hits:</span><span>3.6x</span>
              </div>
              <div className="flex justify-between">
                <span>4 hits:</span><span>1x</span>
              </div>
              <div className="flex justify-between">
                <span>5 hits:</span><span>1.2x</span>
              </div>
              <div className="flex justify-between">
                <span>6 hits:</span><span>1.4x</span>
              </div>
              <div className="flex justify-between">
                <span>7 hits:</span><span>1.8x</span>
              </div>
              <div className="flex justify-between">
                <span>8 hits:</span><span>3x</span>
              </div>
              <div className="flex justify-between">
                <span>9 hits:</span><span>10x</span>
              </div>
              <div className="flex justify-between">
                <span>10 hits:</span><span>25x</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default RoyalKeno;
