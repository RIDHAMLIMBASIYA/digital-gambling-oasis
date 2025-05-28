
import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

interface DragonTowerGameProps {
  balance: number;
  setBalance: (balance: number) => void;
}

const DragonTowerGame = ({ balance, setBalance }: DragonTowerGameProps) => {
  const [gameState, setGameState] = useState<'waiting' | 'playing' | 'won' | 'lost'>('waiting');
  const [betAmount, setBetAmount] = useState(0);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [currentFloor, setCurrentFloor] = useState(0);
  const [multiplier, setMultiplier] = useState(1.0);
  const [tower, setTower] = useState<Array<Array<{ revealed: boolean; isSafe: boolean }>>>([]);
  
  const floors = 8;
  const tilesPerFloor = difficulty === 'easy' ? 2 : difficulty === 'medium' ? 3 : 4;
  const safePerFloor = 1;

  const difficultySettings = {
    easy: { tiles: 2, safe: 1, baseMultiplier: 1.5 },
    medium: { tiles: 3, safe: 1, baseMultiplier: 2.0 },
    hard: { tiles: 4, safe: 1, baseMultiplier: 3.0 }
  };

  const initializeTower = () => {
    const newTower = Array(floors).fill(null).map(() =>
      Array(tilesPerFloor).fill(null).map(() => ({
        revealed: false,
        isSafe: false
      }))
    );

    // Set safe tiles for each floor
    newTower.forEach(floor => {
      const safeIndex = Math.floor(Math.random() * tilesPerFloor);
      floor[safeIndex].isSafe = true;
    });

    setTower(newTower);
    setGameState('playing');
    setCurrentFloor(0);
    setMultiplier(1.0);
  };

  const selectTile = (floorIndex: number, tileIndex: number) => {
    if (gameState !== 'playing' || floorIndex !== currentFloor) return;

    const newTower = [...tower];
    newTower[floorIndex][tileIndex].revealed = true;

    if (newTower[floorIndex][tileIndex].isSafe) {
      // Correct choice - advance to next floor
      const newMultiplier = multiplier * difficultySettings[difficulty].baseMultiplier;
      setMultiplier(newMultiplier);
      
      if (currentFloor === floors - 1) {
        // Won the game!
        setGameState('won');
        const winnings = betAmount * newMultiplier;
        setBalance(balance + winnings);
      } else {
        setCurrentFloor(currentFloor + 1);
      }
    } else {
      // Wrong choice - reveal all safe tiles and end game
      newTower.forEach((floor, fIndex) => {
        floor.forEach((tile, tIndex) => {
          if (tile.isSafe) {
            newTower[fIndex][tIndex].revealed = true;
          }
        });
      });
      setGameState('lost');
    }

    setTower(newTower);
  };

  const cashOut = () => {
    if (gameState === 'playing' && currentFloor > 0) {
      const winnings = betAmount * multiplier;
      setBalance(balance + winnings);
      setGameState('won');
    }
  };

  const startNewGame = () => {
    if (betAmount > balance) return;
    setBalance(balance - betAmount);
    initializeTower();
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Game Board */}
        <div className="lg:col-span-2">
          <Card className="bg-slate-800/50 border-slate-700 p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-white">Dragon Tower</h2>
              <Badge variant="outline" className="bg-slate-700">
                Floor {currentFloor + 1} / {floors}
              </Badge>
            </div>
            
            {/* Tower Display */}
            <div className="space-y-2 max-w-md mx-auto">
              {[...Array(floors)].map((_, floorIndex) => {
                const actualFloor = floors - 1 - floorIndex; // Display from top to bottom
                return (
                  <div key={actualFloor} className="flex gap-2 justify-center">
                    <div className="w-8 text-center text-slate-400 text-sm flex items-center">
                      {actualFloor + 1}
                    </div>
                    {tower[actualFloor]?.map((tile, tileIndex) => (
                      <button
                        key={tileIndex}
                        className={`
                          w-16 h-16 rounded-lg border-2 transition-all duration-200 text-2xl font-bold
                          ${actualFloor === currentFloor && gameState === 'playing'
                            ? 'bg-slate-700 border-slate-600 hover:border-slate-500 hover:bg-slate-600 cursor-pointer'
                            : actualFloor < currentFloor
                            ? tile.revealed && tile.isSafe
                              ? 'bg-green-500 border-green-400 text-white'
                              : 'bg-slate-800 border-slate-700'
                            : 'bg-slate-800 border-slate-700 cursor-default'
                          }
                          ${tile.revealed && !tile.isSafe ? 'bg-red-500 border-red-400 text-white' : ''}
                        `}
                        onClick={() => selectTile(actualFloor, tileIndex)}
                        disabled={gameState !== 'playing' || actualFloor !== currentFloor}
                      >
                        {tile.revealed && (tile.isSafe ? '🐉' : '💀')}
                      </button>
                    ))}
                  </div>
                );
              })}
            </div>

            {gameState === 'playing' && currentFloor > 0 && (
              <div className="text-center mt-6">
                <div className="text-3xl font-bold text-green-400 mb-2">
                  {multiplier.toFixed(2)}x
                </div>
                <div className="text-slate-400">
                  Potential win: ₿ {(betAmount * multiplier).toFixed(8)}
                </div>
              </div>
            )}

            {gameState === 'lost' && (
              <div className="text-center mt-6">
                <div className="text-2xl font-bold text-red-400 mb-2">Game Over!</div>
                <div className="text-slate-400">You chose the wrong tile!</div>
              </div>
            )}

            {gameState === 'won' && (
              <div className="text-center mt-6">
                <div className="text-2xl font-bold text-green-400 mb-2">Victory!</div>
                <div className="text-slate-400">
                  Winnings: ₿ {(betAmount * multiplier).toFixed(8)}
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
                <label className="block text-sm text-slate-400 mb-2">Difficulty</label>
                <Select value={difficulty} onValueChange={(value: 'easy' | 'medium' | 'hard') => setDifficulty(value)}>
                  <SelectTrigger className="bg-slate-700 border-slate-600">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="easy">Easy (2 tiles)</SelectItem>
                    <SelectItem value="medium">Medium (3 tiles)</SelectItem>
                    <SelectItem value="hard">Hard (4 tiles)</SelectItem>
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

              {gameState === 'playing' && currentFloor > 0 && (
                <Button 
                  className="w-full bg-yellow-600 hover:bg-yellow-700"
                  onClick={cashOut}
                >
                  Cash Out ({multiplier.toFixed(2)}x)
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
                <span className="text-slate-400">Current Floor:</span>
                <span className="text-white">{currentFloor + 1} / {floors}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Difficulty:</span>
                <span className="text-white capitalize">{difficulty}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Current Multiplier:</span>
                <span className="text-green-400">{multiplier.toFixed(2)}x</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Max Multiplier:</span>
                <span className="text-yellow-400">
                  {(Math.pow(difficultySettings[difficulty].baseMultiplier, floors)).toFixed(2)}x
                </span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default DragonTowerGame;
