import type { CourseModule, Lesson } from "../types/course";

type ModuleCardProps = {
  module: CourseModule;
  onStart: (moduleId: number) => void;
};

function ModuleCard({ module, onStart }: ModuleCardProps) {
  const completedLessons: number = module.lessons.filter(
    (lesson: Lesson) => lesson.status === "completed"
  ).length;

  const totalLessons: number = module.lessons.length;

  const buttonText: string =
    module.status === "completed"
      ? `Review Module ${module.position}`
      : module.status === "locked"
        ? `Module ${module.position} Locked`
        : completedLessons > 0
          ? `Continue Module ${module.position}`
          : `Start Module ${module.position}`;

  return (
    <article className="course-module">
      <div className="course-module-header">
        <div>
          <p className="section-label">
            Module {module.position}
            {module.isFree ? " · Free" : ""}
          </p>

          <h3>{module.title}</h3>
        </div>

        <span className={`learn-status learn-status-${module.status}`}>
          {module.status === "completed"
            ? "✓ Completed"
            : module.status === "locked"
              ? "🔒 Locked"
              : "▶ Available"}
        </span>
      </div>

      <p>{module.description}</p>

      <ul className="learn-module-lessons">
        {module.lessons.map((lesson: Lesson) => (
          <li key={lesson.id}>
            <span>
              {lesson.status === "completed"
                ? "✓ "
                : lesson.status === "locked"
                  ? "🔒 "
                  : "▶ "}
              {lesson.title}
            </span>

            <span>{lesson.duration}</span>
          </li>
        ))}
      </ul>

      <p>
        Lessons {completedLessons}/{totalLessons} | Quiz{" "}
        {module.quizPassed ? "✓ Passed" : "✗ Not passed"} | Assignment{" "}
        {module.assignmentSubmitted ? "✓ Submitted" : "✗ Not submitted"}
      </p>

      <button
        className="course-button"
        disabled={module.status === "locked"}
        onClick={() => onStart(module.id)}
      >
        {buttonText}
      </button>
    </article>
  );
}

export default ModuleCard;