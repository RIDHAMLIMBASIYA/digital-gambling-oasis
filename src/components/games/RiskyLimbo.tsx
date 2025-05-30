
import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface RiskyLimboProps {
  balance: number;
  setBalance: (balance: number) => void;
}

const RiskyLimbo = ({ balance, setBalance }: RiskyLimboProps) => {
  const [betAmount, setBetAmount] = useState(0);
  const [targetMultiplier, setTargetMultiplier] = useState(2.0);
  const [gameStarted, setGameStarted] = useState(false);
  const [result, setResult] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [gameResult, setGameResult] = useState<'win' | 'lose'>('lose');

  const watermark = (
    <div className="fixed bottom-4 right-4 z-50 bg-black/80 backdrop-blur-sm rounded-lg px-3 py-2 text-white text-sm border border-slate-700">
      <div className="font-bold">Risky Limbo - RIDHAM</div>
    </div>
  );

  const playSound = (type: 'win' | 'lose' | 'click' | 'roll') => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      switch (type) {
        case 'roll':
          oscillator.frequency.setValueAtTime(400, audioContext.currentTime);
          oscillator.frequency.setValueAtTime(800, audioContext.currentTime + 0.5);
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

  const getWinChance = () => {
    return ((100 - 1) / targetMultiplier).toFixed(2);
  };

  const playLimbo = () => {
    if (betAmount <= 0 || betAmount > balance) {
      playSound('lose');
      return;
    }

    playSound('roll');
    setGameStarted(true);
    setBalance(parseFloat((balance - betAmount).toFixed(2)));
    
    setTimeout(() => {
      // Generate random result between 1.01 and 1000000
      const randomResult = parseFloat((1.01 + Math.random() * 999999).toFixed(2));
      setResult(randomResult);
      setGameStarted(false);
      
      if (randomResult >= targetMultiplier) {
        const winnings = parseFloat((betAmount * targetMultiplier).toFixed(2));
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
    setGameStarted(false);
  };

  const adjustMultiplier = (change: number) => {
    const newMultiplier = Math.max(1.01, Math.min(1000000, targetMultiplier + change));
    setTargetMultiplier(parseFloat(newMultiplier.toFixed(2)));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {watermark}
      
      {/* Result Popup */}
      {showResult && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="bg-slate-800 border-slate-700 p-6 text-center max-w-sm">
            <div className={`text-6xl mb-4 ${gameResult === 'win' ? 'animate-bounce' : 'animate-pulse'}`}>
              {gameResult === 'win' ? '📈🎉' : '📉💔'}
            </div>
            <h3 className={`text-2xl font-bold mb-2 ${gameResult === 'win' ? 'text-green-400' : 'text-red-400'}`}>
              {gameResult === 'win' ? 'You Won!' : 'You Lost!'}
            </h3>
            <p className="text-white mb-4">
              Result: <strong>{result?.toFixed(2)}x</strong>
              <br />
              Target: <strong>{targetMultiplier.toFixed(2)}x</strong>
              {gameResult === 'win' 
                ? <><br />Won ₿{(betAmount * targetMultiplier).toFixed(2)}!</>
                : <><br />Better luck next time!</>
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
              <h2 className="text-2xl font-bold text-white mb-8">Limbo</h2>
              
              {/* Result Display */}
              <div className="mb-8">
                <div className={`w-48 h-48 mx-auto rounded-full flex items-center justify-center text-4xl font-bold border-4 transition-all duration-2000 ${
                  gameStarted 
                    ? 'animate-pulse bg-gradient-to-r from-blue-600 to-purple-600 border-blue-500 text-white' 
                    : result
                      ? result >= targetMultiplier
                        ? 'bg-green-600 border-green-500 text-white'
                        : 'bg-red-600 border-red-500 text-white'
                      : 'bg-slate-700 border-slate-600 text-slate-400'
                }`}>
                  {gameStarted ? '?' : result ? `${result.toFixed(2)}x` : `${targetMultiplier.toFixed(2)}x`}
                </div>
              </div>

              {/* Target Info */}
              <div className="mb-6 text-center">
                <div className="text-slate-400 text-sm">Target Multiplier</div>
                <div className="text-3xl font-bold text-white mb-2">{targetMultiplier.toFixed(2)}x</div>
                <div className="text-slate-400 text-sm">Win Chance: {getWinChance()}%</div>
              </div>

              {result && !gameStarted && (
                <div className="text-center mb-6">
                  <div className={`text-xl font-bold mb-2 ${result >= targetMultiplier ? 'text-green-400' : 'text-red-400'}`}>
                    Result: {result.toFixed(2)}x
                  </div>
                  <div className="text-slate-400">
                    {result >= targetMultiplier ? 'WIN!' : 'LOSE!'}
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
                  disabled={gameStarted}
                />
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-2">Target Multiplier</label>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => adjustMultiplier(-0.1)}
                    disabled={gameStarted}
                    className="border-slate-600"
                  >
                    -0.1
                  </Button>
                  <Input
                    type="number"
                    step="0.01"
                    min="1.01"
                    max="1000000"
                    value={targetMultiplier}
                    onChange={(e) => setTargetMultiplier(parseFloat(e.target.value) || 1.01)}
                    className="bg-slate-700 border-slate-600 text-center"
                    disabled={gameStarted}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => adjustMultiplier(0.1)}
                    disabled={gameStarted}
                    className="border-slate-600"
                  >
                    +0.1
                  </Button>
                </div>
              </div>

              <div className="text-center">
                <div className="text-sm text-slate-400">Potential Win</div>
                <div className="text-lg font-bold text-green-400">₿ {(betAmount * targetMultiplier).toFixed(2)}</div>
              </div>

              {!gameStarted && !result ? (
                <Button 
                  className="w-full bg-green-600 hover:bg-green-700"
                  onClick={playLimbo}
                  disabled={betAmount <= 0 || betAmount > balance}
                >
                  Play Limbo (₿ {betAmount.toFixed(2)})
                </Button>
              ) : result ? (
                <Button 
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  onClick={resetGame}
                >
                  Play Again
                </Button>
              ) : (
                <Button 
                  className="w-full bg-yellow-600"
                  disabled
                >
                  Rolling...
                </Button>
              )}

              {/* Quick Multiplier Buttons */}
              <div className="grid grid-cols-3 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setTargetMultiplier(2.0)}
                  disabled={gameStarted}
                  className="border-slate-600"
                >
                  2x
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setTargetMultiplier(10.0)}
                  disabled={gameStarted}
                  className="border-slate-600"
                >
                  10x
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setTargetMultiplier(100.0)}
                  disabled={gameStarted}
                  className="border-slate-600"
                >
                  100x
                </Button>
              </div>
            </div>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700 p-6">
            <h4 className="text-sm font-semibold text-slate-400 mb-4">How to Play</h4>
            <div className="text-xs text-slate-400 space-y-2">
              <div>• Set your target multiplier</div>
              <div>• Higher target = lower win chance</div>
              <div>• If result ≥ target, you win!</div>
              <div>• Payout = bet × target multiplier</div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default RiskyLimbo;
