
interface CohortMember {
  name: string;
  location: string;
  goals: string[];
  githubUrl?: string;
}

const member: CohortMember = {
  name: "Galuak Waat",
  location: "Kakuma, Kenya",
  goals: [
    "Become a professional software developer",
    "Master JavaScript and TypeScript",
    "Build practical full-stack applications",
    "Collaborate with other developers"
  ],
  githubUrl: "https://github.com/laqqaz27-svg"
};

function introduce(member: CohortMember): string {
  return `Hello, my name is ${member.name}. I am from ${member.location}, and my goals are to ${member.goals.join(", ")}. You can find me on GitHub at ${member.githubUrl ?? "not provided"}.`;
}

console.log(introduce(member));
