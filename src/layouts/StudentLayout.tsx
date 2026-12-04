import {
  AppstoreOutlined,
  BellOutlined,
  CalendarOutlined,
  CreditCardOutlined,
  HomeOutlined,
  LineChartOutlined,
  MessageOutlined,
  QuestionCircleOutlined,
  StarOutlined,
  UserOutlined,
  VideoCameraOutlined,
} from '@ant-design/icons'
import { Avatar } from 'antd'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { myBatch } from '../data/myBatch'
import './StudentLayout.css'

const navigation = [
  { label: 'Home', icon: <HomeOutlined />, href: '/home' },
  { label: 'My Batch', icon: <AppstoreOutlined />, href: '/my-batch' },
  // { label: 'Timetable', icon: <CalendarOutlined /> },
  // { label: 'Group', icon: <MessageOutlined /> },
  // { label: 'Activities', icon: <StarOutlined /> },
  // { label: 'Classrooms', icon: <VideoCameraOutlined /> },
  // { label: 'Doubt Corner', icon: <QuestionCircleOutlined /> },
  // { label: 'My Progress', icon: <LineChartOutlined /> },
  // { label: 'Notifications', icon: <BellOutlined /> },
  // { label: 'Payments', icon: <CreditCardOutlined /> },
  // { label: 'Profile', icon: <UserOutlined /> },
]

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

type StudentPage = 'Home' | 'My Batch'

export default function StudentLayout({
  children,
  activePage = 'My Batch',
}: {
  children: ReactNode
  activePage?: StudentPage
}) {
  return (
    <div className="application-frame">
      <div className="application-layout">
        <aside className="sidebar">
          <Brand />
          <nav className="side-nav" aria-label="Student navigation">
            {navigation.map((item) => item.href ? (
              <Link
                key={item.label}
                className={`nav-item ${item.label === activePage ? 'is-active' : ''}`}
                to={item.href}
                aria-current={item.label === activePage ? 'page' : undefined}
              >
                <span className="nav-icon" aria-hidden="true">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            ) : (
              <span key={item.label} className="nav-item nav-item-static" aria-disabled="true">
                <span className="nav-icon" aria-hidden="true">{item.icon}</span>
                <span>{item.label}</span>
              </span>
            ))}
          </nav>
        </aside>

        <div className="main-column">
          <header className="top-bar">
            <Link className="top-bar-title" to={activePage === 'Home' ? '/home' : '/my-batch'}>{activePage}</Link>
            <div className="student-summary">
              <Avatar className="student-avatar">S</Avatar>
              <span>{myBatch.studentName}</span>
            </div>
          </header>
          {children}
        </div>
      </div>
    </div>
  )
}
