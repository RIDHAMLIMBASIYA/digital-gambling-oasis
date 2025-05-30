
import { useState, useEffect } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { CheckCircle, Mail, MessageCircle } from 'lucide-react';

interface WithdrawalConfirmationProps {
  isOpen: boolean;
  onClose: () => void;
  amount: number;
  phoneNumber: string; // Keep this name for compatibility, but it will contain email
}

const WithdrawalConfirmation = ({ isOpen, onClose, amount, phoneNumber }: WithdrawalConfirmationProps) => {
  const [currentStep, setCurrentStep] = useState(0);
  
  const playSound = (type: 'message' | 'success') => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      switch (type) {
        case 'message':
          oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
          oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1);
          break;
        case 'success':
          oscillator.frequency.setValueAtTime(1000, audioContext.currentTime);
          oscillator.frequency.setValueAtTime(1200, audioContext.currentTime + 0.2);
          break;
      }
      
      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.3);
    } catch (error) {
      console.log('Audio not supported');
    }
  };
  
  const messages = [
    {
      time: "2:45 PM",
      text: `🏦 Withdrawal Request Confirmed\n₿ ${amount.toFixed(2)} is being processed`,
      sender: "RoyalStake Bank"
    },
    {
      time: "2:45 PM", 
      text: "📧 Email verification sent to your address",
      sender: "RoyalStake Bank"
    },
    {
      time: "2:46 PM",
      text: `💸 Your withdrawal of ₿ ${amount.toFixed(2)} has been approved!\n\n🎉 Funds are on their way to your bank account`,
      sender: "RoyalStake Bank"
    },
    {
      time: "2:46 PM",
      text: "🕐 Processing time: 1-3 business days\n📧 You'll receive an email confirmation shortly",
      sender: "RoyalStake Bank"
    }
  ];

  useEffect(() => {
    if (isOpen) {
      setCurrentStep(0);
      const interval = setInterval(() => {
        setCurrentStep(prev => {
          const nextStep = prev + 1;
          if (nextStep <= messages.length - 1) {
            playSound('message');
            if (nextStep === messages.length - 1) {
              setTimeout(() => playSound('success'), 500);
            }
            return nextStep;
          } else {
            clearInterval(interval);
            return prev;
          }
        });
      }, 1500);
      return () => clearInterval(interval);
    }
  }, [isOpen]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-slate-800 border-slate-700">
        <div className="space-y-6 p-4">
          {/* Header */}
          <div className="flex items-center justify-between bg-green-600 -m-4 mb-4 p-4 rounded-t-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                <Mail className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <div className="text-white font-medium">RoyalStake Bank</div>
                <div className="text-green-100 text-sm">Online</div>
              </div>
            </div>
            <MessageCircle className="w-6 h-6 text-white" />
          </div>

          {/* Email Display */}
          <div className="bg-slate-700/50 rounded-lg p-3 text-center">
            <div className="text-slate-400 text-sm">Email sent to:</div>
            <div className="text-white font-mono text-lg">{phoneNumber}</div>
          </div>

          {/* Messages */}
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {messages.slice(0, currentStep + 1).map((message, index) => (
              <div key={index} className="flex justify-start animate-fade-in">
                <div className="max-w-xs">
                  <div className="bg-slate-700 rounded-lg rounded-bl-sm p-3 text-white text-sm shadow-lg">
                    <div className="whitespace-pre-line">{message.text}</div>
                  </div>
                  <div className="text-xs text-slate-400 mt-1 px-1 flex items-center gap-1">
                    <span>{message.time}</span>
                    <CheckCircle className="w-3 h-3 text-blue-400" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Success Indicator */}
          {currentStep >= messages.length - 1 && (
            <div className="text-center animate-scale-in">
              <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-3 animate-pulse">
                <CheckCircle className="w-8 h-8 text-white" />
              </div>
              <div className="text-green-400 font-bold text-lg">Withdrawal Complete!</div>
              <div className="text-slate-400 text-sm mt-1">
                Check your bank account in 1-3 business days
              </div>
            </div>
          )}

          {/* Action Button */}
          <Button 
            onClick={onClose} 
            className="w-full bg-green-600 hover:bg-green-700 transition-all"
            disabled={currentStep < messages.length - 1}
          >
            {currentStep < messages.length - 1 ? 'Processing...' : 'Done'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default WithdrawalConfirmation;
