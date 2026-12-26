import type { Metadata } from "next";
import { quizQuestions } from "@/data/quiz";
import ArcadeRoom from "@/components/arcade/ArcadeRoom";
import HowToPlay from "@/components/arcade/HowToPlay";
import ProjectQuiz from "@/components/arcade/ProjectQuiz";

export const metadata: Metadata = {
  title: "Project Quiz",
  description: `A quiz with ${quizQuestions.length} questions about the projects I built. Every answer stands on a project page, and every right one pays a coin.`,
};

export default function ProjectQuizPage() {
  return (
    <>
      <ArcadeRoom game="project-quiz">
        <ProjectQuiz questions={quizQuestions} />
      </ArcadeRoom>
      <section className="section-container relative">
        <HowToPlay
          steps={[
            "A round has 5 questions about my projects. Pick the right answer.",
            "Not sure? Look it up: the project page opens in a new tab, and the answer stands on it.",
            "Every right answer pays one coin, but only the first time.",
            `There are ${quizQuestions.length} questions. The ones you missed come back in another round.`,
          ]}
          keyboard="On a keyboard, press A, B, C or D to answer, and Enter to go on."
        />
      </section>
    </>
  );
}
