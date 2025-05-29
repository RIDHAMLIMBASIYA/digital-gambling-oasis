
import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';

interface RapidDiceGameProps {
  balance: number;
  setBalance: (balance: number) => void;
}

const RapidDiceGame = ({ balance, setBalance }: RapidDiceGameProps) => {
  const [gameState, setGameState] = useState<'waiting' | 'rolling' | 'finished'>('waiting');
  const [betAmount, setBetAmount] = useState(0);
  const [prediction, setPrediction] = useState(50);
  const [betType, setBetType] = useState<'over' | 'under'>('over');
  const [rollResult, setRollResult] = useState<number | null>(null);
  const [multiplier, setMultiplier] = useState(2.0);
  const [isRolling, setIsRolling] = useState(false);

  // Professional Watermark
  const watermark = (
    <div className="fixed bottom-4 right-4 z-50 bg-black/80 backdrop-blur-sm rounded-lg px-3 py-2 text-white text-sm border border-slate-700">
      <div className="font-bold">Rapid Dice - RIDHAM</div>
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
        case 'win':
          oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
          oscillator.frequency.setValueAtTime(1200, audioContext.currentTime + 0.1);
          break;
        case 'lose':
          oscillator.frequency.setValueAtTime(300, audioContext.currentTime);
          oscillator.frequency.setValueAtTime(150, audioContext.currentTime + 0.3);
          break;
        case 'click':
          oscillator.frequency.setValueAtTime(600, audioContext.currentTime);
          break;
        case 'roll':
          oscillator.frequency.setValueAtTime(400, audioContext.currentTime);
          oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.5);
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

  const calculateMultiplier = (pred: number, type: 'over' | 'under') => {
    const chance = type === 'over' ? (100 - pred) / 100 : pred / 100;
    return Math.max(1.01, (0.99 / chance));
  };

  const updateMultiplier = (newPrediction: number, newType: 'over' | 'under') => {
    const newMultiplier = calculateMultiplier(newPrediction, newType);
    setMultiplier(newMultiplier);
  };

  const handlePredictionChange = (value: number[]) => {
    const newPrediction = value[0];
    setPrediction(newPrediction);
    updateMultiplier(newPrediction, betType);
  };

  const handleBetTypeChange = (type: 'over' | 'under') => {
    setBetType(type);
    updateMultiplier(prediction, type);
    playSound('click');
  };

  const rollDice = () => {
    if (betAmount <= 0 || betAmount > balance) {
      playSound('lose');
      return;
    }
    
    playSound('click');
    setBalance(balance - betAmount);
    setGameState('rolling');
    setIsRolling(true);
    
    // Simulate dice rolling animation
    const rollInterval = setInterval(() => {
      setRollResult(Math.floor(Math.random() * 100) + 1);
    }, 100);
    
    setTimeout(() => {
      clearInterval(rollInterval);
      const finalResult = Math.floor(Math.random() * 100) + 1;
      setRollResult(finalResult);
      setIsRolling(false);
      playSound('roll');
      
      // Check if player won
      const won = (betType === 'over' && finalResult > prediction) || 
                  (betType === 'under' && finalResult < prediction);
      
      if (won) {
        const winnings = betAmount * multiplier;
        setBalance(balance + winnings);
        playSound('win');
      } else {
        playSound('lose');
      }
      
      setGameState('finished');
    }, 2000);
  };

  const resetGame = () => {
    playSound('click');
    setGameState('waiting');
    setRollResult(null);
  };

  const getDiceEmoji = (result: number | null) => {
    if (result === null) return '🎲';
    if (result <= 16) return '⚀';
    if (result <= 33) return '⚁';
    if (result <= 50) return '⚂';
    if (result <= 66) return '⚃';
    if (result <= 83) return '⚄';
    return '⚅';
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {watermark}
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Game Board */}
        <div className="lg:col-span-2">
          <Card className="bg-slate-800/50 border-slate-700 p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-white">Rapid Dice</h2>
              <Badge variant="outline" className="bg-slate-700">
                {gameState}
              </Badge>
            </div>
            
            {/* Dice Display */}
            <div className="text-center mb-8">
              <div className={`text-8xl mb-4 ${isRolling ? 'animate-bounce' : ''}`}>
                {getDiceEmoji(rollResult)}
              </div>
              <div className="text-4xl font-bold text-white mb-2">
                {rollResult || '?'}
              </div>
              {rollResult && gameState === 'finished' && (
                <div className={`text-xl font-semibold ${
                  (betType === 'over' && rollResult > prediction) || 
                  (betType === 'under' && rollResult < prediction)
                    ? 'text-green-400' : 'text-red-400'
                }`}>
                  {(betType === 'over' && rollResult > prediction) || 
                   (betType === 'under' && rollResult < prediction) ? 'WIN!' : 'LOSE!'}
                </div>
              )}
            </div>

            {/* Prediction Slider */}
            <div className="mb-6">
              <div className="flex justify-between items-center mb-4">
                <span className="text-white font-semibold">Prediction: {prediction}</span>
                <span className="text-green-400 font-semibold">{multiplier.toFixed(2)}x</span>
              </div>
              
              <div className="relative">
                <Slider
                  value={[prediction]}
                  onValueChange={handlePredictionChange}
                  max={98}
                  min={2}
                  step={1}
                  className="w-full mb-4"
                  disabled={gameState !== 'waiting'}
                />
                <div className="flex justify-between text-sm text-slate-400">
                  <span>2</span>
                  <span>50</span>
                  <span>98</span>
                </div>
              </div>
            </div>

            {/* Bet Type Selection */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <Button
                variant={betType === 'under' ? 'default' : 'outline'}
                className={`p-4 ${betType === 'under' ? 'bg-red-600 hover:bg-red-700' : ''}`}
                onClick={() => handleBetTypeChange('under')}
                disabled={gameState !== 'waiting'}
              >
                <div className="text-center">
                  <div className="text-lg font-bold">UNDER {prediction}</div>
                  <div className="text-sm">Win chance: {prediction}%</div>
                </div>
              </Button>
              
              <Button
                variant={betType === 'over' ? 'default' : 'outline'}
                className={`p-4 ${betType === 'over' ? 'bg-green-600 hover:bg-green-700' : ''}`}
                onClick={() => handleBetTypeChange('over')}
                disabled={gameState !== 'waiting'}
              >
                <div className="text-center">
                  <div className="text-lg font-bold">OVER {prediction}</div>
                  <div className="text-sm">Win chance: {100 - prediction}%</div>
                </div>
              </Button>
            </div>

            {/* Game Result */}
            {gameState === 'finished' && rollResult && (
              <div className="text-center p-4 rounded-lg bg-slate-700/50">
                <div className="text-lg text-slate-300">
                  You bet <span className="font-bold text-white">{betType.toUpperCase()} {prediction}</span>
                </div>
                <div className="text-lg text-slate-300">
                  Result: <span className="font-bold text-white">{rollResult}</span>
                </div>
                {(betType === 'over' && rollResult > prediction) || 
                 (betType === 'under' && rollResult < prediction) ? (
                  <div className="text-green-400 font-bold">
                    You won ₿ {(betAmount * multiplier).toFixed(2)}!
                  </div>
                ) : (
                  <div className="text-red-400 font-bold">
                    You lost ₿ {betAmount.toFixed(2)}
                  </div>
                )}
              </div>
            )}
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
                  <Button variant="outline" size="sm" onClick={() => setBetAmount(Math.max(0, betAmount / 2))}>
                    ½
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setBetAmount(betAmount * 2)}>
                    2×
                  </Button>
                </div>
              </div>

              {gameState === 'waiting' && (
                <Button 
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  onClick={rollDice}
                  disabled={betAmount <= 0 || betAmount > balance}
                >
                  Roll Dice (₿ {betAmount.toFixed(2)})
                </Button>
              )}

              {gameState === 'finished' && (
                <Button 
                  className="w-full bg-purple-600 hover:bg-purple-700"
                  onClick={resetGame}
                >
                  Roll Again
                </Button>
              )}
            </div>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700 p-6">
            <h4 className="text-sm font-semibold text-slate-400 mb-2">Game Stats</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Bet Type:</span>
                <span className="text-white capitalize">{betType} {prediction}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Win Chance:</span>
                <span className="text-white">
                  {betType === 'over' ? (100 - prediction) : prediction}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Multiplier:</span>
                <span className="text-green-400">{multiplier.toFixed(2)}x</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Potential Win:</span>
                <span className="text-yellow-400">₿ {(betAmount * multiplier).toFixed(2)}</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default RapidDiceGame;
