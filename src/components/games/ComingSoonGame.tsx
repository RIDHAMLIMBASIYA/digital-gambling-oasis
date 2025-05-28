
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Clock, Gamepad2 } from 'lucide-react';

interface ComingSoonGameProps {
  gameName: string;
  gameIcon: string;
  onBack: () => void;
}

const ComingSoonGame = ({ gameName, gameIcon, onBack }: ComingSoonGameProps) => {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card className="bg-slate-800/50 border-slate-700 p-8 text-center">
        <div className="mb-6">
          <div className="text-6xl mb-4">{gameIcon}</div>
          <h2 className="text-3xl font-bold text-white mb-2">{gameName}</h2>
          <div className="flex items-center justify-center gap-2 text-slate-400">
            <Clock className="w-5 h-5" />
            <span>Coming Soon</span>
          </div>
        </div>
        
        <div className="space-y-4">
          <div className="bg-slate-700/50 rounded-lg p-6">
            <div className="flex items-center justify-center gap-2 mb-3">
              <Gamepad2 className="w-5 h-5 text-blue-400" />
              <span className="text-white font-medium">Game in Development</span>
            </div>
            <p className="text-slate-400 text-sm">
              Our team is working hard to bring you the most exciting gaming experience. 
              This game will be available soon with amazing features and royal-level entertainment!
            </p>
          </div>
          
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="bg-slate-700/30 rounded-lg p-3">
              <div className="text-green-400 font-bold">✓</div>
              <div className="text-xs text-slate-400">Designed</div>
            </div>
            <div className="bg-slate-700/30 rounded-lg p-3">
              <div className="text-yellow-400 font-bold">⚡</div>
              <div className="text-xs text-slate-400">In Progress</div>
            </div>
            <div className="bg-slate-700/30 rounded-lg p-3">
              <div className="text-blue-400 font-bold">🎮</div>
              <div className="text-xs text-slate-400">Soon</div>
            </div>
          </div>
          
          <Button 
            onClick={onBack}
            className="w-full bg-blue-600 hover:bg-blue-700 flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Lobby
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default ComingSoonGame;
