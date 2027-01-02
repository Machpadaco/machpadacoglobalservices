import { useState } from "react";
import { getSlideDeck } from "../data/slideDecks";
import type { SlideCard } from "../data/slideDecks";

type LessonSlidesProps = {
  lessonTitle: string;
  videoId: string | null;
};

function LessonSlides({ lessonTitle, videoId }: LessonSlidesProps) {
  const slides: SlideCard[] | null = getSlideDeck(videoId, lessonTitle);
  const [index, setIndex] = useState<number>(0);

  if (!slides || slides.length === 0) {
    return (
      <div className="learn-slide-placeholder">
        Slides for this lesson will appear here.
      </div>
    );
  }

  const slide: SlideCard = slides[index];

  return (
    <div>
      <article className={`learn-slide-card learn-slide-${slide.kind}`}>
        <img
          className="learn-slide-logo"
          src="/assets/img/logo.jpg"
          alt="Machpadaco logo"
          loading="lazy"
        />

        {slide.kind === "cover" ? (
          <>
            <p className="learn-slide-module">{slide.subtitle}</p>
            <h2>{slide.title}</h2>
            <p className="learn-slide-powered">{slide.body}</p>

            <div className="learn-instructor">
              <img
                src="/assets/img/ejike.webp"
                alt="Engr. Ejike Njuwa"
                loading="lazy"
              />
              <div>
                <strong>Engr. Ejike Njuwa</strong>
                <span>Instructor</span>
              </div>
            </div>
          </>
        ) : (
          <>
            <h2>{slide.title}</h2>
            {slide.body && <p>{slide.body}</p>}
            {slide.bullets && (
              <ul>
                {slide.bullets.map((bullet: string) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            )}
          </>
        )}
      </article>

      <p className="learn-slide-count">
        Slide {index + 1} of {slides.length}
      </p>

      <div className="learn-lesson-actions">
        <button
          className="course-button"
          disabled={index === 0}
          onClick={() => setIndex(index - 1)}
        >
          Previous Slide
        </button>
        <button
          className="course-button"
          disabled={index === slides.length - 1}
          onClick={() => setIndex(index + 1)}
        >
          Next Slide
        </button>
      </div>
    </div>
  );
}

export default LessonSlides;