
import {
  AppstoreOutlined,
  BookOutlined,
  VideoCameraOutlined,
  UserOutlined,
  LogoutOutlined,
} from '@ant-design/icons'
import { Avatar, message } from 'antd'
import type { ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import './AdminLayout.css'

type AdminPage =
  | 'Overview'
  | 'Courses'
  | 'Lessons'
  | 'Videos'
  | 'Student View'
  | 'Access'

interface NavigationItem {
  label: AdminPage
  icon: ReactNode
  href: string
}

function Brand() {
  return (
    <Link className="admin-brand" to="/admin">
      <span>Speak Up</span>
      <span className="admin-brand-label">ADMIN</span>
    </Link>
  )
}

export default function AdminLayout({
  children,
  activePage = 'Overview',
  notification,
}: {
  children: ReactNode
  activePage?: AdminPage
  notification?: ReactNode
}) {
  const { user, profile, logout } = useAuth()
  const navigate = useNavigate()

  const navigation: NavigationItem[] = [
    { label: 'Overview', icon: <AppstoreOutlined />, href: '/admin' },
    // { label: 'Courses', icon: <BookOutlined />, href: '/admin/courses' },
    // { label: 'Lessons', icon: <BookOutlined />, href: '/admin/lessons' },
    { label: 'Videos', icon: <VideoCameraOutlined />, href: '/admin/videos' },
    { label: 'Student View', icon: <UserOutlined />, href: '/admin/students' },
    { label: 'Access', icon: <UserOutlined />, href: '/admin/access' },
  ]

  const handleLogout = async () => {
    try {
      await logout()
      message.success('Logged out successfully!')
      navigate('/login', { replace: true })
    } catch {
      message.error('Unable to logout. Please try again.')
    }
  }

  return (
    <div className="admin-application-frame">
      <div className="admin-application-layout">
        <aside className="admin-sidebar">
          <Brand />

          <nav className="admin-side-nav">
            {navigation.map((item) => (
              <Link
                key={item.label}
                className={`admin-nav-item ${item.label === activePage ? 'is-active' : ''
                  }`}
                to={item.href}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            ))}

            <button
              className="admin-nav-item"
              onClick={handleLogout}
              type="button"
            >
              <span><LogoutOutlined /></span>
              <span>Logout</span>
            </button>
          </nav>
        </aside>

        <div className="admin-main-column">
          <header className="admin-top-bar">
            <h3>{activePage}</h3>

            <div className="admin-summary">
              <Avatar>
                {(profile?.name || user?.user_metadata?.name || 'A')
                  .charAt(0)
                  .toUpperCase()}
              </Avatar>

              <div className="admin-user-details">
                <span className="admin-user-name">
                  {profile?.name || user?.user_metadata?.name || 'Admin'}
                </span>

                <span className="admin-user-email">
                  {profile?.email || user?.email}
                </span>
              </div>
            </div>
          </header>

          {notification}

          <main className="admin-content">
            {children}
          </main>
        </div>
      </div>
    </div>
  )
}
