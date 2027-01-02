export type SlideCard = {
  kind: "cover" | "section" | "content";
  title: string;
  subtitle?: string;
  body?: string;
  bullets?: string[];
};

export const module1IntroductionSlides: SlideCard[] = [
  {
    kind: "cover",
    title: "Introduction to Software Development",
    subtitle: "Module 1",
    body: "Powered by Machpadaco Digital Hub (Machpadaco Global Services)",
  },
  {
    kind: "content",
    title: "Welcome to Module 1",
    body: "In this first module of your software engineering journey, you will explore the essential building blocks of software development.",
    bullets: [
      "For future developers, engineers, and tech entrepreneurs",
      "These fundamentals build a strong foundation",
      "Foundation supports learning and career growth",
    ],
  },
  { kind: "section", title: "What Is Software Development?" },
  {
    kind: "content",
    title: "What Is Software Development?",
    body: "Software development is the process of designing, writing, testing, and maintaining computer programs.",
    bullets: [
      "Programs are also called software applications",
      "They help people and organizations work efficiently",
      "They solve problems through technology",
    ],
  },
  {
    kind: "content",
    title: "Key Concepts",
    bullets: [
      "Code: Instructions in a programming language, such as Python or JavaScript",
      "Program: A set of instructions that performs a specific task",
      "Debugging: Identifying and fixing errors in code",
      "Version Control: Systems such as Git that track changes to a codebase",
    ],
  },
  { kind: "section", title: "Types of Software Applications" },
  {
    kind: "content",
    title: "Software Is Everywhere",
    body: "Software runs on computers, smartphones, and websites, and it is built into smart appliances.",
    bullets: [
      "System Software: 【entity-Windows¦canonical_name=Windows】, macOS, Linux",
      "Application Software: Microsoft Word, web browsers",
    ],
  },
  {
    kind: "content",
    title: "More Types of Software",
    bullets: [
      "Mobile Applications: 【entity-WhatsApp¦canonical_name=WhatsApp】, 【entity-Instagram¦canonical_name=Instagram】",
      "Web Applications: Online shopping websites, Google Docs",
      "Embedded Software: Televisions, washing machines, ATMs",
    ],
  },
  { kind: "section", title: "Software Development Life Cycle (SDLC)" },
  {
    kind: "content",
    title: "What Is the SDLC?",
    body: "The SDLC is a structured process that teams use to build high-quality software efficiently.",
    bullets: [
      "1. Requirement Gathering: Understanding what users need",
      "2. System Design: Planning the structure of the software",
      "3. Implementation: Writing the actual code",
    ],
  },
  {
    kind: "content",
    title: "SDLC Phases Continued",
    bullets: [
      "4. Testing: Checking for bugs and fixing them",
      "5. Deployment: Releasing the software to users",
      "6. Maintenance: Updating and improving after launch",
    ],
  },
  {
    kind: "content",
    title: "Popular Development Models",
    bullets: [
      "Waterfall: Each phase is completed before the next begins",
      "Agile: Flexible and iterative, with continuous feedback and improvement",
    ],
  },
  { kind: "section", title: "Role of a Software Developer" },
  {
    kind: "content",
    title: "Software Developers Are Problem-Solvers",
    body: "They use code to build, improve, and maintain software systems.",
    bullets: [
      "Write clean and efficient code",
      "Collaborate with designers, testers, and project managers",
      "Test software and fix errors",
      "Update and maintain applications",
      "Document the development process",
    ],
  },
  {
    kind: "content",
    title: "Where Developers Work",
    body: "Software developers work across many industries.",
    bullets: ["Finance", "Healthcare", "Education", "Gaming", "E-commerce"],
  },
  { kind: "section", title: "Career Paths in Software Development" },
  {
    kind: "content",
    title: "Popular Career Roles",
    bullets: [
      "Frontend Developer: Builds what users see and interact with",
      "Backend Developer: Databases, APIs, and core logic",
      "Full-Stack Developer: Frontend and backend",
      "Mobile Developer: Android and iOS applications",
    ],
  },
  {
    kind: "content",
    title: "More Career Roles",
    bullets: [
      "DevOps Engineer: Deployment, scalability, and infrastructure",
      "QA / Test Engineer: Verifies software is ready for release",
      "Software Architect",
      "UI/UX Designer",
      "Product Manager",
      "Data Engineer",
      "AI/ML Engineer",
    ],
  },
  {
    kind: "content",
    title: "Module Summary",
    body: "You learned how software is developed, the types of software you can build, and the career opportunities available.",
    bullets: [
      "Stay curious",
      "Ask questions",
      "Practise what you learn",
      "Your future as a software professional starts now",
    ],
  },
  {
    kind: "content",
    title: "Module 1 Assignment",
    bullets: [
      "Create a flowchart or diagram showing the SDLC and its six stages",
      "Write a short essay explaining the purpose and main activities of each SDLC stage",
      "Submit in the Assignment tab",
    ],
  },
];

export function getSlideDeck(videoId: string | null, lessonTitle: string): SlideCard[] | null {
  if (videoId === "o-I6mAxvQSU" || (lessonTitle.toLowerCase().includes("introduction to software") || lessonTitle.toLowerCase().includes("what is software development"))) {
    return module1IntroductionSlides;
  }
  return null;
}