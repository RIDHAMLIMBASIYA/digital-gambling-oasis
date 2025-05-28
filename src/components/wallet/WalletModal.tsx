import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { Wallet, TrendingUp, DollarSign, Calendar, CreditCard } from 'lucide-react';
import PaymentConfirmation from './PaymentConfirmation';
import { toast } from 'sonner';

interface WalletModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const WalletModal: React.FC<WalletModalProps> = ({ isOpen, onClose }) => {
  const { balance, setBalance } = useAuth();
  const [depositAmount, setDepositAmount] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [loanAmount, setLoanAmount] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [confirmationType, setConfirmationType] = useState<'deposit' | 'withdraw'>('deposit');
  const [confirmedAmount, setConfirmedAmount] = useState(0);

  const handleDeposit = async () => {
    const amount = parseFloat(depositAmount);
    if (amount <= 0) {
      toast.error('Please enter a valid deposit amount.');
      return;
    }

    setIsProcessing(true);
    
    // Simulate processing delay
    setTimeout(() => {
      setBalance(balance + amount);
      setConfirmedAmount(amount);
      setConfirmationType('deposit');
      setDepositAmount('');
      setIsProcessing(false);
      setShowConfirmation(true);
    }, 1500);
  };

  const handleWithdraw = async () => {
    const amount = parseFloat(withdrawAmount);
    if (amount <= 0) {
      toast.error('Please enter a valid withdrawal amount.');
      return;
    }

    if (amount > balance) {
      toast.error('You do not have enough balance for this withdrawal.');
      return;
    }

    setIsProcessing(true);
    
    // Simulate processing delay
    setTimeout(() => {
      setBalance(balance - amount);
      setConfirmedAmount(amount);
      setConfirmationType('withdraw');
      setWithdrawAmount('');
      setIsProcessing(false);
      setShowConfirmation(true);
    }, 1500);
  };

  const handleLoan = async () => {
    const amount = parseFloat(loanAmount);
    if (amount <= 0 || amount > 5000) {
      toast.error('Loan amount must be between 0.00000001 and 5000.');
      return;
    }

    setIsProcessing(true);
    
    // Simulate processing delay
    setTimeout(() => {
      setBalance(balance + amount);
      setLoanAmount('');
      setIsProcessing(false);
      toast.success(`₿ ${amount.toFixed(8)} loan has been added to your account. Interest rate: 5% daily.`);
    }, 2000);
  };

  const claimDailyInterest = async () => {
    if (balance <= 0) {
      toast.error('You need a positive balance to earn interest.');
      return;
    }

    setIsProcessing(true);
    
    // Simulate processing delay
    setTimeout(() => {
      const interest = balance * 0.01; // 1% daily interest
      setBalance(balance + interest);
      setIsProcessing(false);
      toast.success(`₿ ${interest.toFixed(8)} interest has been added to your account.`);
    }, 1000);
  };

  const quickDeposit = (amount: number) => {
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
                <div className="text-3xl font-bold">₿ {balance.toFixed(8)}</div>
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
                    step="0.00000001"
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    className="bg-slate-700 border-slate-600 text-white mt-2"
                    placeholder="0.00000000"
                    disabled={isProcessing}
                  />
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
                  disabled={isProcessing || !depositAmount || parseFloat(depositAmount) <= 0}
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
                    step="0.00000001"
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    className="bg-slate-700 border-slate-600 text-white mt-2"
                    placeholder="0.00000000"
                    disabled={isProcessing}
                  />
                </div>
                
                <div className="text-xs text-slate-400">
                  Available balance: ₿ {balance.toFixed(8)}
                </div>
                
                <Card className="bg-slate-700/50 border-slate-600 p-4">
                  <div className="text-sm text-white mb-2">Withdrawal Info</div>
                  <div className="text-xs text-slate-400 space-y-1">
                    <div>• Processing time: 1-3 business days</div>
                    <div>• Minimum withdrawal: ₿ 0.001</div>
                    <div>• Network fee: ₿ 0.0005</div>
                  </div>
                </Card>
                
                <Button 
                  onClick={handleWithdraw} 
                  className="w-full bg-red-600 hover:bg-red-700"
                  disabled={isProcessing || !withdrawAmount || parseFloat(withdrawAmount) <= 0}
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
                  Get instant loans up to ₿5,000 with competitive rates
                </div>
                
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="loan" className="text-white">Loan Amount</Label>
                    <Input
                      id="loan"
                      type="number"
                      step="0.00000001"
                      value={loanAmount}
                      onChange={(e) => setLoanAmount(e.target.value)}
                      className="bg-slate-700 border-slate-600 text-white mt-2"
                      placeholder="0.00000000"
                      max="5000"
                      disabled={isProcessing}
                    />
                  </div>
                  
                  <div className="bg-yellow-600/20 border border-yellow-600/50 rounded-lg p-3">
                    <div className="text-yellow-400 text-sm font-medium mb-1">Loan Terms</div>
                    <div className="text-xs text-yellow-200 space-y-1">
                      <div>• Interest Rate: 5% daily</div>
                      <div>• Maximum Amount: ₿5,000</div>
                      <div>• Instant Approval</div>
                      <div>• Flexible Repayment</div>
                    </div>
                  </div>
                  
                  <Button 
                    onClick={handleLoan} 
                    className="w-full bg-yellow-600 hover:bg-yellow-700"
                    disabled={isProcessing || !loanAmount || parseFloat(loanAmount) <= 0}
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
    </>
  );
};

export default WalletModal;
