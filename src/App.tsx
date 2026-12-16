import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import IntroduceYourselfPage from './features/lesson/IntroduceYourselfPage'
import HomePage from './features/home/HomePage'
import MyBatchPage from './features/my-batch/MyBatchPage'
import RegisterUser from './features/auth/pages/RegisterUser'
import LoginUser from './features/auth/pages/LoginUser'
import { useAuth } from './context/AuthContext'
import ForgotPassword from './features/auth/pages/ForgotPassword'
import ResetPassword from './features/auth/pages/ResetPassword'
import Profile from './features/profile/Profile'
import AdminDashboard from './layouts/admin/AdminDashboard'
import AdminVideos from './layouts/admin/AdminVideos'
import AdminAccess from './layouts/admin/AdminAccess'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/home" replace />} />

        <Route path="/register" element={<RegisterUser />} />
        <Route path="/login" element={<LoginUser />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/profile" element={<Profile />} />

        <Route path="/my-batch" element={<MyBatchPage />} />
        <Route path="/my-batch/introduce-yourself" element={<IntroduceYourselfPage />} />

        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/videos" element={<AdminVideos />} />
        <Route path="/admin/access" element={<AdminAccess />} />

        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
