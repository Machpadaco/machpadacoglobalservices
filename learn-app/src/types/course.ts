export type Status = "locked" | "available" | "completed";

export type Lesson = {
  id: number;
  title: string;
  duration: string;
  videoProvider: "youtube" | "bunny" | null;
  videoId: string | null;
  slides: string[];
  notes: string;
  status: Status;
};

export type QuizQuestion = {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
};

export type CourseModule = {
  id: number;
  title: string;
  description: string;
  isFree: boolean;
  status: Status;
  lessons: Lesson[];
  quiz: QuizQuestion[];
  quizPassed: boolean;
  assignmentTitle: string;
  assignmentPrompt: string;
  assignmentSubmitted: boolean;
};