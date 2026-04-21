import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Original PharmaCare Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Medicines from './pages/Medicines';
import AddMedicine from './pages/AddMedicine';
import Prescriptions from './pages/Prescriptions';
import Profile from './pages/Profile';

// ── Team 6: Student Team Members Management ──────────────────────────────────
import TeamHome from './pages/team/TeamHome';
import AddMember from './pages/team/AddMember';
import ViewMembers from './pages/team/ViewMembers';
import MemberDetails from './pages/team/MemberDetails';

import './index.css';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* ── PharmaCare Routes ── */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/medicines" element={<ProtectedRoute><Medicines /></ProtectedRoute>} />
          <Route path="/medicines/add" element={<ProtectedRoute><AddMedicine /></ProtectedRoute>} />
          <Route path="/medicines/edit/:id" element={<ProtectedRoute><AddMedicine /></ProtectedRoute>} />
          <Route path="/prescriptions" element={<ProtectedRoute><Prescriptions /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

          {/* ── Team 6: Student Team Members Management Routes ── */}
          <Route path="/team" element={<TeamHome />} />
          <Route path="/team/add" element={<AddMember />} />
          <Route path="/team/members" element={<ViewMembers />} />
          <Route path="/team/members/:id" element={<MemberDetails />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
