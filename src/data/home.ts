type HomeCourse = {
  name: string
  status: string
  kind: 'english' | 'speaking' | 'workplace'
}

export const homePage = {
  greeting: 'Good evening,',
  welcome: 'Welcome back, Student!',
  encouragement: 'One small speech today. One confident you tomorrow.',
  continueTitle: 'Spoken English Batch',
  progressPercent: 41,
  courses: [
    { name: 'Spoken English', status: 'Enrolment open', kind: 'english' },
    { name: 'Public Speaking', status: 'Coming soon', kind: 'speaking' },
    { name: 'Workplace and Interview', status: 'Coming soon', kind: 'workplace' },
  ] satisfies HomeCourse[],
  aboutHint: 'Scroll down for About Speak Up (next page)',
}
