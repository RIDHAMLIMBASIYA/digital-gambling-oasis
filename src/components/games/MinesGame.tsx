import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

interface MinesGameProps {
  balance: number;
  setBalance: (balance: number) => void;
}

type CardSuit = 'hearts' | 'diamonds' | 'clubs' | 'spades';
type CardValue = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';

interface GameCard {
  suit: CardSuit;
  value: CardValue;
  hidden?: boolean;
}

const MinesGame = ({ balance, setBalance }: MinesGameProps) => {
  const [grid, setGrid] = useState<Array<Array<{ revealed: boolean; isMine: boolean; value?: number }>>>([]);
  const [gameState, setGameState] = useState<'waiting' | 'playing' | 'won' | 'lost'>('waiting');
  const [betAmount, setBetAmount] = useState(0);
  const [mineCount, setMineCount] = useState(3);
  const [currentMultiplier, setCurrentMultiplier] = useState(1.0);
  const [revealedCount, setRevealedCount] = useState(0);

  const gridSize = 5;

  const initializeGrid = () => {
    const newGrid = Array(gridSize).fill(null).map(() =>
      Array(gridSize).fill(null).map(() => ({
        revealed: false,
        isMine: false,
        value: 0
      }))
    );

    // Place mines randomly
    let minesPlaced = 0;
    while (minesPlaced < mineCount) {
      const row = Math.floor(Math.random() * gridSize);
      const col = Math.floor(Math.random() * gridSize);
      if (!newGrid[row][col].isMine) {
        newGrid[row][col].isMine = true;
        minesPlaced++;
      }
    }

    setGrid(newGrid);
    setGameState('playing');
    setRevealedCount(0);
    setCurrentMultiplier(1.0);
  };

  const revealTile = (row: number, col: number) => {
    if (gameState !== 'playing' || grid[row][col].revealed) return;

    const newGrid = [...grid];
    newGrid[row][col].revealed = true;

    if (newGrid[row][col].isMine) {
      // Game over - reveal all mines
      newGrid.forEach(row => {
        row.forEach(cell => {
          if (cell.isMine) cell.revealed = true;
        });
      });
      setGameState('lost');
    } else {
      // Safe tile - calculate new multiplier
      const newRevealedCount = revealedCount + 1;
      const safeSpots = gridSize * gridSize - mineCount;
      const multiplier = Math.pow(safeSpots / (safeSpots - newRevealedCount), newRevealedCount);
      setCurrentMultiplier(multiplier);
      setRevealedCount(newRevealedCount);
    }

    setGrid(newGrid);
  };

  const cashOut = () => {
    if (gameState === 'playing' && revealedCount > 0) {
      const winnings = betAmount * currentMultiplier;
      setBalance(balance + winnings);
      setGameState('won');
    }
  };

  const startNewGame = () => {
    if (betAmount > balance) return;
    setBalance(balance - betAmount);
    initializeGrid();
  };

  const formatMoney = (amount: number): string => {
    return amount.toFixed(2);
  };

  const playSound = (type: 'win' | 'lose' | 'click' | 'reveal') => {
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
      case 'reveal':
        oscillator.frequency.setValueAtTime(400, audioContext.currentTime);
        oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1);
        break;
    }
    
    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Professional Watermark */}
      <div className="fixed bottom-4 right-4 z-50 bg-black/80 backdrop-blur-sm rounded-lg px-3 py-2 text-white text-sm border border-slate-700">
        <div className="font-bold">Royal Mines - RIDHAM</div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Game Board */}
        <div className="lg:col-span-2">
          <Card className="bg-slate-800/50 border-slate-700 p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-white">Mines</h2>
              <Badge variant="outline" className="bg-slate-700">
                {revealedCount} tiles revealed
              </Badge>
            </div>
            
            <div className="grid grid-cols-5 gap-2 max-w-md mx-auto mb-6">
              {grid.map((row, rowIndex) =>
                row.map((cell, colIndex) => (
                  <button
                    key={`${rowIndex}-${colIndex}`}
                    className={`
                      aspect-square rounded-lg border-2 transition-all duration-200 text-2xl font-bold
                      ${cell.revealed
                        ? cell.isMine
                          ? 'bg-red-500 border-red-400 text-white'
                          : 'bg-green-500 border-green-400 text-white'
                        : 'bg-slate-700 border-slate-600 hover:border-slate-500 hover:bg-slate-600'
                      }
                      ${gameState === 'playing' && !cell.revealed ? 'cursor-pointer' : 'cursor-default'}
                    `}
                    onClick={() => revealTile(rowIndex, colIndex)}
                    disabled={gameState !== 'playing' || cell.revealed}
                  >
                    {cell.revealed && (cell.isMine ? '💣' : '💎')}
                  </button>
                ))
              )}
            </div>

            {gameState === 'playing' && revealedCount > 0 && (
              <div className="text-center mb-4">
                <div className="text-3xl font-bold text-green-400 mb-2">
                  {currentMultiplier.toFixed(2)}x
                </div>
                <div className="text-slate-400">
                  Potential win: ₿ {(betAmount * currentMultiplier).toFixed(8)}
                </div>
              </div>
            )}

            {gameState === 'lost' && (
              <div className="text-center mb-4">
                <div className="text-2xl font-bold text-red-400 mb-2">Game Over!</div>
                <div className="text-slate-400">You hit a mine!</div>
              </div>
            )}

            {gameState === 'won' && (
              <div className="text-center mb-4">
                <div className="text-2xl font-bold text-green-400 mb-2">You Won!</div>
                <div className="text-slate-400">
                  Winnings: ₿ {(betAmount * currentMultiplier).toFixed(8)}
                </div>
              </div>
            )}
          </Card>
        </div>

        {/* Controls */}
        <div className="space-y-4">
          <Card className="bg-slate-800/50 border-slate-700 p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Game Controls</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-slate-400 mb-2">Bet Amount</label>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    step="0.00000001"
                    value={betAmount}
                    onChange={(e) => setBetAmount(parseFloat(e.target.value) || 0)}
                    className="bg-slate-700 border-slate-600"
                    placeholder="0.00000000"
                  />
                  <Button variant="outline" size="sm" onClick={() => setBetAmount(betAmount / 2)}>
                    ½
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setBetAmount(betAmount * 2)}>
                    2×
                  </Button>
                </div>
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-2">Mines</label>
                <Select value={mineCount.toString()} onValueChange={(value) => setMineCount(parseInt(value))}>
                  <SelectTrigger className="bg-slate-700 border-slate-600">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                      <SelectItem key={num} value={num.toString()}>{num}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {gameState === 'waiting' && (
                <Button 
                  className="w-full bg-green-600 hover:bg-green-700"
                  onClick={startNewGame}
                  disabled={betAmount <= 0 || betAmount > balance}
                >
                  Start Game
                </Button>
              )}

              {gameState === 'playing' && revealedCount > 0 && (
                <Button 
                  className="w-full bg-yellow-600 hover:bg-yellow-700"
                  onClick={cashOut}
                >
                  Cash Out ({currentMultiplier.toFixed(2)}x)
                </Button>
              )}

              {(gameState === 'won' || gameState === 'lost') && (
                <Button 
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  onClick={() => setGameState('waiting')}
                >
                  New Game
                </Button>
              )}
            </div>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700 p-6">
            <h4 className="text-sm font-semibold text-slate-400 mb-2">Game Stats</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Safe Tiles:</span>
                <span className="text-white">{gridSize * gridSize - mineCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Mines:</span>
                <span className="text-white">{mineCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Current Multiplier:</span>
                <span className="text-green-400">{currentMultiplier.toFixed(2)}x</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default MinesGame;
