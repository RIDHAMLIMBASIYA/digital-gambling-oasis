
import { useState, useEffect } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { CheckCircle, Sparkles, CreditCard, Banknote } from 'lucide-react';

interface PaymentConfirmationProps {
  isOpen: boolean;
  onClose: () => void;
  amount: number;
  type: 'deposit' | 'withdraw';
}

const PaymentConfirmation = ({ isOpen, onClose, amount, type }: PaymentConfirmationProps) => {
  const [currentMessage, setCurrentMessage] = useState(0);
  
  const funnyMessages = {
    deposit: [
      "🎉 Cha-ching! Your coins are now partying in your wallet!",
      "💰 Money has been teleported successfully! No animals were harmed in this transfer.",
      "🚀 Your deposit just landed faster than a pizza delivery!",
      "✨ Abracadabra! Your balance just got magically bigger!",
      "🎪 Ladies and gentlemen, witness the amazing disappearing money trick... wait, it appeared in your account!",
      "🌟 Your money just completed its journey through the internet tubes!"
    ],
    withdraw: [
      "🏦 Your money is now doing the happy dance towards your bank account!",
      "💸 Withdrawal successful! Your bank account is about to get a pleasant surprise!",
      "🎭 Your funds have left the building... and entered your bank account like Elvis!",
      "🚁 Money helicopter deployed! Check your bank account for incoming cash drops!",
      "🎬 And... ACTION! Your withdrawal is now starring in your bank statement!",
      "🎪 The great money escape has been completed! Check your bank account, Watson!"
    ]
  };

  useEffect(() => {
    if (isOpen) {
      const interval = setInterval(() => {
        setCurrentMessage(prev => (prev + 1) % funnyMessages[type].length);
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [isOpen, type]);

  const messages = funnyMessages[type];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-slate-800 border-slate-700 text-center">
        <div className="space-y-6 p-6">
          {/* Animated Success Icon */}
          <div className="relative mx-auto w-20 h-20">
            <div className="absolute inset-0 bg-green-500 rounded-full animate-ping opacity-20"></div>
            <div className="relative w-20 h-20 bg-green-500 rounded-full flex items-center justify-center">
              <CheckCircle className="w-10 h-10 text-white" />
            </div>
          </div>

          {/* Title */}
          <div>
            <h2 className="text-2xl font-bold text-white mb-2 flex items-center justify-center gap-2">
              <Sparkles className="w-6 h-6 text-yellow-400" />
              {type === 'deposit' ? 'Deposit' : 'Withdrawal'} Complete!
              <Sparkles className="w-6 h-6 text-yellow-400" />
            </h2>
            <div className="text-3xl font-bold text-green-400 mb-4">
              ₿ {amount.toFixed(8)}
            </div>
          </div>

          {/* Funny Message */}
          <div className="bg-slate-700/50 rounded-lg p-4 min-h-[60px] flex items-center justify-center">
            <p className="text-white text-sm font-medium animate-pulse">
              {messages[currentMessage]}
            </p>
          </div>

          {/* Bank Account Reminder */}
          {type === 'withdraw' && (
            <div className="bg-blue-600/20 border border-blue-600/50 rounded-lg p-4 flex items-center gap-3">
              {Math.random() > 0.5 ? (
                <CreditCard className="w-8 h-8 text-blue-400" />
              ) : (
                <Banknote className="w-8 h-8 text-blue-400" />
              )}
              <div className="text-left">
                <div className="text-blue-400 font-medium text-sm">Check Your Bank Account</div>
                <div className="text-blue-200 text-xs">
                  Processing time: 1-3 business days (unless your bank is on vacation 🏖️)
                </div>
              </div>
            </div>
          )}

          {/* Action Button */}
          <Button 
            onClick={onClose} 
            className="w-full bg-green-600 hover:bg-green-700 font-medium"
          >
            {type === 'deposit' ? 'Start Playing!' : 'Got It!'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PaymentConfirmation;
