import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { Wallet, TrendingUp, DollarSign, Calendar, CreditCard, Mail } from 'lucide-react';
import PaymentConfirmation from './PaymentConfirmation';
import WithdrawalConfirmation from './WithdrawalConfirmation';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

interface WalletModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const WalletModal: React.FC<WalletModalProps> = ({ isOpen, onClose }) => {
  const { balance, setBalance } = useAuth();
  const [depositAmount, setDepositAmount] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [loanAmount, setLoanAmount] = useState('');
  const [email, setEmail] = useState('');
  const [depositEmail, setDepositEmail] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [showWithdrawalConfirmation, setShowWithdrawalConfirmation] = useState(false);
  const [confirmationType, setConfirmationType] = useState<'deposit' | 'withdraw'>('deposit');
  const [confirmedAmount, setConfirmedAmount] = useState(0);

  const formatMoney = (amount: number): string => {
    return amount.toFixed(2);
  };

  const playSound = (type: 'success' | 'error' | 'click') => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      switch (type) {
        case 'success':
          oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
          oscillator.frequency.setValueAtTime(1000, audioContext.currentTime + 0.1);
          break;
        case 'error':
          oscillator.frequency.setValueAtTime(300, audioContext.currentTime);
          oscillator.frequency.setValueAtTime(200, audioContext.currentTime + 0.1);
          break;
        case 'click':
          oscillator.frequency.setValueAtTime(600, audioContext.currentTime);
          break;
      }
      
      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.2);
    } catch (error) {
      console.log('Audio not supported');
    }
  };

  const sendEmail = async (type: 'deposit' | 'withdrawal', amount: number, emailAddress: string) => {
    try {
      const { data, error } = await supabase.functions.invoke('send-wallet-email', {
        body: {
          email: emailAddress,
          type: type,
          amount: amount
        }
      });

      if (error) {
        console.error('Email sending error:', error);
        toast.error('Failed to send confirmation email');
      } else {
        console.log('Email sent successfully:', data);
        toast.success(`📧 Confirmation email sent to ${emailAddress}`);
      }
    } catch (error) {
      console.error('Email function error:', error);
      toast.error('Email service unavailable');
    }
  };

  const handleDeposit = async () => {
    const amount = parseFloat(depositAmount);
    if (amount <= 0) {
      playSound('error');
      toast.error('Please enter a valid deposit amount.');
      return;
    }

    if (!depositEmail) {
      playSound('error');
      toast.error('Please enter your email address for deposit confirmation.');
      return;
    }

    playSound('click');
    setIsProcessing(true);
    
    setTimeout(async () => {
      setBalance(parseFloat(formatMoney(balance + amount)));
      setConfirmedAmount(amount);
      setConfirmationType('deposit');
      setDepositAmount('');
      setIsProcessing(false);
      setShowConfirmation(true);
      playSound('success');
      
      // Send congratulatory email
      await sendEmail('deposit', amount, depositEmail);
    }, 1500);
  };

  const handleWithdraw = async () => {
    const amount = parseFloat(withdrawAmount);
    if (amount <= 0) {
      playSound('error');
      toast.error('Please enter a valid withdrawal amount.');
      return;
    }

    if (amount > balance) {
      playSound('error');
      toast.error('You do not have enough balance for this withdrawal.');
      return;
    }

    if (!email) {
      playSound('error');
      toast.error('Please enter your email address for withdrawal confirmation.');
      return;
    }

    playSound('click');
    setIsProcessing(true);
    
    setTimeout(async () => {
      setBalance(parseFloat(formatMoney(balance - amount)));
      setConfirmedAmount(amount);
      setConfirmationType('withdraw');
      setWithdrawAmount('');
      setIsProcessing(false);
      setShowWithdrawalConfirmation(true);
      playSound('success');
      
      // Send congratulatory email
      await sendEmail('withdrawal', amount, email);
    }, 1500);
  };

  const handleLoan = async () => {
    const amount = parseFloat(loanAmount);
    const maxLoan = balance > 0 ? balance * 2 : 10; // Max loan is 2x balance or minimum ₿10
    
    if (amount <= 0 || amount > maxLoan) {
      playSound('error');
      toast.error(`Loan amount must be between 0.01 and ${formatMoney(maxLoan)}.`);
      return;
    }

    playSound('click');
    setIsProcessing(true);
    
    setTimeout(() => {
      setBalance(parseFloat(formatMoney(balance + amount)));
      setLoanAmount('');
      setIsProcessing(false);
      playSound('success');
      toast.success(`₿ ${formatMoney(amount)} loan has been added to your account. Interest rate: 5% daily.`);
    }, 2000);
  };

  const claimDailyInterest = async () => {
    if (balance <= 0) {
      playSound('error');
      toast.error('You need a positive balance to earn interest.');
      return;
    }

    playSound('click');
    setIsProcessing(true);
    
    setTimeout(() => {
      const interest = balance * 0.01;
      setBalance(parseFloat(formatMoney(balance + interest)));
      setIsProcessing(false);
      playSound('success');
      toast.success(`₿ ${formatMoney(interest)} interest has been added to your account.`);
    }, 1000);
  };

  const quickDeposit = (amount: number) => {
    playSound('click');
    setDepositAmount(amount.toString());
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-2xl bg-slate-800 border-slate-700 max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Wallet className="w-5 h-5" />
              Royal Wallet & Banking
            </DialogTitle>
          </DialogHeader>
          
          <div className="mb-6">
            <Card className="bg-gradient-to-r from-blue-600 to-purple-600 border-0 p-6">
              <div className="text-center text-white">
                <div className="text-sm opacity-80 mb-1">Current Balance</div>
                <div className="text-3xl font-bold">₿ {formatMoney(balance)}</div>
                <div className="text-sm opacity-80 mt-2">
                  ≈ ${(balance * 50000).toLocaleString()} USD
                </div>
              </div>
            </Card>
          </div>

          <Tabs defaultValue="deposit" className="w-full">
            <TabsList className="grid w-full grid-cols-4 bg-slate-700">
              <TabsTrigger value="deposit" className="text-white data-[state=active]:bg-slate-600">
                Deposit
              </TabsTrigger>
              <TabsTrigger value="withdraw" className="text-white data-[state=active]:bg-slate-600">
                Withdraw
              </TabsTrigger>
              <TabsTrigger value="banking" className="text-white data-[state=active]:bg-slate-600">
                Banking
              </TabsTrigger>
              <TabsTrigger value="loans" className="text-white data-[state=active]:bg-slate-600">
                Loans
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="deposit" className="space-y-4 mt-6">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="deposit" className="text-white">Deposit Amount</Label>
                  <Input
                    id="deposit"
                    type="number"
                    step="0.01"
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    className="bg-slate-700 border-slate-600 text-white mt-2"
                    placeholder="0.00"
                    disabled={isProcessing}
                  />
                </div>

                <div>
                  <Label htmlFor="depositEmail" className="text-white">Email Address</Label>
                  <div className="flex mt-2">
                    <Mail className="w-4 h-4 mt-3 mr-2 text-slate-400" />
                    <Input
                      id="depositEmail"
                      type="email"
                      value={depositEmail}
                      onChange={(e) => setDepositEmail(e.target.value)}
                      className="bg-slate-700 border-slate-600 text-white"
                      placeholder="your@email.com"
                      disabled={isProcessing}
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-2">
                  <Button 
                    variant="outline" 
                    onClick={() => quickDeposit(10)}
                    className="border-slate-600 text-white hover:bg-slate-700"
                  >
                    ₿10
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => quickDeposit(100)}
                    className="border-slate-600 text-white hover:bg-slate-700"
                  >
                    ₿100
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => quickDeposit(1000)}
                    className="border-slate-600 text-white hover:bg-slate-700"
                  >
                    ₿1000
                  </Button>
                </div>
                
                <Card className="bg-slate-700/50 border-slate-600 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <CreditCard className="w-4 h-4 text-blue-400" />
                    <span className="text-white text-sm font-medium">Payment Methods</span>
                  </div>
                  <div className="text-xs text-slate-400">
                    • Credit/Debit Cards • Bank Transfer • Crypto Wallets
                  </div>
                </Card>
                
                <Button 
                  onClick={handleDeposit} 
                  className="w-full bg-green-600 hover:bg-green-700"
                  disabled={isProcessing || !depositAmount || parseFloat(depositAmount) <= 0 || !depositEmail}
                >
                  {isProcessing ? 'Processing...' : 'Deposit Funds'}
                </Button>
              </div>
            </TabsContent>
            
            <TabsContent value="withdraw" className="space-y-4 mt-6">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="withdraw" className="text-white">Withdraw Amount</Label>
                  <Input
                    id="withdraw"
                    type="number"
                    step="0.01"
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    className="bg-slate-700 border-slate-600 text-white mt-2"
                    placeholder="0.00"
                    disabled={isProcessing}
                  />
                </div>
                
                <div>
                  <Label htmlFor="email" className="text-white">Email Address</Label>
                  <div className="flex mt-2">
                    <Mail className="w-4 h-4 mt-3 mr-2 text-slate-400" />
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="bg-slate-700 border-slate-600 text-white"
                      placeholder="your@email.com"
                      disabled={isProcessing}
                    />
                  </div>
                </div>
                
                <div className="text-xs text-slate-400">
                  Available balance: ₿ {formatMoney(balance)}
                </div>
                
                <Card className="bg-slate-700/50 border-slate-600 p-4">
                  <div className="text-sm text-white mb-2">Withdrawal Info</div>
                  <div className="text-xs text-slate-400 space-y-1">
                    <div>• Processing time: 1-3 business days</div>
                    <div>• Minimum withdrawal: ₿ 1.00</div>
                    <div>• Network fee: ₿ 0.50</div>
                  </div>
                </Card>
                
                <Button 
                  onClick={handleWithdraw} 
                  className="w-full bg-red-600 hover:bg-red-700"
                  disabled={isProcessing || !withdrawAmount || parseFloat(withdrawAmount) <= 0 || !email}
                >
                  {isProcessing ? 'Processing...' : 'Withdraw Funds'}
                </Button>
              </div>
            </TabsContent>
            
            <TabsContent value="banking" className="space-y-4 mt-6">
              <Card className="bg-slate-700/50 border-slate-600 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-green-400" />
                    <div>
                      <div className="text-white font-medium">Daily Interest</div>
                      <div className="text-sm text-slate-400">Earn 1% daily on your balance</div>
                    </div>
                  </div>
                  <Button 
                    onClick={claimDailyInterest} 
                    className="bg-blue-600 hover:bg-blue-700"
                    disabled={isProcessing || balance <= 0}
                  >
                    {isProcessing ? 'Claiming...' : 'Claim Interest'}
                  </Button>
                </div>
              </Card>
              
              <Card className="bg-slate-700/50 border-slate-600 p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Calendar className="w-5 h-5 text-blue-400" />
                  <div className="text-white font-medium">Savings Plans</div>
                </div>
                <div className="text-sm text-slate-400 mb-4">
                  Lock your funds for guaranteed returns
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Card className="bg-slate-600/50 p-3 border-slate-500">
                    <div className="text-center">
                      <div className="text-white font-medium">7 Days</div>
                      <div className="text-green-400 text-lg font-bold">2% APY</div>
                      <Button size="sm" className="mt-2 w-full">
                        Start Plan
                      </Button>
                    </div>
                  </Card>
                  <Card className="bg-slate-600/50 p-3 border-slate-500">
                    <div className="text-center">
                      <div className="text-white font-medium">30 Days</div>
                      <div className="text-green-400 text-lg font-bold">5% APY</div>
                      <Button size="sm" className="mt-2 w-full">
                        Start Plan
                      </Button>
                    </div>
                  </Card>
                </div>
              </Card>
            </TabsContent>
            
            <TabsContent value="loans" className="space-y-4 mt-6">
              <Card className="bg-slate-700/50 border-slate-600 p-4">
                <div className="flex items-center gap-2 mb-3">
                  <DollarSign className="w-5 h-5 text-yellow-400" />
                  <div className="text-white font-medium">Quick Loan</div>
                </div>
                <div className="text-sm text-slate-400 mb-4">
                  Get instant loans up to ₿{formatMoney(balance > 0 ? balance * 2 : 10)} with competitive rates
                </div>
                
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="loan" className="text-white">Loan Amount</Label>
                    <Input
                      id="loan"
                      type="number"
                      step="0.01"
                      value={loanAmount}
                      onChange={(e) => setLoanAmount(e.target.value)}
                      className="bg-slate-700 border-slate-600 text-white mt-2"
                      placeholder="0.00"
                      max={balance > 0 ? balance * 2 : 10}
                      disabled={isProcessing}
                    />
                  </div>
                  
                  <div className="bg-yellow-600/20 border border-yellow-600/50 rounded-lg p-3">
                    <div className="text-yellow-400 text-sm font-medium mb-1">Loan Terms</div>
                    <div className="text-xs text-yellow-200 space-y-1">
                      <div>• Interest Rate: 5% daily</div>
                      <div>• Maximum Amount: ₿{formatMoney(balance > 0 ? balance * 2 : 10)}</div>
                      <div>• Instant Approval</div>
                      <div>• Flexible Repayment</div>
                    </div>
                  </div>
                  
                  <Button 
                    onClick={handleLoan} 
                    className="w-full bg-yellow-600 hover:bg-yellow-700"
                    disabled={isProcessing || !loanAmount || parseFloat(loanAmount) <= 0 || parseFloat(loanAmount) > (balance > 0 ? balance * 2 : 10)}
                  >
                    {isProcessing ? 'Processing...' : 'Apply for Loan'}
                  </Button>
                </div>
              </Card>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      <PaymentConfirmation
        isOpen={showConfirmation}
        onClose={() => setShowConfirmation(false)}
        amount={confirmedAmount}
        type={confirmationType}
      />
      
      <WithdrawalConfirmation
        isOpen={showWithdrawalConfirmation}
        onClose={() => setShowWithdrawalConfirmation(false)}
        amount={confirmedAmount}
        phoneNumber={email}
      />
    </>
  );
};

export default WalletModal;
