
import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface RichesWheelGameProps {
  balance: number;
  setBalance: (balance: number) => void;
}

const RichesWheelGame = ({ balance, setBalance }: RichesWheelGameProps) => {
  const [betAmount, setBetAmount] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [selectedNumber, setSelectedNumber] = useState<number | null>(null);
  const [result, setResult] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [gameResult, setGameResult] = useState<'win' | 'lose'>('lose');

  const watermark = (
    <div className="fixed bottom-4 right-4 z-50 bg-black/80 backdrop-blur-sm rounded-lg px-3 py-2 text-white text-sm border border-slate-700">
      <div className="font-bold">Riches Wheel - RIDHAM</div>
    </div>
  );

  const numbers = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
  const multipliers: { [key: number]: number } = {
    0: 36, 1: 36, 2: 36, 3: 36, 4: 36, 5: 36, 6: 36, 7: 36, 8: 36, 9: 36,
    10: 36, 11: 36, 12: 36, 13: 36, 14: 36, 15: 36, 16: 36, 17: 36, 18: 36, 19: 36,
    20: 36, 21: 36, 22: 36, 23: 36, 24: 36, 25: 36, 26: 36, 27: 36, 28: 36, 29: 36,
    30: 36, 31: 36, 32: 36, 33: 36, 34: 36, 35: 36, 36: 36
  };

  const playSound = (type: 'win' | 'lose' | 'click' | 'spin') => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      switch (type) {
        case 'spin':
          oscillator.frequency.setValueAtTime(400, audioContext.currentTime);
          oscillator.frequency.exponentialRampToValueAtTime(800, audioContext.currentTime + 2);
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

  const spin = () => {
    if (betAmount <= 0 || betAmount > balance || selectedNumber === null) {
      playSound('lose');
      return;
    }

    playSound('click');
    setBalance(parseFloat((balance - betAmount).toFixed(2)));
    setIsSpinning(true);
    setShowResult(false);
    playSound('spin');

    setTimeout(() => {
      const winningNumber = numbers[Math.floor(Math.random() * numbers.length)];
      setResult(winningNumber);
      setIsSpinning(false);

      if (winningNumber === selectedNumber) {
        const winnings = parseFloat((betAmount * multipliers[selectedNumber]).toFixed(2));
        setBalance(parseFloat((balance + winnings).toFixed(2)));
        setGameResult('win');
        playSound('win');
      } else {
        setGameResult('lose');
        playSound('lose');
      }
      setShowResult(true);
    }, 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {watermark}
      
      {/* Result Popup */}
      {showResult && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="bg-slate-800 border-slate-700 p-6 text-center max-w-sm">
            <div className={`text-6xl mb-4 ${gameResult === 'win' ? 'animate-bounce' : 'animate-pulse'}`}>
              {gameResult === 'win' ? '🎡🎉' : '🎡💔'}
            </div>
            <h3 className={`text-2xl font-bold mb-2 ${gameResult === 'win' ? 'text-green-400' : 'text-red-400'}`}>
              {gameResult === 'win' ? 'Lucky Winner!' : 'Better Luck Next Time!'}
            </h3>
            <p className="text-white mb-4">
              Wheel stopped on: {result}
              {gameResult === 'win' && (
                <><br />You won ₿{(betAmount * multipliers[selectedNumber!]).toFixed(2)}!</>
              )}
            </p>
            <Button onClick={() => setShowResult(false)} className="w-full">
              Continue
            </Button>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card className="bg-slate-800/50 border-slate-700 p-6">
            <div className="text-center">
              <div className={`text-8xl mb-4 ${isSpinning ? 'animate-spin' : ''}`}>
                🎡
              </div>
              <div className="text-2xl font-bold text-white mb-2">
                {isSpinning ? 'Spinning...' : result !== null ? `Result: ${result}` : 'Ready to Spin'}
              </div>
              <div className="text-slate-400">
                {selectedNumber !== null ? `Selected: ${selectedNumber}` : 'Select a number to bet on'}
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="bg-slate-800/50 border-slate-700 p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Place Your Bet</h3>
            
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
                  disabled={isSpinning}
                />
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-2">Select Number (0-36)</label>
                <Input
                  type="number"
                  min="0"
                  max="36"
                  value={selectedNumber || ''}
                  onChange={(e) => setSelectedNumber(parseInt(e.target.value) || null)}
                  className="bg-slate-700 border-slate-600"
                  placeholder="Pick a number"
                  disabled={isSpinning}
                />
              </div>

              <Button 
                className="w-full bg-purple-600 hover:bg-purple-700"
                onClick={spin}
                disabled={isSpinning || betAmount <= 0 || betAmount > balance || selectedNumber === null}
              >
                {isSpinning ? 'Spinning...' : `Spin Wheel (₿ ${betAmount.toFixed(2)})`}
              </Button>

              <div className="text-xs text-slate-400 text-center">
                Payout: 36:1 for exact number match
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default RichesWheelGame;
