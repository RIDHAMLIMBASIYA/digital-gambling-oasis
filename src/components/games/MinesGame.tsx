
import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface MinesGameProps {
  balance: number;
  setBalance: (balance: number) => void;
}

const MinesGame = ({ balance, setBalance }: MinesGameProps) => {
  const [betAmount, setBetAmount] = useState(0);
  const [mineCount, setMineCount] = useState(3);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameBoard, setGameBoard] = useState<('hidden' | 'revealed-gem' | 'revealed-mine')[]>([]);
  const [minePositions, setMinePositions] = useState<Set<number>>(new Set());
  const [revealedCount, setRevealedCount] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [multiplier, setMultiplier] = useState(1.0);
  const [showResult, setShowResult] = useState(false);
  const [gameResult, setGameResult] = useState<'win' | 'lose'>('lose');

  const watermark = (
    <div className="fixed bottom-4 right-4 z-50 bg-black/80 backdrop-blur-sm rounded-lg px-3 py-2 text-white text-sm border border-slate-700">
      <div className="font-bold">Royal Mines - RIDHAM</div>
    </div>
  );

  const playSound = (type: 'win' | 'lose' | 'click' | 'gem' | 'mine' | 'cashout') => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      switch (type) {
        case 'gem':
          oscillator.frequency.setValueAtTime(600, audioContext.currentTime);
          oscillator.frequency.setValueAtTime(800, audioContext.currentTime + 0.1);
          break;
        case 'mine':
          oscillator.frequency.setValueAtTime(200, audioContext.currentTime);
          oscillator.frequency.setValueAtTime(100, audioContext.currentTime + 0.3);
          break;
        case 'win':
          oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
          oscillator.frequency.setValueAtTime(1000, audioContext.currentTime + 0.2);
          break;
        case 'lose':
          oscillator.frequency.setValueAtTime(300, audioContext.currentTime);
          oscillator.frequency.setValueAtTime(150, audioContext.currentTime + 0.3);
          break;
        case 'cashout':
          oscillator.frequency.setValueAtTime(700, audioContext.currentTime);
          oscillator.frequency.setValueAtTime(900, audioContext.currentTime + 0.1);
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

  const initializeGame = () => {
    if (betAmount <= 0 || betAmount > balance) {
      playSound('lose');
      return;
    }

    playSound('click');
    setBalance(parseFloat((balance - betAmount).toFixed(2)));
    
    // Create a new game board - all tiles start as hidden
    const board = Array(25).fill('hidden');
    const mines = new Set<number>();
    
    // Place mines randomly
    while (mines.size < mineCount) {
      const position = Math.floor(Math.random() * 25);
      mines.add(position);
    }
    
    setGameBoard(board);
    setMinePositions(mines);
    setGameStarted(true);
    setGameOver(false);
    setRevealedCount(0);
    setMultiplier(1.0);
    setShowResult(false);
  };

  const revealTile = (index: number) => {
    if (!gameStarted || gameOver || gameBoard[index] !== 'hidden') return;

    const newBoard = [...gameBoard];
    
    if (minePositions.has(index)) {
      // Hit a mine - reveal all mines and end game
      minePositions.forEach(mineIndex => {
        newBoard[mineIndex] = 'revealed-mine';
      });
      setGameBoard(newBoard);
      setGameOver(true);
      setGameResult('lose');
      setShowResult(true);
      playSound('mine');
      setTimeout(() => playSound('lose'), 300);
    } else {
      // Found a gem
      newBoard[index] = 'revealed-gem';
      setGameBoard(newBoard);
      const newRevealedCount = revealedCount + 1;
      setRevealedCount(newRevealedCount);
      
      // Calculate multiplier
      const gemsTotal = 25 - mineCount;
      const newMultiplier = parseFloat((1 + (newRevealedCount * 0.5)).toFixed(2));
      setMultiplier(newMultiplier);
      
      playSound('gem');
      
      // Check if all gems are found
      if (newRevealedCount === gemsTotal) {
        setGameOver(true);
        cashOut();
      }
    }
  };

  const cashOut = () => {
    if (revealedCount > 0) {
      const winnings = parseFloat((betAmount * multiplier).toFixed(2));
      setBalance(parseFloat((balance + winnings).toFixed(2)));
      setGameOver(true);
      setGameResult('win');
      setShowResult(true);
      playSound('cashout');
      setTimeout(() => playSound('win'), 200);
    }
  };

  const resetGame = () => {
    playSound('click');
    setGameStarted(false);
    setGameBoard([]);
    setMinePositions(new Set());
    setRevealedCount(0);
    setGameOver(false);
    setMultiplier(1.0);
    setShowResult(false);
  };

  const getTileContent = (index: number) => {
    const tile = gameBoard[index];
    if (tile === 'hidden') return '❓';
    if (tile === 'revealed-gem') return '💎';
    if (tile === 'revealed-mine') return '💣';
    return '❓';
  };

  const getTileClass = (index: number) => {
    const tile = gameBoard[index];
    const baseClass = "w-full h-12 border border-slate-600 rounded flex items-center justify-center text-xl transition-all cursor-pointer hover:bg-slate-700";
    
    if (tile === 'hidden') return `${baseClass} bg-slate-800`;
    if (tile === 'revealed-gem') return `${baseClass} bg-green-600 animate-pulse`;
    if (tile === 'revealed-mine') return `${baseClass} bg-red-600 animate-pulse`;
    return baseClass;
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {watermark}
      
      {/* Result Popup */}
      {showResult && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="bg-slate-800 border-slate-700 p-6 text-center max-w-sm">
            <div className={`text-6xl mb-4 ${gameResult === 'win' ? 'animate-bounce' : 'animate-pulse'}`}>
              {gameResult === 'win' ? '💎🎉' : '💣💥'}
            </div>
            <h3 className={`text-2xl font-bold mb-2 ${gameResult === 'win' ? 'text-green-400' : 'text-red-400'}`}>
              {gameResult === 'win' ? 'Gems Found!' : 'Mine Exploded!'}
            </h3>
            <p className="text-white mb-4">
              {gameResult === 'win' 
                ? `You found ${revealedCount} gems and won ₿${(betAmount * multiplier).toFixed(2)}!`
                : `You hit a mine! Better luck next time.`
              }
            </p>
            <Button onClick={() => setShowResult(false)} className="w-full">
              Continue
            </Button>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Game Board */}
        <div className="lg:col-span-2">
          <Card className="bg-slate-800/50 border-slate-700 p-6">
            <div className="grid grid-cols-5 gap-2 mb-4">
              {Array(25).fill(0).map((_, index) => (
                <button
                  key={index}
                  className={getTileClass(index)}
                  onClick={() => revealTile(index)}
                  disabled={!gameStarted || gameOver}
                >
                  {getTileContent(index)}
                </button>
              ))}
            </div>
            
            {gameStarted && !gameOver && (
              <div className="text-center">
                <div className="text-2xl font-bold text-white mb-2">
                  Current Multiplier: {multiplier.toFixed(2)}x
                </div>
                <div className="text-slate-400">
                  Gems found: {revealedCount} | Potential win: ₿{(betAmount * multiplier).toFixed(2)}
                </div>
              </div>
            )}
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
                <label className="block text-sm text-slate-400 mb-2">Number of Mines</label>
                <Input
                  type="number"
                  min="1"
                  max="24"
                  value={mineCount}
                  onChange={(e) => setMineCount(parseInt(e.target.value) || 3)}
                  className="bg-slate-700 border-slate-600"
                  disabled={gameStarted}
                />
              </div>

              {!gameStarted ? (
                <Button 
                  className="w-full bg-green-600 hover:bg-green-700"
                  onClick={initializeGame}
                  disabled={betAmount <= 0 || betAmount > balance}
                >
                  Start Game (₿ {betAmount.toFixed(2)})
                </Button>
              ) : (
                <div className="space-y-2">
                  {!gameOver && revealedCount > 0 && (
                    <Button 
                      className="w-full bg-yellow-600 hover:bg-yellow-700"
                      onClick={cashOut}
                    >
                      Cash Out (₿ {(betAmount * multiplier).toFixed(2)})
                    </Button>
                  )}
                  
                  {gameOver && (
                    <Button 
                      className="w-full bg-blue-600 hover:bg-blue-700"
                      onClick={resetGame}
                    >
                      New Game
                    </Button>
                  )}
                </div>
              )}
            </div>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700 p-6">
            <h4 className="text-sm font-semibold text-slate-400 mb-4">Game Rules</h4>
            <div className="text-xs text-slate-400 space-y-2">
              <div>• Click tiles to reveal gems 💎</div>
              <div>• Avoid mines 💣 or lose your bet</div>
              <div>• Cash out anytime to secure winnings</div>
              <div>• More gems = higher multiplier</div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default MinesGame;
