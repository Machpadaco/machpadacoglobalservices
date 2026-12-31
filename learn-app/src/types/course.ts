export type ModuleStatus = "locked" | "available" | "completed";

export type CourseModule = {
  id: number;
  title: string;
  description: string;
  content: string;
  exercise: string;
  isFree: boolean;
  status: ModuleStatus;
};