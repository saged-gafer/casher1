import React from 'react';
import { useApp } from './context/AppContext';
import { SetupWizard } from './components/SetupWizard';
import { LoginScreen } from './components/LoginScreen';
import { Navbar } from './components/Navbar';
import { BottomNav } from './components/BottomNav';
import { ShiftClosingModal } from './components/ShiftClosingModal';
import { EmployeeNoteModal } from './components/EmployeeNoteModal';
import { ReceiptModal } from './components/ReceiptModal';
import { InventoryTab } from './tabs/InventoryTab';
import { SalesAnalyticsTab } from './tabs/SalesAnalyticsTab';
import { ProfitLossTab } from './tabs/ProfitLossTab';
import { POSTab } from './tabs/POSTab';
import { HRSettingsTab } from './tabs/HRSettingsTab';
import { ShippingTab } from './tabs/ShippingTab';

export const AppContent: React.FC = () => {
  const { settings, currentUser, currentTab } = useApp();

  // 1. Initial Setup Screen if no manager / settings exist
  if (!settings || !settings.initialSetupDone) {
    return <SetupWizard />;
  }

  // 2. Authentication Login Screen if not logged in
  if (!currentUser) {
    return <LoginScreen />;
  }

  // 3. Role-Based View Render
  const isManager = currentUser.role === 'manager';

  const renderCurrentTab = () => {
    // Employees are restricted ONLY to POS
    if (!isManager) {
      return <POSTab />;
    }

    switch (currentTab) {
      case 'inventory':
        return <InventoryTab />;
      case 'sales':
        return <SalesAnalyticsTab />;
      case 'profit_loss':
        return <ProfitLossTab />;
      case 'pos':
        return <POSTab />;
      case 'shipping':
        return <ShippingTab />;
      case 'hr':
        return <HRSettingsTab />;
      default:
        return <POSTab />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col selection:bg-emerald-500 selection:text-white">
      {/* Top Header */}
      <Navbar />

      {/* Main Content Area */}
      <main className="flex-1">
        {renderCurrentTab()}
      </main>

      {/* Mobile-first Bottom Navigation Bar */}
      <BottomNav />

      {/* Common System Modals */}
      <ShiftClosingModal />
      <EmployeeNoteModal />
      <ReceiptModal />
    </div>
  );
};

export const App: React.FC = () => {
  return <AppContent />;
};

export default App;
