import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Spinner from './components/common/Spinner';

// Layouts
import PatientLayout from './layouts/PatientLayout';
import DoctorLayout from './layouts/DoctorLayout';

// Auth pages
import Login from './pages/auth/Login';
import RegisterPatient from './pages/auth/RegisterPatient';
import RegisterDoctor from './pages/auth/RegisterDoctor';

// Patient pages
import PatientDashboard from './pages/patient/Dashboard';
import PatientProfile from './pages/patient/Profile';
import HealthCard from './pages/patient/HealthCard';
import MedicalRecords from './pages/patient/MedicalRecords';
import Reports from './pages/patient/Reports';
import Prescriptions from './pages/patient/Prescriptions';
import Appointments from './pages/patient/Appointments';
import AIPredict from './pages/patient/AIPredict';

// Doctor pages
import DoctorDashboard from './pages/doctor/Dashboard';
import DoctorProfile from './pages/doctor/Profile';
import SearchPatient from './pages/doctor/SearchPatient';
import PatientView from './pages/doctor/PatientView';
import DoctorAppointments from './pages/doctor/Appointments';

// Other pages
import Landing from './pages/Landing';
import Emergency from './pages/Emergency';

// Protected Route component
function ProtectedRoute({ children, role }) {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) return <Spinner size="lg" className="h-screen" />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (role && user.role !== role) {
    return <Navigate to={user.role === 'doctor' ? '/doctor/dashboard' : '/patient/dashboard'} replace />;
  }

  return children;
}

// Redirect if already logged in
function PublicRoute({ children }) {
  const { user, isAuthenticated, loading } = useAuth();
  if (loading) return <Spinner size="lg" className="h-screen" />;
  if (isAuthenticated) {
    return <Navigate to={user.role === 'doctor' ? '/doctor/dashboard' : '/patient/dashboard'} replace />;
  }
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Landing />} />
      <Route path="/emergency/:qrToken" element={<Emergency />} />

      {/* Auth routes */}
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register/patient" element={<PublicRoute><RegisterPatient /></PublicRoute>} />
      <Route path="/register/doctor" element={<PublicRoute><RegisterDoctor /></PublicRoute>} />

      {/* Patient routes */}
      <Route path="/patient" element={<ProtectedRoute role="patient"><PatientLayout /></ProtectedRoute>}>
        <Route index element={<Navigate to="/patient/dashboard" replace />} />
        <Route path="dashboard" element={<PatientDashboard />} />
        <Route path="profile" element={<PatientProfile />} />
        <Route path="health-card" element={<HealthCard />} />
        <Route path="records" element={<MedicalRecords />} />
        <Route path="reports" element={<Reports />} />
        <Route path="prescriptions" element={<Prescriptions />} />
        <Route path="appointments" element={<Appointments />} />
        <Route path="ai-predict" element={<AIPredict />} />
      </Route>

      {/* Doctor routes */}
      <Route path="/doctor" element={<ProtectedRoute role="doctor"><DoctorLayout /></ProtectedRoute>}>
        <Route index element={<Navigate to="/doctor/dashboard" replace />} />
        <Route path="dashboard" element={<DoctorDashboard />} />
        <Route path="profile" element={<DoctorProfile />} />
        <Route path="search-patient" element={<SearchPatient />} />
        <Route path="patient/:patientId" element={<PatientView />} />
        <Route path="appointments" element={<DoctorAppointments />} />
      </Route>

      {/* Catch-all redirect */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: { borderRadius: '10px', background: '#1e293b', color: '#f8fafc', fontSize: '14px' },
            success: { iconTheme: { primary: '#22c55e', secondary: '#fff' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
