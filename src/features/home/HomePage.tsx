import {
  ArrowRightOutlined,
  CommentOutlined,
  TeamOutlined,
  VideoCameraOutlined,
} from '@ant-design/icons'
import { Button, Card, Progress, Tag } from 'antd'
import { Link, useNavigate } from 'react-router-dom'
import { homePage } from '../../data/home'
import StudentLayout from '../../layouts/student/StudentLayout'
import './HomePage.css'
import { useAuth } from '../../context/AuthContext'

const courseIcons = {
  english: <CommentOutlined />,
  speaking: <VideoCameraOutlined />,
  workplace: <TeamOutlined />,
}

function CourseCard({ course }: { course: (typeof homePage.courses)[number] }) {
  const card = (
    <Card className={`home-course-card course-${course.kind}`} variant="borderless">
      <span className="course-orb" aria-hidden="true" />
      <span className="course-icon" aria-hidden="true">{courseIcons[course.kind]}</span>
      <div className="course-copy">
        <h3>{course.name}</h3>
        <p>{course.status}</p>
      </div>
    </Card>
  )

  return course.kind === 'english'
    ? <Link className="home-course-link" to="/my-batch" aria-label="Open Spoken English batch">{card}</Link>
    : card
}

export default function HomePage() {
  const navigate = useNavigate()
  const { profile, profileLoading, loading } = useAuth();

  return (
    <StudentLayout activePage="Home">
      <main className="home-content">
        <section className="welcome-banner" aria-labelledby="welcome-title">
          <p>{homePage.greeting}</p>
          <h1 id="welcome-title">
            {profileLoading || loading
              ? 'Loading...'
              : profile?.name || 'Student'}
          </h1>
          <p>{homePage.encouragement}</p>
        </section>

        <section className="continue-section" aria-labelledby="continue-title">
          <h2 id="continue-title">Continue learning</h2>
          <Card className="continue-card" variant="outlined">
            <div className="continue-course">
              <Tag className="enrolled-tag">Enrolled</Tag>
              <h3>{homePage.continueTitle}</h3>
              <Progress
                className="home-progress"
                percent={homePage.progressPercent}
                showInfo={false}
                strokeColor="var(--color-purple)"
                trailColor="var(--color-progress-track)"
              />
            </div>
            <Button className="continue-button" type="primary" onClick={() => navigate('/my-batch')}>
              Continue learning <ArrowRightOutlined />
            </Button>
          </Card>
        </section>

        <section className="courses-section" aria-labelledby="courses-title">
          <h2 id="courses-title">Our batches</h2>
          <div className="home-course-grid">
            {homePage.courses.map((course) => <CourseCard key={course.kind} course={course} />)}
          </div>
        </section>

        <p className="about-hint">{homePage.aboutHint}</p>
      </main>
    </StudentLayout>
  )
}
