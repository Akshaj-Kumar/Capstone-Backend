import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Home from './pages/Home';
import PetsList from './pages/PetsList';
import PetDetails from './pages/PetDetails';
import Login from './pages/Login';
import Register from './pages/Register';
import AdopterDashboard from './pages/AdopterDashboard';
import ShelterDashboard from './pages/ShelterDashboard';
import PetForm from './pages/PetForm';
import AdminDashboard from './pages/AdminDashboard';
import NotFound from './pages/NotFound';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app-shell">
          <Navbar />
          <main className="main-content">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/pets" element={<PetsList />} />
              <Route path="/pets/:id" element={<PetDetails />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Protected Adopter Routes */}
              <Route
                path="/adopter/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['adopter']}>
                    <AdopterDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Protected Shelter Routes (RBAC) */}
              <Route
                path="/shelter/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['shelter', 'admin']}>
                    <ShelterDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/shelter/pets/new"
                element={
                  <ProtectedRoute allowedRoles={['shelter', 'admin']}>
                    <PetForm />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/shelter/pets/:id/edit"
                element={
                  <ProtectedRoute allowedRoles={['shelter', 'admin']}>
                    <PetForm />
                  </ProtectedRoute>
                }
              />

              {/* Protected Admin Routes (RBAC) */}
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Fallback 404 */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
