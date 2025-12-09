import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import PrivateRoute from './components/PrivateRoute';
import Login from './pages/Login';
import Home from './pages/Home';
import CreateListing from './pages/CreateListing';
import Chat from './pages/Chat';
import Profile from './pages/Profile';
import Landing from './pages/Landing';
import Layout from './components/Layout';
import Offers from './pages/Offers';
import ProductDetails from './pages/ProductDetails';
import Demands from './pages/Demands';
import Campuses from './pages/Campuses';
import AdminRoute from './components/AdminRoute';
import AdminLayout from './components/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminLogin from './pages/admin/AdminLogin';
import UserManagement from './pages/admin/UserManagement';
import ListingModeration from './pages/admin/ListingModeration';
import ReportsCenter from './pages/admin/ReportsCenter';
import CampusManagement from './pages/admin/CampusManagement';
import OfferManager from './pages/admin/OfferManager';
import RecentlyDeleted from './pages/admin/RecentlyDeleted';
import DemandManagement from './pages/admin/DemandManagement';
import NotificationManager from './pages/admin/NotificationManager';
import ActiveUsers from './pages/admin/ActiveUsers';

import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: '#18181B',
            color: '#fff',
            border: '1px solid rgba(255,255,255,0.1)',
            backdropFilter: 'blur(10px)',
          },
          success: {
             iconTheme: {
                primary: '#4ade80',
                secondary: '#18181B',
             },
          },
          error: {
             iconTheme: {
                primary: '#ef4444',
                secondary: '#18181B',
             },
          },
        }}
      />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/campuses" element={<Campuses />} />
        
        {/* Protected Routes */}
        <Route element={<PrivateRoute><Layout /></PrivateRoute>}>
           <Route path="/home" element={<Home />} />
           <Route path="/create" element={<CreateListing />} />
           <Route path="/edit/:id" element={<CreateListing />} />
           <Route path="/listing/:id" element={<ProductDetails />} />
           <Route path="/chat" element={<Chat />} />
           <Route path="/demands" element={<Demands />} />
           <Route path="/profile" element={<Profile />} />
           <Route path="/offers" element={<Offers />} />
        </Route>

        {/* Admin Routes */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/*" element={
          <AdminRoute>
             <AdminLayout>
                <Routes>
                   <Route path="/" element={<AdminDashboard />} />
                   <Route path="/users" element={<UserManagement />} />
                   <Route path="/listings" element={<ListingModeration />} />
                   <Route path="/demands" element={<DemandManagement />} />
                   <Route path="/notifications" element={<NotificationManager />} />
                   <Route path="/reports" element={<ReportsCenter />} />
                   <Route path="/campus" element={<CampusManagement />} />
                   <Route path="/offers" element={<OfferManager />} />
                   <Route path="/campus" element={<CampusManagement />} />
                   <Route path="/offers" element={<OfferManager />} />
                   <Route path="/trash" element={<RecentlyDeleted />} />
                   <Route path="/active-users" element={<ActiveUsers />} />
                </Routes>
             </AdminLayout>
          </AdminRoute>
        } />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
