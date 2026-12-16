import {
  AppstoreOutlined,
  BellOutlined,
  CalendarOutlined,
  CreditCardOutlined,
  HomeOutlined,
  LineChartOutlined,
  LoginOutlined,
  MessageOutlined,
  QuestionCircleOutlined,
  StarOutlined,
  UserOutlined,
  VideoCameraOutlined,
} from '@ant-design/icons'
import { Avatar, message, Tag } from 'antd'
import type { ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { myBatch } from '../../data/myBatch'
import './StudentLayout.css'
import { useAuth } from '../../context/AuthContext'



function Brand() {
  return (
    <Link className="brand" to="/home" aria-label="Speak Up home">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none">
          <path d="M5 5.5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-6.4L8 21v-3.5H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z" fill="currentColor" />
          <path d="m12 13.4-3.2-3.2 1.4-1.4 1.8 1.8 3.9-4 1.5 1.4-5.4 5.4Z" fill="var(--color-white)" />
        </svg>
      </span>
      <span>Speak Up</span>
    </Link>
  )
}

type StudentPage = 'Home' | 'My Batch' | 'Profile';
interface NavigationItem {
  label: string,
  icon: ReactNode,
  href?: string,

}

export default function StudentLayout({
  children,
  activePage = 'My Batch',
}: {
  children: ReactNode
  activePage?: StudentPage
}) {
  const { user, profile, loading, isAuthenticated, logout } = useAuth();

  console.log("User", profile);

  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();

      message.success('Logged out successfully!');
      navigate('/login', { replace: true });

    } catch (error) {
      message.error('Unable to logout. Please try again.');
    }
  };

  //href is mandatory here apart from the logout tab, if that is not the case change
  // the code as per need else will cause issues

  const navigation: NavigationItem[] = [
    { label: 'Home', icon: <HomeOutlined />, href: '/home' },
    { label: 'My Batch', icon: <AppstoreOutlined />, href: '/my-batch' },
  ];

  if (!loading && isAuthenticated) {
    // Show Admin tab only to ADMIN users
    if (profile?.roles?.includes('ADMIN')) {
      navigation.push({
        label: 'Admin',
        icon: <AppstoreOutlined />,
        href: '/admin',
      });
    }

    navigation.push({
      label: 'Profile',
      icon: <UserOutlined />,
      href: '/profile',
    });

    navigation.push({
      label: 'Logout',
      icon: <LoginOutlined />,
    });
  } else if (!loading) {
    navigation.push({
      label: 'Login',
      icon: <LoginOutlined />,
      href: '/login',
    });
  }
  return (
    <div className="application-frame">
      <div className="application-layout">
        <aside className="sidebar">
          <Brand />
          <nav className="side-nav" aria-label="Student navigation">
            {navigation.map((item) =>
              item.label === 'Logout' ? (
                <button
                  key={item.label}
                  className="nav-item"
                  onClick={handleLogout}
                  type="button"
                >
                  <span className="nav-icon">{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              ) : (
                <Link
                  key={item.label}
                  className={`nav-item ${item.label === activePage ? 'is-active' : ''
                    }`}
                  to={item.href!}
                >
                  <span className="nav-icon">{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              )
            )}
          </nav>
        </aside>

        <div className="main-column">
          <header className="top-bar">
            <Link className="top-bar-title" to={activePage === 'Home' ? '/home' : '/my-batch'}>{activePage}</Link>
            <div className="student-summary">
              <Avatar className="student-avatar">
                {(profile?.name || user?.user_metadata?.name || 'S')
                  .charAt(0)
                  .toUpperCase()}
              </Avatar>

              <div className="student-details">
                <span className="student-name">
                  {profile?.name || user?.user_metadata?.name || 'Student'}
                </span>

                <div className="student-roles">
                  {profile?.roles?.map((role) => (
                    <Tag
                      key={role}
                      color={role === 'ADMIN' ? 'purple' : 'green'}
                    >
                      {role}
                    </Tag>
                  ))}
                </div>
              </div>
            </div>
          </header>
          {children}
        </div>
      </div>
    </div>
  )
}
