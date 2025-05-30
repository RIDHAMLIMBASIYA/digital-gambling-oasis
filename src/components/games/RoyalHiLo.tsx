
import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface RoyalHiLoProps {
  balance: number;
  setBalance: (balance: number) => void;
}

const RoyalHiLo = ({ balance, setBalance }: RoyalHiLoProps) => {
  const [betAmount, setBetAmount] = useState(0);
  const [currentCard, setCurrentCard] = useState(7);
  const [gameStarted, setGameStarted] = useState(false);
  const [multiplier, setMultiplier] = useState(1.0);
  const [showResult, setShowResult] = useState(false);
  const [gameResult, setGameResult] = useState<'win' | 'lose'>('lose');
  const [cardHistory, setCardHistory] = useState<number[]>([]);

  const watermark = (
    <div className="fixed bottom-4 right-4 z-50 bg-black/80 backdrop-blur-sm rounded-lg px-3 py-2 text-white text-sm border border-slate-700">
      <div className="font-bold">Royal HiLo - RIDHAM</div>
    </div>
  );

  const playSound = (type: 'win' | 'lose' | 'click' | 'card' | 'cashout') => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      switch (type) {
        case 'card':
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

  const getCardName = (value: number) => {
    if (value === 1) return 'A';
    if (value === 11) return 'J';
    if (value === 12) return 'Q';
    if (value === 13) return 'K';
    return value.toString();
  };

  const getCardSuit = () => {
    const suits = ['♠️', '♥️', '♦️', '♣️'];
    return suits[Math.floor(Math.random() * suits.length)];
  };

  const startGame = () => {
    if (betAmount <= 0 || betAmount > balance) {
      playSound('lose');
      return;
    }

    playSound('click');
    setBalance(parseFloat((balance - betAmount).toFixed(2)));
    setGameStarted(true);
    setCurrentCard(Math.floor(Math.random() * 13) + 1);
    setMultiplier(1.0);
    setCardHistory([]);
    setShowResult(false);
  };

  const guess = (direction: 'higher' | 'lower') => {
    playSound('card');
    const newCard = Math.floor(Math.random() * 13) + 1;
    const correct = (direction === 'higher' && newCard > currentCard) || 
                   (direction === 'lower' && newCard < currentCard);
    
    setCardHistory([...cardHistory, currentCard]);
    setCurrentCard(newCard);
    
    if (newCard === currentCard) {
      // Tie - lose
      setGameResult('lose');
      setShowResult(true);
      playSound('lose');
      return;
    }

    if (correct) {
      const newMultiplier = parseFloat((multiplier * 1.5).toFixed(2));
      setMultiplier(newMultiplier);
      playSound('win');
    } else {
      setGameResult('lose');
      setShowResult(true);
      playSound('lose');
    }
  };

  const cashOut = () => {
    if (multiplier > 1.0) {
      const winnings = parseFloat((betAmount * multiplier).toFixed(2));
      const newBalance = parseFloat((balance - betAmount + winnings).toFixed(2));
      setBalance(newBalance);
      setGameResult('win');
      setShowResult(true);
      playSound('cashout');
    }
  };

  const resetGame = () => {
    playSound('click');
    setGameStarted(false);
    setCurrentCard(7);
    setMultiplier(1.0);
    setCardHistory([]);
    setShowResult(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {watermark}
      
      {/* Result Popup */}
      {showResult && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="bg-slate-800 border-slate-700 p-6 text-center max-w-sm">
            <div className={`text-6xl mb-4 ${gameResult === 'win' ? 'animate-bounce' : 'animate-pulse'}`}>
              {gameResult === 'win' ? '🃏🎉' : '😞💔'}
            </div>
            <h3 className={`text-2xl font-bold mb-2 ${gameResult === 'win' ? 'text-green-400' : 'text-red-400'}`}>
              {gameResult === 'win' ? 'Cashed Out!' : 'Wrong Guess!'}
            </h3>
            <p className="text-white mb-4">
              {gameResult === 'win' 
                ? `You won ₿${(betAmount * multiplier).toFixed(2)} with ${multiplier.toFixed(2)}x multiplier!`
                : `Better luck next time!`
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
              <h2 className="text-2xl font-bold text-white mb-8">HiLo Card Game</h2>
              
              {/* Current Card */}
              <div className="mb-8">
                <div className="w-32 h-44 mx-auto bg-white rounded-lg border-2 border-slate-600 flex flex-col items-center justify-center text-black text-4xl font-bold shadow-lg">
                  <div>{getCardName(currentCard)}</div>
                  <div className="text-2xl">{getCardSuit()}</div>
                </div>
              </div>

              {/* Card History */}
              {cardHistory.length > 0 && (
                <div className="mb-6">
                  <div className="text-slate-400 text-sm mb-2">Previous Cards:</div>
                  <div className="flex justify-center gap-2 flex-wrap">
                    {cardHistory.slice(-5).map((card, index) => (
                      <div key={index} className="w-8 h-10 bg-slate-600 rounded text-white text-xs flex items-center justify-center">
                        {getCardName(card)}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {gameStarted && !showResult && (
                <div className="flex gap-4 justify-center mb-6">
                  <Button
                    className="px-8 py-4 text-lg bg-green-600 hover:bg-green-700"
                    onClick={() => guess('higher')}
                  >
                    Higher
                  </Button>
                  <Button
                    className="px-8 py-4 text-lg bg-red-600 hover:bg-red-700"
                    onClick={() => guess('lower')}
                  >
                    Lower
                  </Button>
                </div>
              )}

              {gameStarted && multiplier > 1.0 && !showResult && (
                <Button
                  className="px-8 py-4 text-lg bg-yellow-600 hover:bg-yellow-700"
                  onClick={cashOut}
                >
                  Cash Out {multiplier.toFixed(2)}x
                </Button>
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

              {gameStarted && (
                <>
                  <div className="text-center">
                    <div className="text-sm text-slate-400">Current Multiplier</div>
                    <div className="text-2xl font-bold text-green-400">{multiplier.toFixed(2)}x</div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm text-slate-400">Potential Win</div>
                    <div className="text-lg font-bold text-white">₿ {(betAmount * multiplier).toFixed(2)}</div>
                  </div>
                </>
              )}

              {!gameStarted ? (
                <Button 
                  className="w-full bg-green-600 hover:bg-green-700"
                  onClick={startGame}
                  disabled={betAmount <= 0 || betAmount > balance}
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
            <h4 className="text-sm font-semibold text-slate-400 mb-4">How to Play</h4>
            <div className="text-xs text-slate-400 space-y-2">
              <div>• Guess if next card is higher or lower</div>
              <div>• Each correct guess increases multiplier</div>
              <div>• Cash out anytime to secure winnings</div>
              <div>• Ace = 1, Jack = 11, Queen = 12, King = 13</div>
              <div>• Tie = lose</div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default RoyalHiLo;
