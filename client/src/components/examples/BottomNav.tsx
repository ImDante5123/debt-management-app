import { useState } from 'react';
import BottomNav from '../BottomNav';

export default function BottomNavExample() {
  const [activeTab, setActiveTab] = useState('debts');

  return (
    <div className="h-screen flex flex-col">
      <div className="flex-1 overflow-auto p-4">
        <p className="text-center text-muted-foreground">
          Active tab: <span className="font-semibold">{activeTab}</span>
        </p>
      </div>
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}
