
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import { Wallet, TrendingUp, DollarSign, Calendar } from 'lucide-react';

interface WalletModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const WalletModal: React.FC<WalletModalProps> = ({ isOpen, onClose }) => {
  const { balance, setBalance } = useAuth();
  const [depositAmount, setDepositAmount] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [loanAmount, setLoanAmount] = useState('');

  const handleDeposit = () => {
    const amount = parseFloat(depositAmount);
    if (amount > 0) {
      setBalance(balance + amount);
      setDepositAmount('');
      toast({
        title: 'Deposit Successful',
        description: `₿ ${amount.toFixed(8)} has been added to your account.`,
      });
    }
  };

  const handleWithdraw = () => {
    const amount = parseFloat(withdrawAmount);
    if (amount > 0 && amount <= balance) {
      setBalance(balance - amount);
      setWithdrawAmount('');
      toast({
        title: 'Withdrawal Successful',
        description: `₿ ${amount.toFixed(8)} has been withdrawn from your account.`,
      });
    } else {
      toast({
        title: 'Withdrawal Failed',
        description: 'Insufficient balance or invalid amount.',
        variant: 'destructive',
      });
    }
  };

  const handleLoan = () => {
    const amount = parseFloat(loanAmount);
    if (amount > 0 && amount <= 5000) { // Max loan of 5000
      setBalance(balance + amount);
      setLoanAmount('');
      toast({
        title: 'Loan Approved',
        description: `₿ ${amount.toFixed(8)} loan has been added to your account. Interest rate: 5% daily.`,
      });
    } else {
      toast({
        title: 'Loan Rejected',
        description: 'Invalid amount or exceeds maximum loan limit (5000).',
        variant: 'destructive',
      });
    }
  };

  const claimDailyInterest = () => {
    const interest = balance * 0.01; // 1% daily interest
    setBalance(balance + interest);
    toast({
      title: 'Daily Interest Claimed',
      description: `₿ ${interest.toFixed(8)} interest has been added to your account.`,
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl bg-slate-800 border-slate-700">
        <DialogHeader>
          <DialogTitle className="text-white flex items-center gap-2">
            <Wallet className="w-5 h-5" />
            Wallet & Banking
          </DialogTitle>
        </DialogHeader>
        
        <div className="mb-6">
          <Card className="bg-slate-700/50 border-slate-600 p-4">
            <div className="text-center">
              <div className="text-sm text-slate-400 mb-1">Current Balance</div>
              <div className="text-3xl font-bold text-white">₿ {balance.toFixed(8)}</div>
            </div>
          </Card>
        </div>

        <Tabs defaultValue="deposit" className="w-full">
          <TabsList className="grid w-full grid-cols-4 bg-slate-700">
            <TabsTrigger value="deposit" className="text-white">Deposit</TabsTrigger>
            <TabsTrigger value="withdraw" className="text-white">Withdraw</TabsTrigger>
            <TabsTrigger value="banking" className="text-white">Banking</TabsTrigger>
            <TabsTrigger value="loans" className="text-white">Loans</TabsTrigger>
          </TabsList>
          
          <TabsContent value="deposit" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="deposit" className="text-white">Deposit Amount</Label>
              <Input
                id="deposit"
                type="number"
                step="0.00000001"
                value={depositAmount}
                onChange={(e) => setDepositAmount(e.target.value)}
                className="bg-slate-700 border-slate-600 text-white"
                placeholder="0.00000000"
              />
            </div>
            <Button onClick={handleDeposit} className="w-full bg-green-600 hover:bg-green-700">
              Deposit Funds
            </Button>
          </TabsContent>
          
          <TabsContent value="withdraw" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="withdraw" className="text-white">Withdraw Amount</Label>
              <Input
                id="withdraw"
                type="number"
                step="0.00000001"
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                className="bg-slate-700 border-slate-600 text-white"
                placeholder="0.00000000"
              />
            </div>
            <Button onClick={handleWithdraw} className="w-full bg-red-600 hover:bg-red-700">
              Withdraw Funds
            </Button>
          </TabsContent>
          
          <TabsContent value="banking" className="space-y-4">
            <Card className="bg-slate-700/50 border-slate-600 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-green-400" />
                  <div>
                    <div className="text-white font-medium">Daily Interest</div>
                    <div className="text-sm text-slate-400">Earn 1% daily on your balance</div>
                  </div>
                </div>
                <Button onClick={claimDailyInterest} className="bg-blue-600 hover:bg-blue-700">
                  Claim Interest
                </Button>
              </div>
            </Card>
            
            <Card className="bg-slate-700/50 border-slate-600 p-4">
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="w-5 h-5 text-blue-400" />
                <div className="text-white font-medium">Savings Account</div>
              </div>
              <div className="text-sm text-slate-400 mb-3">
                Lock your funds for higher returns
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" className="border-slate-600 text-white">
                  7 Days (2% APY)
                </Button>
                <Button variant="outline" className="border-slate-600 text-white">
                  30 Days (5% APY)
                </Button>
              </div>
            </Card>
          </TabsContent>
          
          <TabsContent value="loans" className="space-y-4">
            <Card className="bg-slate-700/50 border-slate-600 p-4">
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="w-5 h-5 text-yellow-400" />
                <div className="text-white font-medium">Quick Loan</div>
              </div>
              <div className="text-sm text-slate-400 mb-3">
                Get instant loans up to 5,000 credits
              </div>
              <div className="space-y-2">
                <Label htmlFor="loan" className="text-white">Loan Amount</Label>
                <Input
                  id="loan"
                  type="number"
                  step="0.00000001"
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(e.target.value)}
                  className="bg-slate-700 border-slate-600 text-white"
                  placeholder="0.00000000"
                  max="5000"
                />
              </div>
              <div className="text-xs text-slate-400 mb-3">
                Interest: 5% daily • Max: 5,000 credits
              </div>
              <Button onClick={handleLoan} className="w-full bg-yellow-600 hover:bg-yellow-700">
                Apply for Loan
              </Button>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default WalletModal;
