export type LessonTile = {
  title: string
  level: number
  status: 'open' | 'locked'
}

export type LiveSessionTile = {
  day: string
  title: string
}

export const myBatch = {
  course: 'Spoken English',
  batch: 'Week 1',
  accessUntil: '31 December 2026',
  studentName: 'Student Name',
  lessons: [
    { title: 'Introduce yourself', level: 1, status: 'open' },
    { title: 'Your daily routine', level: 2, status: 'locked' },
    { title: 'Asking questions', level: 3, status: 'locked' },
    { title: 'Telling a story', level: 4, status: 'locked' },
  ] satisfies LessonTile[],
  liveSessions: [
    { day: 'Saturday', title: 'Weekly summary' },
    { day: 'Sunday', title: 'Feedback and practice' },
  ] satisfies LiveSessionTile[],
  unlockSteps: [
    'Watch the video',
    'Post your assignment video',
    'Receive a comment',
    'Graph goes up, next video opens',
  ],
  dailyTime:
    'new task at 7:30. Post before 7:30 the next day. If you miss it or have no comment yet, you stay on this level until both are done.',
}
