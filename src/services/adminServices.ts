import { supabase } from "../lib/supabase";

const API_URL = import.meta.env.VITE_API_URL;

export interface Course {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  status: string;
}

export interface Module {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  sequence_number: number;
  status: string;
}

export interface Lesson {
  id: string;
  module_id: string;
  title: string;
  description: string | null;
  sequence_number: number;
  video_url: string | null;
  status: string;
}

export const getCourses = async (): Promise<Course[]> => {
  const response = await fetch(`${API_URL}/courses`);

  if (!response.ok) {
    throw new Error("Failed to fetch courses");
  }

  return response.json();
};

export const getModulesByCourse = async (
  courseId: string,
): Promise<Module[]> => {
  const response = await fetch(`${API_URL}/courses/${courseId}/modules`);

  if (!response.ok) {
    throw new Error("Failed to fetch modules");
  }

  return response.json();
};

export const getLessonsByModule = async (
  moduleId: string,
): Promise<Lesson[]> => {
  const response = await fetch(`${API_URL}/modules/${moduleId}/lessons`);

  if (!response.ok) {
    throw new Error("Failed to fetch lessons");
  }

  return response.json();
};

export const checkAdminAccess = async () => {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    throw new Error("Please log in first");
  }

  const response = await fetch(`${API_URL}/storage/admin-check`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${session.access_token}`,
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Admin access check failed");
  }

  return result;
};

export const createLessonUploadUrl = async (
  lessonId: string,
  fileExtension: string,
) => {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    throw new Error("Please log in first");
  }

  const response = await fetch(`${API_URL}/storage/lesson-upload-url`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.access_token}`,
    },
    body: JSON.stringify({
      lessonId,
      fileExtension,
    }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to create upload URL");
  }

  return result;
};

export const uploadLessonVideo = async (
  path: string,
  token: string,
  file: File,
  onProgress: (percentage: number) => void,
): Promise<void> => {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;

  const encodedPath = path
    .split("/")
    .map((segment: string) => encodeURIComponent(segment))
    .join("/");

  const uploadUrl =
    `${supabaseUrl}/storage/v1/object/upload/sign/lesson-videos/${encodedPath}` +
    `?token=${encodeURIComponent(token)}`;

  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    xhr.open("PUT", uploadUrl);
    xhr.setRequestHeader("Content-Type", file.type);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const percentage = Math.round((event.loaded / event.total) * 100);

        onProgress(percentage);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress(100);
        resolve();
      } else {
        try {
          const result = JSON.parse(xhr.responseText);
          reject(new Error(result.message || "Video upload failed"));
        } catch {
          reject(new Error("Video upload failed"));
        }
      }
    };

    xhr.onerror = () => reject(new Error("Network error during video upload"));

    xhr.onabort = () => reject(new Error("Video upload was cancelled"));

    xhr.send(file);
  });
};

export const saveLessonVideoMetadata = async (
  lessonId: string,
  title: string,
  description: string,
  videoPath: string,
) => {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    throw new Error("Please log in first");
  }

  const response = await fetch(`${API_URL}/storage/lessons/${lessonId}/video`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.access_token}`,
    },
    body: JSON.stringify({
      title,
      description,
      videoPath,
    }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to save video metadata");
  }

  return result;
};

export const getLessonVideoUrl = async (lessonId: string): Promise<string> => {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    throw new Error("User is not authenticated");
  }

  const response = await fetch(`${API_URL}/storage/lessons/${lessonId}/video`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${session.access_token}`,
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to fetch video");
  }

  return result.signedUrl;
};
