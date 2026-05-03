import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import Medicines from './pages/Medicines';
import AddMedicine from './pages/AddMedicine';
import Prescriptions from './pages/Prescriptions';
import Profile from './pages/Profile';
import ViewMembers from './pages/ViewMembers';
import AddMember from './pages/AddMember';
import MemberDetails from './pages/MemberDetails';
import MedicineReminderAlarm from './components/MedicineReminderAlarm';
import './index.css';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <MedicineReminderAlarm />
        <Routes>
          {/* Public */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Protected */}
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/members" element={<ProtectedRoute><ViewMembers /></ProtectedRoute>} />
          <Route path="/members/add" element={<ProtectedRoute><AddMember /></ProtectedRoute>} />
          <Route path="/members/:id" element={<ProtectedRoute><MemberDetails /></ProtectedRoute>} />
          <Route path="/medicines" element={<ProtectedRoute><Medicines /></ProtectedRoute>} />
          <Route path="/medicines/add" element={<ProtectedRoute><AddMedicine /></ProtectedRoute>} />
          <Route path="/medicines/edit/:id" element={<ProtectedRoute><AddMedicine /></ProtectedRoute>} />
          <Route path="/prescriptions" element={<ProtectedRoute><Prescriptions /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
