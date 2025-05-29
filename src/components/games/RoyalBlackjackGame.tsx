
import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

interface RoyalBlackjackGameProps {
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

const RoyalBlackjackGame = ({ balance, setBalance }: RoyalBlackjackGameProps) => {
  const [gameState, setGameState] = useState<'betting' | 'playing' | 'finished'>('betting');
  const [betAmount, setBetAmount] = useState(0);
  const [playerHand, setPlayerHand] = useState<GameCard[]>([]);
  const [dealerHand, setDealerHand] = useState<GameCard[]>([]);
  const [gameResult, setGameResult] = useState<'win' | 'lose' | 'push' | null>(null);

  const suits: CardSuit[] = ['hearts', 'diamonds', 'clubs', 'spades'];
  const values: CardValue[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

  const createDeck = (): GameCard[] => {
    const deck: GameCard[] = [];
    suits.forEach(suit => {
      values.forEach(value => {
        deck.push({ suit, value });
      });
    });
    return deck.sort(() => Math.random() - 0.5);
  };

  const getCardValue = (card: GameCard): number => {
    if (card.value === 'A') return 11;
    if (['J', 'Q', 'K'].includes(card.value)) return 10;
    return parseInt(card.value);
  };

  const calculateHandValue = (hand: GameCard[]): number => {
    let value = 0;
    let aces = 0;
    
    hand.forEach(card => {
      if (card.value === 'A') {
        aces++;
        value += 11;
      } else if (['J', 'Q', 'K'].includes(card.value)) {
        value += 10;
      } else {
        value += parseInt(card.value);
      }
    });
    
    while (value > 21 && aces > 0) {
      value -= 10;
      aces--;
    }
    
    return value;
  };

  const startGame = () => {
    if (betAmount > balance) return;
    
    setBalance(balance - betAmount);
    const deck = createDeck();
    
    const newPlayerHand = [deck[0], deck[2]];
    const newDealerHand = [deck[1], { suit: deck[3].suit, value: deck[3].value, hidden: true }];
    
    setPlayerHand(newPlayerHand);
    setDealerHand(newDealerHand);
    setGameState('playing');
    setGameResult(null);
  };

  const hit = () => {
    const deck = createDeck();
    const newCard = deck[0];
    const newHand = [...playerHand, newCard];
    setPlayerHand(newHand);
    
    if (calculateHandValue(newHand) > 21) {
      setGameState('finished');
      setGameResult('lose');
    }
  };

  const stand = () => {
    let newDealerHand = dealerHand.map(card => ({ ...card, hidden: false }));
    const deck = createDeck();
    let deckIndex = 0;
    
    while (calculateHandValue(newDealerHand) < 17) {
      newDealerHand.push({ suit: deck[deckIndex].suit, value: deck[deckIndex].value, hidden: false });
      deckIndex++;
    }
    
    setDealerHand(newDealerHand);
    
    const playerValue = calculateHandValue(playerHand);
    const dealerValue = calculateHandValue(newDealerHand);
    
    let result: 'win' | 'lose' | 'push';
    if (dealerValue > 21 || playerValue > dealerValue) {
      result = 'win';
      setBalance(balance + betAmount * 2);
    } else if (playerValue === dealerValue) {
      result = 'push';
      setBalance(balance + betAmount);
    } else {
      result = 'lose';
    }
    
    setGameResult(result);
    setGameState('finished');
  };

  const resetGame = () => {
    setGameState('betting');
    setPlayerHand([]);
    setDealerHand([]);
    setGameResult(null);
  };

  const getSuitSymbol = (suit: CardSuit): string => {
    switch (suit) {
      case 'hearts': return '♥️';
      case 'diamonds': return '♦️';
      case 'clubs': return '♣️';
      case 'spades': return '♠️';
    }
  };

  const getSuitColor = (suit: CardSuit): string => {
    return suit === 'hearts' || suit === 'diamonds' ? 'text-red-500' : 'text-gray-800';
  };

  const renderCard = (card: GameCard, index: number) => (
    <div
      key={index}
      className={`w-16 h-24 bg-white rounded-lg border-2 border-gray-300 flex flex-col items-center justify-center text-lg font-bold ${
        card.hidden ? 'bg-blue-600' : ''
      } ${getSuitColor(card.suit)}`}
    >
      {card.hidden ? (
        <div className="text-white">🂠</div>
      ) : (
        <>
          <div>{card.value}</div>
          <div>{getSuitSymbol(card.suit)}</div>
        </>
      )}
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card className="bg-slate-800/50 border-slate-700 p-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-white">Royal Blackjack</h2>
          <Badge variant="outline" className="bg-slate-700">
            {gameState}
          </Badge>
        </div>

        {/* Dealer Hand */}
        <div className="mb-6">
          <h3 className="text-white text-lg mb-2">
            Dealer: {gameState === 'finished' ? calculateHandValue(dealerHand) : '?'}
          </h3>
          <div className="flex gap-2">
            {dealerHand.map((card, index) => renderCard(card, index))}
          </div>
        </div>

        {/* Player Hand */}
        <div className="mb-6">
          <h3 className="text-white text-lg mb-2">
            Player: {calculateHandValue(playerHand)}
          </h3>
          <div className="flex gap-2">
            {playerHand.map((card, index) => renderCard(card, index))}
          </div>
        </div>

        {/* Game Controls */}
        <div className="space-y-4">
          {gameState === 'betting' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-slate-400 mb-2">Bet Amount</label>
                <Input
                  type="number"
                  step="0.00000001"
                  value={betAmount}
                  onChange={(e) => setBetAmount(parseFloat(e.target.value) || 0)}
                  className="bg-slate-700 border-slate-600"
                  placeholder="0.00000000"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <Button variant="outline" onClick={() => setBetAmount(1)}>₿1</Button>
                <Button variant="outline" onClick={() => setBetAmount(10)}>₿10</Button>
                <Button variant="outline" onClick={() => setBetAmount(100)}>₿100</Button>
              </div>
              <Button 
                className="w-full bg-green-600 hover:bg-green-700"
                onClick={startGame}
                disabled={betAmount <= 0 || betAmount > balance}
              >
                Deal Cards
              </Button>
            </div>
          )}

          {gameState === 'playing' && (
            <div className="flex gap-4">
              <Button 
                className="flex-1 bg-blue-600 hover:bg-blue-700"
                onClick={hit}
                disabled={calculateHandValue(playerHand) >= 21}
              >
                Hit
              </Button>
              <Button 
                className="flex-1 bg-red-600 hover:bg-red-700"
                onClick={stand}
              >
                Stand
              </Button>
            </div>
          )}

          {gameState === 'finished' && (
            <div className="space-y-4">
              {gameResult && (
                <div className={`text-center text-xl font-bold ${
                  gameResult === 'win' ? 'text-green-400' : 
                  gameResult === 'lose' ? 'text-red-400' : 'text-yellow-400'
                }`}>
                  {gameResult === 'win' ? 'You Win!' : 
                   gameResult === 'lose' ? 'You Lose!' : 'Push!'}
                </div>
              )}
              <Button 
                className="w-full bg-blue-600 hover:bg-blue-700"
                onClick={resetGame}
              >
                New Game
              </Button>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default RoyalBlackjackGame;
