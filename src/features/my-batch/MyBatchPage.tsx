import { LockFilled, PlayCircleFilled, VideoCameraOutlined } from '@ant-design/icons'
import { Card, Tag } from 'antd'
import { Link } from 'react-router-dom'
import { myBatch } from '../../data/myBatch'
import StudentLayout from '../../layouts/student/StudentLayout'
import './MyBatchPage.css'

function LessonCard({ lesson }: { lesson: (typeof myBatch.lessons)[number] }) {
  const locked = lesson.status === 'locked'

  const card = (
    <Card className={`lesson-card ${locked ? 'lesson-card-locked' : 'lesson-card-open'}`} variant="borderless">
      <span className="tile-orb tile-orb-top" aria-hidden="true" />
      <span className="tile-orb tile-orb-bottom" aria-hidden="true" />
      <span className="lesson-state-icon" aria-hidden="true">
        {locked ? <LockFilled /> : <PlayCircleFilled />}
      </span>
      <div className="lesson-copy">
        <h2>{lesson.title}</h2>
        <p>Level {lesson.level} · Recorded · {locked ? 'Locked' : 'Open now'}</p>
      </div>
    </Card>
  )

  return locked ? card : (
    <Link className="lesson-card-link" to="/my-batch/introduce-yourself" aria-label={`Open ${lesson.title}`}>
      {card}
    </Link>
  )
}

function LiveSessionCard({ day, title }: { day: string; title: string }) {
  return (
    <Card className="lesson-card live-session-card" variant="borderless">
      <span className="tile-orb tile-orb-top" aria-hidden="true" />
      <VideoCameraOutlined className="live-session-icon" aria-hidden="true" />
      <div className="lesson-copy">
        <h2>LIVE SESSION</h2>
        <p>{day} · {title}</p>
      </div>
    </Card>
  )
}

function UnlockInformation() {
  return (
    <Card className="information-card unlock-card" variant="outlined">
      <h2>How the next video unlocks</h2>
      <ol className="unlock-steps">
        {myBatch.unlockSteps.map((step, index) => (
          <li key={step}>
            <span className="step-number">{index + 1}</span>
            <span>{step}</span>
          </li>
        ))}
      </ol>
    </Card>
  )
}

export default function MyBatchPage() {
  return (
    <StudentLayout>
      <main className="batch-content">
            <div className="batch-heading">
              <h1>{myBatch.course} · {myBatch.batch}</h1>
              <Tag className="access-tag">Access till {myBatch.accessUntil}</Tag>
            </div>

            <section className="lesson-grid" aria-label="Lessons and live sessions">
              {myBatch.lessons.map((lesson) => <LessonCard key={lesson.title} lesson={lesson} />)}
              {myBatch.liveSessions.map((session) => <LiveSessionCard key={session.day} {...session} />)}
            </section>

            <UnlockInformation />

            <Card className="information-card daily-time-card" variant="outlined">
              <p><strong>Daily time:</strong> {myBatch.dailyTime}</p>
            </Card>
      </main>
    </StudentLayout>
  )
}
