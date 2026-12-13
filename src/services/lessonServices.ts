
import { supabase } from '../lib/supabase'

const API_URL = import.meta.env.VITE_API_URL

export const getStudentLessonVideoUrl = async (
  lessonId: string,
): Promise<string> => {
  const {
    data: { session },
  } = await supabase.auth.getSession()

  if (!session?.access_token) {
    throw new Error('Please log in first')
  }

  const response = await fetch(
    `${API_URL}/storage/student/lessons/${lessonId}/video`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${session.access_token}`,
      },
    },
  )

  const result = await response.json()

  if (!response.ok) {
    throw new Error(result.message || 'Unable to load lesson video')
  }

  return result.signedUrl
}
