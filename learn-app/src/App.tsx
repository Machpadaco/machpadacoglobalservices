import { useState } from "react";
import ModuleCard from "./components/ModuleCard";
import type { CourseModule } from "./types/course";

const courseTitle: string = "Software Development Training";

const initialModules: CourseModule[] = [
  {
    id: 1,
    title: "Module 1: Introduction to Software Development",
    description: "Learn the fundamentals of software development, programming concepts, and development tools.",
    content: "Software development is the process of planning, building, testing, and maintaining applications. In this module you learn how the web works, what frontend and backend mean, and the tools developers use daily: VS Code, Git, 【entity-GitHub¦canonical_name=GitHub】, and the browser.",
    exercise: "Exercise: List 3 websites you use daily. For each one, write what you think is frontend and what is backend.",
    isFree: true,
    status: "available",
  },
  {
    id: 2,
    title: "Module 2: HTML & CSS Fundamentals",
    description: "Master the building blocks of web development with HTML5 and CSS3.",
    content: "HTML gives structure to a page: headings, paragraphs, links, images, and forms. CSS gives style: color, spacing, layout, and fonts. Together they build every web page you see.",
    exercise: "Exercise: Create a simple HTML page with your name as heading, one paragraph about you, and style it with CSS color and spacing.",
    isFree: false,
    status: "locked",
  },
  {
    id: 3,
    title: "Module 3: JavaScript Programming",
    description: "Learn JavaScript from basics to advanced concepts for interactive web applications.",
    content: "JavaScript makes pages interactive. Variables store data, functions perform actions, and events respond to clicks and typing. This is the language of both frontend and Node.js backend.",
    exercise: "Exercise: Write a JavaScript function that takes a name and returns a greeting message.",
    isFree: false,
    status: "locked",
  },
  {
    id: 4,
    title: "Module 4: Responsive Web Design",
    description: "Create websites that work perfectly on all devices using responsive design techniques.",
    content: "Responsive design means one website adjusts to phone, tablet, and laptop screens. You will use flexible layouts, media queries, and mobile-first thinking.",
    exercise: "Exercise: Resize your browser slowly and note where a website layout breaks. Write how you would fix it for mobile.",
    isFree: false,
    status: "locked",
  },
];

function App() {
  const [modules, setModules] = useState<CourseModule[]>(initialModules);
  const [selectedModule, setSelectedModule] = useState<CourseModule | null>(null);

  const completedCount: number = modules.filter(
    (module: CourseModule) => module.status === "completed"
  ).length;

  function handleStart(moduleId: number): void {
    const found: CourseModule | undefined = modules.find(
      (module: CourseModule) => module.id === moduleId
    );
    setSelectedModule(found ?? null);
  }

  function handleComplete(): void {
    if (selectedModule === null) return;

    const updatedModules: CourseModule[] = modules.map((module: CourseModule) => {
      if (module.id === selectedModule.id) {
        return { ...module, status: "completed" };
      }
      if (module.id === selectedModule.id + 1 && module.status === "locked") {
        return { ...module, status: "available" };
      }
      return module;
    });

    setModules(updatedModules);
    setSelectedModule(null);
  }

  if (selectedModule !== null) {
    return (
      <main style={{ maxWidth: "900px", margin: "0 auto", padding: "24px", fontFamily: "Arial, sans-serif", textAlign: "left" }}>
        <button onClick={() => setSelectedModule(null)}>Back to Modules</button>
        <h1>{selectedModule.title}</h1>
        <p>{selectedModule.description}</p>
        <h2>Lesson Content</h2>
        <p>{selectedModule.content}</p>
        <h2>Exercise</h2>
        <p>{selectedModule.exercise}</p>
        <button onClick={handleComplete}>Mark Module {selectedModule.id} Complete</button>
      </main>
    );
  }

  return (
    <main style={{ maxWidth: "900px", margin: "0 auto", padding: "24px", fontFamily: "Arial, sans-serif" }}>
      <h1>{courseTitle}</h1>
      <p>Course Materials: {completedCount} of {modules.length} modules completed</p>

      {modules.map((module: CourseModule) => (
        <ModuleCard key={module.id} module={module} onStart={handleStart} />
      ))}
    </main>
  );
}

export default App;