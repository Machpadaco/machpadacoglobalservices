import type { CourseModule } from "../types/course";

type ModuleCardProps = {
  module: CourseModule;
  onStart: (moduleId: number) => void;
};

function ModuleCard({ module, onStart }: ModuleCardProps) {
  const isLocked: boolean = module.status === "locked";

  return (
    <section
      style={{
        border: "1px solid #dbe3ef",
        borderRadius: "12px",
        padding: "20px",
        marginBottom: "16px",
        background: "#ffffff",
        opacity: isLocked ? 0.65 : 1,
      }}
    >
      <h2>{module.title}</h2>
      <p>{module.description}</p>
      <p>
        {module.isFree ? "Free preview" : "Premium module"} | Status: {module.status}
      </p>
      <button disabled={isLocked} onClick={() => onStart(module.id)}>
        {isLocked ? `Module ${module.id} Locked` : `Start Module ${module.id}`}
      </button>
    </section>
  );
}

export default ModuleCard;