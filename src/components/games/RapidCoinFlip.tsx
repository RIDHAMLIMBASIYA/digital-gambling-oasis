
import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface RapidCoinFlipProps {
  balance: number;
  setBalance: (balance: number) => void;
}

const RapidCoinFlip = ({ balance, setBalance }: RapidCoinFlipProps) => {
  const [betAmount, setBetAmount] = useState(0);
  const [selectedSide, setSelectedSide] = useState<'heads' | 'tails'>('heads');
  const [isFlipping, setIsFlipping] = useState(false);
  const [result, setResult] = useState<'heads' | 'tails' | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [gameResult, setGameResult] = useState<'win' | 'lose'>('lose');

  const watermark = (
    <div className="fixed bottom-4 right-4 z-50 bg-black/80 backdrop-blur-sm rounded-lg px-3 py-2 text-white text-sm border border-slate-700">
      <div className="font-bold">Rapid Coin Flip - RIDHAM</div>
    </div>
  );

  const playSound = (type: 'win' | 'lose' | 'click' | 'flip') => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      switch (type) {
        case 'flip':
          oscillator.frequency.setValueAtTime(400, audioContext.currentTime);
          oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.3);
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

  const flipCoin = () => {
    if (betAmount <= 0 || betAmount > balance) {
      playSound('lose');
      return;
    }

    playSound('flip');
    setIsFlipping(true);
    setBalance(parseFloat((balance - betAmount).toFixed(2)));
    
    setTimeout(() => {
      const coinResult = Math.random() < 0.5 ? 'heads' : 'tails';
      setResult(coinResult);
      setIsFlipping(false);
      
      if (coinResult === selectedSide) {
        const winnings = parseFloat((betAmount * 1.98).toFixed(2));
        const newBalance = parseFloat((balance - betAmount + winnings).toFixed(2));
        setBalance(newBalance);
        setGameResult('win');
        playSound('win');
      } else {
        setGameResult('lose');
        playSound('lose');
      }
      
      setTimeout(() => {
        setShowResult(true);
      }, 500);
    }, 2000);
  };

  const resetGame = () => {
    playSound('click');
    setResult(null);
    setShowResult(false);
    setIsFlipping(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {watermark}
      
      {/* Result Popup */}
      {showResult && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="bg-slate-800 border-slate-700 p-6 text-center max-w-sm">
            <div className={`text-6xl mb-4 ${gameResult === 'win' ? 'animate-bounce' : 'animate-pulse'}`}>
              {gameResult === 'win' ? '🪙🎉' : '😞💔'}
            </div>
            <h3 className={`text-2xl font-bold mb-2 ${gameResult === 'win' ? 'text-green-400' : 'text-red-400'}`}>
              {gameResult === 'win' ? 'Correct Guess!' : 'Wrong Side!'}
            </h3>
            <p className="text-white mb-4">
              The coin landed on <strong>{result}</strong>
              {gameResult === 'win' 
                ? ` and you won ₿${(betAmount * 1.98).toFixed(2)}!`
                : ` but you chose ${selectedSide}.`
              }
            </p>
            <Button onClick={() => setShowResult(false)} className="w-full">
              Continue
            </Button>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Game Area */}
        <div className="lg:col-span-2">
          <Card className="bg-slate-800/50 border-slate-700 p-8">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-white mb-8">Coin Flip</h2>
              
              {/* Coin */}
              <div className="mb-8">
                <div className={`w-32 h-32 mx-auto rounded-full flex items-center justify-center text-6xl font-bold border-4 transition-all duration-2000 ${
                  isFlipping 
                    ? 'animate-spin bg-gradient-to-r from-yellow-400 to-yellow-600 border-yellow-500' 
                    : result === 'heads'
                      ? 'bg-yellow-500 border-yellow-600 text-white'
                      : result === 'tails'
                        ? 'bg-slate-600 border-slate-700 text-white'
                        : 'bg-gradient-to-r from-yellow-400 to-slate-600 border-slate-500 text-white'
                }`}>
                  {isFlipping ? '🪙' : result === 'heads' ? 'H' : result === 'tails' ? 'T' : '?'}
                </div>
              </div>

              {/* Side Selection */}
              <div className="flex gap-4 justify-center mb-8">
                <Button
                  variant={selectedSide === 'heads' ? 'default' : 'outline'}
                  className={`px-8 py-4 text-lg ${selectedSide === 'heads' ? 'bg-yellow-600 hover:bg-yellow-700' : 'border-slate-600'}`}
                  onClick={() => {
                    playSound('click');
                    setSelectedSide('heads');
                  }}
                  disabled={isFlipping}
                >
                  Heads
                </Button>
                <Button
                  variant={selectedSide === 'tails' ? 'default' : 'outline'}
                  className={`px-8 py-4 text-lg ${selectedSide === 'tails' ? 'bg-slate-600 hover:bg-slate-700' : 'border-slate-600'}`}
                  onClick={() => {
                    playSound('click');
                    setSelectedSide('tails');
                  }}
                  disabled={isFlipping}
                >
                  Tails
                </Button>
              </div>

              {result && !isFlipping && (
                <div className="text-center">
                  <div className={`text-xl font-bold mb-2 ${result === selectedSide ? 'text-green-400' : 'text-red-400'}`}>
                    Result: {result.toUpperCase()}
                  </div>
                  <div className="text-slate-400">
                    You chose: {selectedSide.toUpperCase()}
                  </div>
                </div>
              )}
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
                  disabled={isFlipping}
                />
              </div>

              <div className="text-center">
                <div className="text-sm text-slate-400">Your Choice</div>
                <div className="text-lg font-bold text-white">{selectedSide.toUpperCase()}</div>
              </div>

              <div className="text-center">
                <div className="text-sm text-slate-400">Payout</div>
                <div className="text-lg font-bold text-green-400">1.98x</div>
              </div>

              {!isFlipping && !result ? (
                <Button 
                  className="w-full bg-green-600 hover:bg-green-700"
                  onClick={flipCoin}
                  disabled={betAmount <= 0 || betAmount > balance}
                >
                  Flip Coin (₿ {betAmount.toFixed(2)})
                </Button>
              ) : result ? (
                <Button 
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  onClick={resetGame}
                >
                  Flip Again
                </Button>
              ) : (
                <Button 
                  className="w-full bg-yellow-600"
                  disabled
                >
                  Flipping...
                </Button>
              )}
            </div>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700 p-6">
            <h4 className="text-sm font-semibold text-slate-400 mb-4">How to Play</h4>
            <div className="text-xs text-slate-400 space-y-2">
              <div>• Choose Heads or Tails</div>
              <div>• Place your bet</div>
              <div>• Flip the coin</div>
              <div>• Win 1.98x if correct!</div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default RapidCoinFlip;
