import { Routes, Route, Navigate } from 'react-router-dom';
import PrivateRoute from './components/PrivateRoute.jsx';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Chat from './pages/Chat.jsx';
import Revenue from './pages/Revenue.jsx';
import Fraud from './pages/Fraud.jsx';
import Bot from './pages/Bot.jsx';
import Analytics from './pages/Analytics.jsx';
import Evidence from './pages/Evidence.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route
        element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/revenue" element={<Revenue />} />
        <Route path="/fraud" element={<Fraud />} />
        <Route path="/bot" element={<Bot />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/evidence" element={<Evidence />} />
      </Route>
    </Routes>
  );
}
