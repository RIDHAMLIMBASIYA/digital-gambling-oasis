
import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

interface RoyalBlackjackGameProps {
  balance: number;
  setBalance: (balance: number) => void;
}

type CardSuit = '♠️' | '♥️' | '♦️' | '♣️';
type CardValue = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';

interface GameCard {
  suit: CardSuit;
  value: CardValue;
  hidden?: boolean;
}

const RoyalBlackjackGame = ({ balance, setBalance }: RoyalBlackjackGameProps) => {
  const [gameState, setGameState] = useState<'waiting' | 'playing' | 'won' | 'lost' | 'push'>('waiting');
  const [betAmount, setBetAmount] = useState(0);
  const [playerCards, setPlayerCards] = useState<GameCard[]>([]);
  const [dealerCards, setDealerCards] = useState<GameCard[]>([]);
  const [playerScore, setPlayerScore] = useState(0);
  const [dealerScore, setDealerScore] = useState(0);

  const suits: CardSuit[] = ['♠️', '♥️', '♦️', '♣️'];
  const values: CardValue[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

  const getRandomCard = (): GameCard => {
    const suit = suits[Math.floor(Math.random() * suits.length)];
    const value = values[Math.floor(Math.random() * values.length)];
    return { suit, value };
  };

  const calculateScore = (cards: GameCard[]): number => {
    let score = 0;
    let aces = 0;

    cards.forEach(card => {
      if (card.hidden) return;
      
      if (card.value === 'A') {
        aces += 1;
        score += 11;
      } else if (['J', 'Q', 'K'].includes(card.value)) {
        score += 10;
      } else {
        score += parseInt(card.value);
      }
    });

    while (score > 21 && aces > 0) {
      score -= 10;
      aces -= 1;
    }

    return score;
  };

  const startGame = () => {
    if (betAmount <= 0 || betAmount > balance) return;
    
    setBalance(balance - betAmount);
    
    const newPlayerCards = [getRandomCard(), getRandomCard()];
    const newDealerCards = [getRandomCard(), { ...getRandomCard(), hidden: true }];
    
    setPlayerCards(newPlayerCards);
    setDealerCards(newDealerCards);
    setPlayerScore(calculateScore(newPlayerCards));
    setDealerScore(calculateScore([newDealerCards[0]]));
    setGameState('playing');
  };

  const hit = () => {
    if (gameState !== 'playing') return;
    
    const newCard = getRandomCard();
    const newPlayerCards = [...playerCards, newCard];
    const newScore = calculateScore(newPlayerCards);
    
    setPlayerCards(newPlayerCards);
    setPlayerScore(newScore);
    
    if (newScore > 21) {
      setGameState('lost');
    }
  };

  const stand = () => {
    if (gameState !== 'playing') return;
    
    // Reveal dealer's hidden card
    const revealedDealerCards = dealerCards.map(card => ({ ...card, hidden: false }));
    let currentDealerCards = [...revealedDealerCards];
    let currentDealerScore = calculateScore(currentDealerCards);
    
    // Dealer hits on 16 and below
    while (currentDealerScore < 17) {
      const newCard = getRandomCard();
      currentDealerCards.push(newCard);
      currentDealerScore = calculateScore(currentDealerCards);
    }
    
    setDealerCards(currentDealerCards);
    setDealerScore(currentDealerScore);
    
    // Determine winner
    if (currentDealerScore > 21) {
      setGameState('won');
      setBalance(balance + (betAmount * 2));
    } else if (currentDealerScore > playerScore) {
      setGameState('lost');
    } else if (playerScore > currentDealerScore) {
      setGameState('won');
      setBalance(balance + (betAmount * 2));
    } else {
      setGameState('push');
      setBalance(balance + betAmount);
    }
  };

  const resetGame = () => {
    setGameState('waiting');
    setPlayerCards([]);
    setDealerCards([]);
    setPlayerScore(0);
    setDealerScore(0);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Game Board */}
        <div className="lg:col-span-2">
          <Card className="bg-slate-800/50 border-slate-700 p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-white">Royal Blackjack</h2>
              <Badge variant="outline" className="bg-slate-700">
                {gameState}
              </Badge>
            </div>
            
            {/* Dealer Cards */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-white mb-4">
                Dealer ({gameState === 'playing' ? '?' : dealerScore})
              </h3>
              <div className="flex gap-2 flex-wrap">
                {dealerCards.map((card, index) => (
                  <div
                    key={index}
                    className={`w-16 h-24 rounded-lg border-2 flex flex-col items-center justify-center text-lg font-bold ${
                      card.hidden
                        ? 'bg-blue-600 border-blue-400 text-white'
                        : 'bg-white border-gray-300 text-black'
                    }`}
                  >
                    {card.hidden ? '?' : (
                      <>
                        <div>{card.value}</div>
                        <div>{card.suit}</div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Player Cards */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-white mb-4">
                Player ({playerScore})
              </h3>
              <div className="flex gap-2 flex-wrap">
                {playerCards.map((card, index) => (
                  <div
                    key={index}
                    className="w-16 h-24 bg-white border-2 border-gray-300 rounded-lg flex flex-col items-center justify-center text-lg font-bold text-black"
                  >
                    <div>{card.value}</div>
                    <div>{card.suit}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Game Results */}
            {gameState === 'won' && (
              <div className="text-center mb-4">
                <div className="text-2xl font-bold text-green-400 mb-2">You Won!</div>
                <div className="text-slate-400">Winnings: ₿ {(betAmount * 2).toFixed(8)}</div>
              </div>
            )}

            {gameState === 'lost' && (
              <div className="text-center mb-4">
                <div className="text-2xl font-bold text-red-400 mb-2">You Lost!</div>
              </div>
            )}

            {gameState === 'push' && (
              <div className="text-center mb-4">
                <div className="text-2xl font-bold text-yellow-400 mb-2">Push!</div>
                <div className="text-slate-400">Bet returned</div>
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
                    disabled={gameState === 'playing'}
                  />
                  <Button variant="outline" size="sm" onClick={() => setBetAmount(betAmount / 2)}>
                    ½
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setBetAmount(betAmount * 2)}>
                    2×
                  </Button>
                </div>
              </div>

              {gameState === 'waiting' && (
                <Button 
                  className="w-full bg-green-600 hover:bg-green-700"
                  onClick={startGame}
                  disabled={betAmount <= 0 || betAmount > balance}
                >
                  Deal Cards
                </Button>
              )}

              {gameState === 'playing' && (
                <div className="space-y-2">
                  <Button 
                    className="w-full bg-blue-600 hover:bg-blue-700"
                    onClick={hit}
                    disabled={playerScore >= 21}
                  >
                    Hit
                  </Button>
                  <Button 
                    className="w-full bg-yellow-600 hover:bg-yellow-700"
                    onClick={stand}
                  >
                    Stand
                  </Button>
                </div>
              )}

              {(gameState === 'won' || gameState === 'lost' || gameState === 'push') && (
                <Button 
                  className="w-full bg-purple-600 hover:bg-purple-700"
                  onClick={resetGame}
                >
                  New Game
                </Button>
              )}
            </div>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700 p-6">
            <h4 className="text-sm font-semibold text-slate-400 mb-2">Game Rules</h4>
            <div className="space-y-1 text-xs text-slate-400">
              <div>• Get as close to 21 without going over</div>
              <div>• Aces count as 1 or 11</div>
              <div>• Face cards count as 10</div>
              <div>• Dealer stands on 17</div>
              <div>• Blackjack pays 2:1</div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default RoyalBlackjackGame;
