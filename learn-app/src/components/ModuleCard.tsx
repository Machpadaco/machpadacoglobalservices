import type { CourseModule } from "../types/course";

type ModuleCardProps = {
  module: CourseModule;
  onStart: (moduleId: number) => void;
};

function ModuleCard({ module, onStart }: ModuleCardProps) {
  const isLocked: boolean = module.status === "locked";
  const isCompleted: boolean = module.status === "completed";

  return (
    <article className={`course-module${isLocked ? " learn-module-locked" : ""}`}>
      <p className="learn-module-meta">
        {module.isFree ? "Free preview" : "Premium module"} |{" "}
        {isCompleted ? "Completed" : isLocked ? "Locked" : "Available"}
      </p>
      <h2>{module.title}</h2>
      <p>{module.description}</p>
      <button
        className="course-button"
        disabled={isLocked}
        onClick={() => onStart(module.id)}
      >
        {isLocked
          ? `Module ${module.id} Locked`
          : isCompleted
            ? `Review Module ${module.id}`
            : `Start Module ${module.id}`}
      </button>
    </article>
  );
}

export default ModuleCard;