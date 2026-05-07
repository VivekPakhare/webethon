import { cloneElement } from 'react';
import {
  createBrowserRouter, RouterProvider, useOutlet, useLocation,
} from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from './context/ThemeContext';
import { TradingProvider, useTrading } from './context/TradingContext';
import { AlertProvider } from './context/AlertContext';
import usePriceSimulator from './hooks/usePriceSimulator';
import Sidebar from './components/layout/Sidebar';
import Navbar from './components/layout/Navbar';
import BottomNav from './components/layout/BottomNav';
import Dashboard from './pages/Dashboard';
import AssetDetail from './pages/AssetDetail';
import Portfolio from './pages/Portfolio';
import Orders from './pages/Orders';
import Settings from './pages/Settings';
import Alerts from './pages/Alerts';

/* ===== Animated Outlet with page transitions ===== */
function AnimatedOutlet() {
  const location = useLocation();
  const element = useOutlet();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        transition={{
          duration: 0.25,
          ease: [0.25, 0.46, 0.45, 0.94],
        }}
        className="h-full"
      >
        {element && cloneElement(element, { key: location.pathname })}
      </motion.div>
    </AnimatePresence>
  );
}

/* ===== App Shell ===== */
function AppShell() {
  const { state, dispatch } = useTrading();
  usePriceSimulator(dispatch, state.prices);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-surface-dark">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar />
        <main className="flex-1 overflow-y-auto">
          <AnimatedOutlet />
        </main>
        <BottomNav />
      </div>
      <Toaster
        position="top-right"
        gutter={8}
        toastOptions={{
          duration: 3500,
          style: {
            background: '#1e293b',
            color: '#f1f5f9',
            border: '1px solid #334155',
            borderRadius: '16px',
            fontSize: '13px',
            fontFamily: "'Inter', system-ui, sans-serif",
            padding: '12px 16px',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.3), 0 8px 10px -6px rgba(0,0,0,0.2)',
          },
          success: {
            iconTheme: { primary: '#22c55e', secondary: '#0f172a' },
          },
          error: {
            iconTheme: { primary: '#ef4444', secondary: '#0f172a' },
            style: { borderColor: 'rgba(239,68,68,0.2)' },
          },
        }}
      />
    </div>
  );
}

const router = createBrowserRouter([
  {
    element: <AppShell />,
    children: [
      { path: '/', element: <Dashboard /> },
      { path: '/asset/:symbol', element: <AssetDetail /> },
      { path: '/portfolio', element: <Portfolio /> },
      { path: '/orders', element: <Orders /> },
      { path: '/settings', element: <Settings /> },
      { path: '/alerts', element: <Alerts /> },
    ],
  },
]);

export default function App() {
  return (
    <ThemeProvider>
      <TradingProvider>
        <AlertProvider>
          <RouterProvider router={router} />
        </AlertProvider>
      </TradingProvider>
    </ThemeProvider>
  );
}
