import { useState, useEffect, useRef } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface RoyalPlinkoGameProps {
  balance: number;
  setBalance: (balance: number) => void;
}

const RoyalPlinkoGame = ({ balance, setBalance }: RoyalPlinkoGameProps) => {
  const [betAmount, setBetAmount] = useState(0);
  const [riskLevel, setRiskLevel] = useState<'low' | 'medium' | 'high'>('medium');
  const [rows, setRows] = useState(12);
  const [isDropping, setIsDropping] = useState(false);
  const [ballPosition, setBallPosition] = useState<{ x: number; y: number } | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [gameResult, setGameResult] = useState<'win' | 'lose'>('lose');
  const [winAmount, setWinAmount] = useState(0);
  const [multiplier, setMultiplier] = useState(0);
  const [lastResults, setLastResults] = useState<number[]>([]);

  const watermark = (
    <div className="fixed bottom-4 right-4 z-50 bg-black/80 backdrop-blur-sm rounded-lg px-3 py-2 text-white text-sm border border-slate-700">
      <div className="font-bold">Royal Plinko - RIDHAM</div>
    </div>
  );

  const playSound = (type: 'win' | 'lose' | 'click' | 'drop' | 'bounce' | 'land') => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      switch (type) {
        case 'drop':
          oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
          oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1);
          break;
        case 'bounce':
          oscillator.frequency.setValueAtTime(400, audioContext.currentTime);
          break;
        case 'land':
          oscillator.frequency.setValueAtTime(300, audioContext.currentTime);
          oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.2);
          break;
        case 'win':
          oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
          oscillator.frequency.setValueAtTime(1200, audioContext.currentTime + 0.2);
          break;
        case 'lose':
          oscillator.frequency.setValueAtTime(300, audioContext.currentTime);
          oscillator.frequency.setValueAtTime(150, audioContext.currentTime + 0.3);
          break;
        case 'click':
          oscillator.frequency.setValueAtTime(600, audioContext.currentTime);
          break;
      }
      
      gainNode.gain.setValueAtTime(0.05, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.3);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.3);
    } catch (error) {
      console.log('Audio not supported');
    }
  };

  // Multiplier tables for different risk levels and rows
  const getMultipliers = () => {
    const multiplierTables = {
      low: {
        12: [5.6, 2.1, 1.1, 1.0, 0.5, 0.3, 0.3, 0.5, 1.0, 1.1, 2.1, 5.6],
        16: [8.9, 3.0, 1.4, 1.1, 1.0, 0.5, 0.3, 0.2, 0.2, 0.3, 0.5, 1.0, 1.1, 1.4, 3.0, 8.9]
      },
      medium: {
        12: [13.0, 3.0, 1.3, 0.7, 0.4, 0.2, 0.2, 0.4, 0.7, 1.3, 3.0, 13.0],
        16: [25.0, 8.1, 2.0, 0.9, 0.4, 0.2, 0.1, 0.1, 0.1, 0.1, 0.2, 0.4, 0.9, 2.0, 8.1, 25.0]
      },
      high: {
        12: [29.0, 4.0, 1.5, 0.3, 0.2, 0.1, 0.1, 0.2, 0.3, 1.5, 4.0, 29.0],
        16: [56.0, 18.0, 4.0, 0.9, 0.2, 0.1, 0.0, 0.0, 0.0, 0.0, 0.1, 0.2, 0.9, 4.0, 18.0, 56.0]
      }
    };
    
    return multiplierTables[riskLevel][rows as keyof typeof multiplierTables[typeof riskLevel]] || multiplierTables[riskLevel][12];
  };

  const dropBall = async () => {
    if (betAmount <= 0 || betAmount > balance || isDropping) {
      playSound('lose');
      return;
    }

    playSound('drop');
    setBalance(parseFloat((balance - betAmount).toFixed(2)));
    setIsDropping(true);
    setBallPosition({ x: 50, y: 0 }); // Start at top center

    // Simulate ball bouncing down the board
    let currentX = 50; // Start at center (50%)
    
    for (let row = 0; row < rows; row++) {
      await new Promise(resolve => setTimeout(resolve, 150));
      
      // Randomly bounce left or right
      const bounceDirection = Math.random() < 0.5 ? -1 : 1;
      const bounceAmount = (100 / (rows + 1)) * 0.6; // Adjust bounce distance
      currentX += bounceDirection * bounceAmount;
      
      // Keep within bounds
      currentX = Math.max(5, Math.min(95, currentX));
      
      setBallPosition({ x: currentX, y: ((row + 1) / rows) * 80 });
      playSound('bounce');
    }

    // Calculate final position and multiplier
    const multipliers = getMultipliers();
    const bucketIndex = Math.floor((currentX / 100) * multipliers.length);
    const finalBucketIndex = Math.max(0, Math.min(multipliers.length - 1, bucketIndex));
    const finalMultiplier = multipliers[finalBucketIndex];
    
    playSound('land');
    
    const winnings = parseFloat((betAmount * finalMultiplier).toFixed(2));
    
    setTimeout(() => {
      setBalance(parseFloat((balance + winnings).toFixed(2)));
      setMultiplier(finalMultiplier);
      setWinAmount(winnings);
      setGameResult(finalMultiplier >= 1 ? 'win' : 'lose');
      setShowResult(true);
      setLastResults(prev => [finalMultiplier, ...prev.slice(0, 9)]);
      
      if (finalMultiplier >= 1) {
        playSound('win');
      } else {
        playSound('lose');
      }
      
      setIsDropping(false);
      setBallPosition(null);
    }, 300);
  };

  const multipliers = getMultipliers();

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {watermark}
      
      {/* Result Popup */}
      {showResult && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="bg-slate-800 border-slate-700 p-6 text-center max-w-sm">
            <div className={`text-6xl mb-4 ${gameResult === 'win' ? 'animate-bounce' : 'animate-pulse'}`}>
              {gameResult === 'win' ? '🎉⚪' : '💥⚪'}
            </div>
            <h3 className={`text-2xl font-bold mb-2 ${gameResult === 'win' ? 'text-green-400' : 'text-red-400'}`}>
              {gameResult === 'win' ? 'You Won!' : 'You Lost!'}
            </h3>
            <p className="text-white mb-4">
              Ball landed on {multiplier.toFixed(1)}x multiplier!
              <br />
              {gameResult === 'win' 
                ? `You won ₿${winAmount.toFixed(2)}!`
                : `You lost ₿${betAmount.toFixed(2)}.`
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
            <div className="relative bg-slate-900 rounded-lg p-4 h-96 overflow-hidden">
              {/* Plinko Board Visualization */}
              <div className="relative w-full h-full">
                {/* Pegs */}
                {Array.from({ length: rows }, (_, rowIndex) => (
                  <div key={rowIndex} className="flex justify-center items-center" style={{ 
                    position: 'absolute', 
                    top: `${(rowIndex / rows) * 80 + 10}%`,
                    width: '100%'
                  }}>
                    {Array.from({ length: rowIndex + 3 }, (_, pegIndex) => (
                      <div 
                        key={pegIndex}
                        className="w-2 h-2 bg-slate-400 rounded-full mx-2"
                        style={{
                          marginLeft: `${100 / (rowIndex + 4)}%`,
                          marginRight: `${100 / (rowIndex + 4)}%`
                        }}
                      />
                    ))}
                  </div>
                ))}

                {/* Ball */}
                {ballPosition && (
                  <div 
                    className="absolute w-4 h-4 bg-yellow-400 rounded-full animate-bounce z-10 transition-all duration-150"
                    style={{
                      left: `${ballPosition.x}%`,
                      top: `${ballPosition.y}%`,
                      transform: 'translate(-50%, -50%)'
                    }}
                  />
                )}

                {/* Multiplier Buckets */}
                <div className="absolute bottom-0 left-0 right-0 flex justify-between px-2">
                  {multipliers.map((mult, index) => (
                    <div 
                      key={index}
                      className={`flex-1 mx-1 p-2 rounded text-center text-xs font-bold ${
                        mult >= 10 ? 'bg-red-600 text-white' :
                        mult >= 2 ? 'bg-orange-500 text-white' :
                        mult >= 1 ? 'bg-green-600 text-white' :
                        'bg-slate-600 text-slate-300'
                      }`}
                    >
                      {mult.toFixed(1)}x
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Controls */}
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
                  disabled={isDropping}
                />
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-2">Risk Level</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['low', 'medium', 'high'] as const).map((risk) => (
                    <Button
                      key={risk}
                      variant={riskLevel === risk ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setRiskLevel(risk)}
                      disabled={isDropping}
                      className="text-xs"
                    >
                      {risk.charAt(0).toUpperCase() + risk.slice(1)}
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-2">Rows</label>
                <div className="grid grid-cols-2 gap-2">
                  {[12, 16].map((rowCount) => (
                    <Button
                      key={rowCount}
                      variant={rows === rowCount ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setRows(rowCount)}
                      disabled={isDropping}
                      className="text-xs"
                    >
                      {rowCount}
                    </Button>
                  ))}
                </div>
              </div>

              <Button 
                className="w-full bg-green-600 hover:bg-green-700"
                onClick={dropBall}
                disabled={betAmount <= 0 || betAmount > balance || isDropping}
              >
                {isDropping ? 'Dropping...' : `Drop Ball (₿ ${betAmount.toFixed(2)})`}
              </Button>
            </div>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700 p-6">
            <h4 className="text-sm font-semibold text-slate-400 mb-4">Recent Results</h4>
            <div className="flex flex-wrap gap-2">
              {lastResults.map((mult, index) => (
                <div 
                  key={index}
                  className={`px-2 py-1 rounded text-xs font-bold ${
                    mult >= 10 ? 'bg-red-600 text-white' :
                    mult >= 2 ? 'bg-orange-500 text-white' :
                    mult >= 1 ? 'bg-green-600 text-white' :
                    'bg-slate-600 text-slate-300'
                  }`}
                >
                  {mult.toFixed(1)}x
                </div>
              ))}
            </div>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700 p-6">
            <h4 className="text-sm font-semibold text-slate-400 mb-4">Game Rules</h4>
            <div className="text-xs text-slate-400 space-y-2">
              <div>• Ball bounces randomly down the board</div>
              <div>• Higher risk = higher potential multipliers</div>
              <div>• More rows = more variance</div>
              <div>• Center buckets usually have lower multipliers</div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default RoyalPlinkoGame;
