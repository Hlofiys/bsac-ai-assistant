"use client";

import * as React from "react";
import { CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { interpolate } from "@/lib/i18n/dictionaries";
import { useLocale } from "@/lib/i18n/locale-provider";
import type { QuizResult } from "@/lib/validation/documents-schema";

type QuizViewProps = {
  result: QuizResult;
  onClose: () => void;
};

export function QuizView({ result, onClose }: QuizViewProps) {
  const { dict } = useLocale();
  const [answers, setAnswers] = React.useState<Record<number, number>>({});
  const [revealed, setRevealed] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const answered = Object.keys(answers).length === result.questions.length;
  const correct = result.questions.reduce(
    (total, question, index) =>
      total + (answers[index] === question.correctAnswer ? 1 : 0),
    0,
  );

  function reveal() {
    if (!answered) {
      setError(dict.documents.quizView.unanswered);
      return;
    }
    setError(null);
    setRevealed(true);
  }

  function restart() {
    setAnswers({});
    setRevealed(false);
    setError(null);
  }

  return (
    <section className="space-y-4" aria-label={dict.documents.quizView.title}>
      <div>
        <h3 className="font-heading text-lg font-semibold">{result.title}</h3>
        <p className="text-muted-foreground mt-1 text-sm">
          {result.instructions || dict.documents.quizView.instructions}
        </p>
      </div>

      <div className="space-y-4">
        {result.questions.map((question, questionIndex) => {
          const selected = answers[questionIndex];
          return (
            <fieldset
              key={`${question.question}-${questionIndex}`}
              className="bg-muted/30 space-y-3 rounded-xl border p-4"
              data-testid="quiz-question"
            >
              <legend className="font-medium">
                {questionIndex + 1}. {question.question}
              </legend>
              <div className="grid gap-2">
                {question.options.map((option, optionIndex) => {
                  const isCorrect =
                    revealed && optionIndex === question.correctAnswer;
                  const isWrong =
                    revealed && selected === optionIndex && !isCorrect;
                  return (
                    <button
                      key={`${option}-${optionIndex}`}
                      type="button"
                      disabled={revealed}
                      onClick={() =>
                        setAnswers((current) => ({
                          ...current,
                          [questionIndex]: optionIndex,
                        }))
                      }
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-colors ${
                        isCorrect
                          ? "border-emerald-500 bg-emerald-500/10"
                          : isWrong
                            ? "border-destructive bg-destructive/10"
                            : selected === optionIndex
                              ? "border-primary bg-primary/10"
                              : "hover:bg-muted"
                      }`}
                    >
                      <span className="flex-1">{option}</span>
                      {isCorrect ? (
                        <CheckCircle2
                          className="size-4 text-emerald-600"
                          aria-label={dict.documents.quizView.correct}
                        />
                      ) : isWrong ? (
                        <XCircle
                          className="text-destructive size-4"
                          aria-label={dict.documents.quizView.incorrect}
                        />
                      ) : null}
                    </button>
                  );
                })}
              </div>
              {revealed && question.explanation ? (
                <p className="text-muted-foreground text-sm">
                  <strong>{dict.documents.quizView.explanation}:</strong>{" "}
                  {question.explanation}
                </p>
              ) : null}
            </fieldset>
          );
        })}
      </div>

      {error ? (
        <p className="text-destructive text-sm" role="alert">
          {error}
        </p>
      ) : null}
      {revealed ? (
        <p className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm font-medium">
          {interpolate(dict.documents.quizView.score, {
            correct,
            total: result.questions.length,
          })}
        </p>
      ) : null}

      <div className="flex flex-wrap justify-end gap-2">
        {revealed ? (
          <Button type="button" variant="outline" onClick={restart}>
            <RotateCcw className="size-4" aria-hidden="true" />
            {dict.documents.quizView.restart}
          </Button>
        ) : null}
        <Button type="button" onClick={reveal} disabled={revealed}>
          {dict.documents.quizView.reveal}
        </Button>
        <Button type="button" variant="ghost" onClick={onClose}>
          {dict.documents.close}
        </Button>
      </div>
    </section>
  );
}
