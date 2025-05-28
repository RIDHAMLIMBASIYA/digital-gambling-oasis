
import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

interface RouletteRoyaleGameProps {
  balance: number;
  setBalance: (balance: number) => void;
}

const RouletteRoyaleGame = ({ balance, setBalance }: RouletteRoyaleGameProps) => {
  const [gameState, setGameState] = useState<'waiting' | 'spinning' | 'finished'>('waiting');
  const [betAmount, setBetAmount] = useState(0);
  const [selectedBets, setSelectedBets] = useState<{[key: string]: number}>({});
  const [winningNumber, setWinningNumber] = useState<number | null>(null);
  const [spinning, setSpinning] = useState(false);

  const numbers = Array.from({length: 37}, (_, i) => i); // 0-36
  const redNumbers = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
  const blackNumbers = [2, 4, 6, 8, 10, 11, 13, 15, 17, 20, 22, 24, 26, 28, 29, 31, 33, 35];

  const getNumberColor = (num: number) => {
    if (num === 0) return 'green';
    return redNumbers.includes(num) ? 'red' : 'black';
  };

  const placeBet = (betType: string, amount: number) => {
    if (amount > balance) return;
    
    setSelectedBets(prev => ({
      ...prev,
      [betType]: (prev[betType] || 0) + amount
    }));
    setBalance(balance - amount);
  };

  const clearBets = () => {
    const totalBets = Object.values(selectedBets).reduce((sum, bet) => sum + bet, 0);
    setBalance(balance + totalBets);
    setSelectedBets({});
  };

  const spinWheel = () => {
    if (Object.keys(selectedBets).length === 0) return;
    
    setGameState('spinning');
    setSpinning(true);
    
    setTimeout(() => {
      const result = Math.floor(Math.random() * 37);
      setWinningNumber(result);
      setSpinning(false);
      calculateWinnings(result);
      setGameState('finished');
    }, 3000);
  };

  const calculateWinnings = (result: number) => {
    let totalWinnings = 0;
    
    Object.entries(selectedBets).forEach(([betType, betAmount]) => {
      let won = false;
      let payout = 0;
      
      // Straight number bet
      if (betType.startsWith('number-') && parseInt(betType.split('-')[1]) === result) {
        won = true;
        payout = 35; // 35:1
      }
      // Red/Black
      else if (betType === 'red' && redNumbers.includes(result)) {
        won = true;
        payout = 1; // 1:1
      }
      else if (betType === 'black' && blackNumbers.includes(result)) {
        won = true;
        payout = 1; // 1:1
      }
      // Even/Odd
      else if (betType === 'even' && result !== 0 && result % 2 === 0) {
        won = true;
        payout = 1; // 1:1
      }
      else if (betType === 'odd' && result % 2 === 1) {
        won = true;
        payout = 1; // 1:1
      }
      // High/Low
      else if (betType === 'low' && result >= 1 && result <= 18) {
        won = true;
        payout = 1; // 1:1
      }
      else if (betType === 'high' && result >= 19 && result <= 36) {
        won = true;
        payout = 1; // 1:1
      }
      
      if (won) {
        totalWinnings += betAmount * (payout + 1); // Include original bet
      }
    });
    
    setBalance(prev => prev + totalWinnings);
  };

  const resetGame = () => {
    setGameState('waiting');
    setSelectedBets({});
    setWinningNumber(null);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Game Board */}
        <div className="lg:col-span-2">
          <Card className="bg-slate-800/50 border-slate-700 p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-white">Roulette Royale</h2>
              <Badge variant="outline" className="bg-slate-700">
                {gameState}
              </Badge>
            </div>
            
            {/* Wheel Display */}
            <div className="mb-6 text-center">
              <div className={`w-32 h-32 mx-auto rounded-full border-4 border-yellow-400 bg-gradient-to-r from-red-500 to-black flex items-center justify-center ${
                spinning ? 'animate-spin' : ''
              }`}>
                <div className="text-white text-2xl font-bold">
                  {winningNumber !== null ? winningNumber : '🎰'}
                </div>
              </div>
              {winningNumber !== null && (
                <div className="mt-4">
                  <div className={`text-2xl font-bold ${
                    getNumberColor(winningNumber) === 'red' ? 'text-red-400' :
                    getNumberColor(winningNumber) === 'black' ? 'text-gray-300' :
                    'text-green-400'
                  }`}>
                    Winning Number: {winningNumber}
                  </div>
                  <div className="text-slate-400 capitalize">
                    {getNumberColor(winningNumber)}
                  </div>
                </div>
              )}
            </div>

            {/* Numbers Grid */}
            <div className="grid grid-cols-13 gap-1 mb-4">
              <div className="col-span-1"></div>
              {numbers.slice(1).map((num) => (
                <button
                  key={num}
                  className={`w-8 h-8 rounded text-xs font-bold text-white ${
                    getNumberColor(num) === 'red' ? 'bg-red-600 hover:bg-red-700' : 'bg-gray-800 hover:bg-gray-700'
                  } ${selectedBets[`number-${num}`] ? 'ring-2 ring-yellow-400' : ''}`}
                  onClick={() => placeBet(`number-${num}`, betAmount)}
                  disabled={gameState !== 'waiting' || betAmount > balance}
                >
                  {num}
                </button>
              ))}
              {/* Zero */}
              <button
                className={`col-span-1 w-8 h-8 rounded bg-green-600 hover:bg-green-700 text-xs font-bold text-white ${
                  selectedBets['number-0'] ? 'ring-2 ring-yellow-400' : ''
                }`}
                onClick={() => placeBet('number-0', betAmount)}
                disabled={gameState !== 'waiting' || betAmount > balance}
              >
                0
              </button>
            </div>

            {/* Outside Bets */}
            <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
              {[
                { id: 'red', label: 'Red', color: 'bg-red-600' },
                { id: 'black', label: 'Black', color: 'bg-gray-800' },
                { id: 'even', label: 'Even', color: 'bg-blue-600' },
                { id: 'odd', label: 'Odd', color: 'bg-purple-600' },
                { id: 'low', label: '1-18', color: 'bg-orange-600' },
                { id: 'high', label: '19-36', color: 'bg-teal-600' }
              ].map((bet) => (
                <button
                  key={bet.id}
                  className={`p-2 rounded text-white font-medium ${bet.color} hover:opacity-80 ${
                    selectedBets[bet.id] ? 'ring-2 ring-yellow-400' : ''
                  }`}
                  onClick={() => placeBet(bet.id, betAmount)}
                  disabled={gameState !== 'waiting' || betAmount > balance}
                >
                  {bet.label}
                  {selectedBets[bet.id] && (
                    <div className="text-xs">₿{selectedBets[bet.id].toFixed(8)}</div>
                  )}
                </button>
              ))}
            </div>
          </Card>
        </div>

        {/* Controls */}
        <div className="space-y-4">
          <Card className="bg-slate-800/50 border-slate-700 p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Betting Controls</h3>
            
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
                    disabled={gameState !== 'waiting'}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <Button variant="outline" onClick={() => setBetAmount(1)}>₿1</Button>
                <Button variant="outline" onClick={() => setBetAmount(10)}>₿10</Button>
                <Button variant="outline" onClick={() => setBetAmount(100)}>₿100</Button>
              </div>

              {gameState === 'waiting' && (
                <div className="space-y-2">
                  <Button 
                    className="w-full bg-green-600 hover:bg-green-700"
                    onClick={spinWheel}
                    disabled={Object.keys(selectedBets).length === 0}
                  >
                    Spin Wheel
                  </Button>
                  <Button 
                    className="w-full bg-red-600 hover:bg-red-700"
                    onClick={clearBets}
                    disabled={Object.keys(selectedBets).length === 0}
                  >
                    Clear Bets
                  </Button>
                </div>
              )}

              {gameState === 'finished' && (
                <Button 
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  onClick={resetGame}
                >
                  New Game
                </Button>
              )}
            </div>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700 p-6">
            <h4 className="text-sm font-semibold text-slate-400 mb-2">Current Bets</h4>
            <div className="space-y-2 text-sm">
              {Object.entries(selectedBets).map(([betType, amount]) => (
                <div key={betType} className="flex justify-between">
                  <span className="text-slate-400 capitalize">{betType.replace('-', ' ')}</span>
                  <span className="text-white">₿ {amount.toFixed(8)}</span>
                </div>
              ))}
              {Object.keys(selectedBets).length === 0 && (
                <div className="text-slate-500">No bets placed</div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default RouletteRoyaleGame;
