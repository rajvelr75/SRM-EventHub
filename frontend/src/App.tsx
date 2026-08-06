import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import { SocketProvider } from './contexts/SocketContext';
import ProtectedRoute from './components/layout/ProtectedRoute';
import AppLayout from './components/layout/AppLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Events from './pages/Events';
import ImportWizard from './pages/ImportWizard';
import CalendarView from './pages/CalendarView';
import Users from './pages/Users';
import AddEventPage from './pages/AddEventPage';

const queryClient = new QueryClient();



function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <SocketProvider>
          <Router>
            <Toaster position="top-right" />
            <Routes>
              <Route path="/login" element={<Login />} />
              
              {/* Protected Routes wrapped in AppLayout */}
              <Route element={<ProtectedRoute />}>
                <Route element={<AppLayout />}>
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/events" element={<Events />} />
                  <Route path="/calendar" element={<CalendarView />} />
                  {/* Admin Only Routes */}
                  <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'SuperAdmin']} />}>
                    <Route path="/import" element={<ImportWizard />} />
                    <Route path="/add-event" element={<AddEventPage />} />
                  </Route>

                  {/* SuperAdmin Only Routes */}
                  <Route element={<ProtectedRoute allowedRoles={['SuperAdmin']} />}>
                    <Route path="/users" element={<Users />} />
                  </Route>

                  {/* Default redirect inside layout */}
                  <Route path="*" element={<Navigate to="/dashboard" replace />} />
                </Route>
              </Route>
            </Routes>
          </Router>
        </SocketProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
