import type { CourseModule, DiscussionPost } from "../types/course";

const API_BASE_URL: string =
  window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1"
    ? "http://localhost:5000"
    : "https://machpadacoglobalservices-api.onrender.com";

function getToken(): string {
  return localStorage.getItem("token") ?? "";
}

async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response: Response = await fetch(`${API_BASE_URL}/api/learn${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
      ...(options.headers ?? {}),
    },
  });

  const data: unknown = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message: string =
      typeof data === "object" && data !== null && "message" in data
        ? String((data as { message: unknown }).message)
        : "Request failed";
    throw new Error(message);
  }

  return data as T;
}

export async function fetchCourseModules(courseSlug: string): Promise<CourseModule[]> {
  const data = await apiRequest<{ modules: CourseModule[] }>(
    `/courses/${encodeURIComponent(courseSlug)}`
  );
  return data.modules;
}

export async function completeLesson(lessonId: number): Promise<void> {
  await apiRequest(`/lessons/${lessonId}/complete`, { method: "POST" });
}

export async function submitQuiz(
  moduleId: number,
  answers: Record<number, number>
): Promise<{ score: number; passed: boolean }> {
  return apiRequest<{ score: number; passed: boolean }>(
    `/modules/${moduleId}/quiz`,
    {
      method: "POST",
      body: JSON.stringify({ answers }),
    }
  );
}

export async function submitAssignment(
  moduleId: number,
  content: string
): Promise<void> {
  await apiRequest(`/modules/${moduleId}/assignment`, {
    method: "POST",
    body: JSON.stringify({ content }),
  });
}

export async function fetchDiscussions(lessonId: number): Promise<DiscussionPost[]> {
  const data = await apiRequest<{ discussions: DiscussionPost[] }>(
    `/lessons/${lessonId}/discussions`
  );
  return data.discussions;
}

export async function postDiscussion(
  lessonId: number,
  message: string
): Promise<DiscussionPost> {
  const data = await apiRequest<{ discussion: DiscussionPost }>(
    `/lessons/${lessonId}/discussions`,
    {
      method: "POST",
      body: JSON.stringify({ message }),
    }
  );
  return data.discussion;
}
