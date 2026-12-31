import { useState } from "react";
import ModuleCard from "./components/ModuleCard";
import type { CourseModule } from "./types/course";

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

  const progressPercent: number =
    modules.length === 0 ? 0 : Math.round((completedCount / modules.length) * 100);

  function handleStart(moduleId: number): void {
    const found: CourseModule | undefined = modules.find(
      (module: CourseModule) => module.id === moduleId
    );
    setSelectedModule(found ?? null);
    window.scrollTo({ top: 0, behavior: "smooth" });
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
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (selectedModule !== null) {
    return (
      <>
        <section className="course-hero">
          <div className="container">
            <p className="section-label">Premium Training</p>
            <h1>{selectedModule.title}</h1>
            <p>{selectedModule.description}</p>
          </div>
        </section>

        <section className="course-content">
          <div className="container">
            <article className="course-module">
              <h2>Lesson Content</h2>
              <p>{selectedModule.content}</p>
              <h2>Exercise</h2>
              <p>{selectedModule.exercise}</p>
              <div className="learn-lesson-actions">
                <button className="course-button" onClick={() => setSelectedModule(null)}>
                  Back to Modules
                </button>
                <button className="course-button" onClick={handleComplete}>
                  Mark Module {selectedModule.id} Complete
                </button>
              </div>
            </article>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <section className="course-hero">
        <div className="container">
          <p className="section-label">Premium Training</p>
          <h1>Software &amp; Web Development</h1>
          <p>
            Build real websites and web applications step by step, from HTML and CSS
            to JavaScript, React, Node.js, and databases.
          </p>
        </div>
      </section>

      <section className="course-content">
        <div className="container">
          <div className="course-introduction">
            <p className="section-label">Course Materials</p>
            <h2>Your Learning Path</h2>
            <p>
              Complete each module and its exercise to unlock the next module.
              Your progress is saved as you learn.
            </p>
          </div>

          <div className="learn-progress">
            <strong>
              {completedCount} of {modules.length} modules completed ({progressPercent}%)
            </strong>
            <div className="learn-progress-track">
              <div
                className="learn-progress-fill"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {modules.map((module: CourseModule) => (
            <ModuleCard key={module.id} module={module} onStart={handleStart} />
          ))}

          <section className="course-assignments">
            <p className="section-label">Assignments &amp; Projects</p>
            <h2>Build As You Learn</h2>
            <p>
              Each module includes a practical exercise. Complete them in order
              and keep your work for your portfolio.
            </p>
          </section>

          <section className="course-support">
            <p className="section-label">Student Support</p>
            <h2>Need Help With Your Training?</h2>
            <p>
              Contact Machpadaco support if you are stuck on a lesson or exercise.
              Include your module number so we can help you faster.
            </p>
          </section>
        </div>
      </section>
    </>
  );
}

export default App;