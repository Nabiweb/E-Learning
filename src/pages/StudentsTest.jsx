import React, { useState, useEffect } from "react";
import { db } from "../firebase";
import { ref, onValue } from "firebase/database";

const StudentsTest = () => {
  const [testId, setTestId] = useState("");
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });

  const loadTest = () => {
    if (!testId) {
      setMessage({ text: "Please enter a Test ID.", type: "error" });
      setTimeout(() => setMessage({ text: "", type: "" }), 3000);
      return;
    }

    const testRef = ref(db, `tests/${testId}`);
    onValue(testRef, (snapshot) => {
      const data = snapshot.val();
      if (data && data.questions) {
        setQuestions(data.questions);
        setLoaded(true);
        setAnswers({});
        setSubmitted(false);
        setScore(0);
      } else {
        setMessage({ text: "No test found for this ID.", type: "error" });
        setTimeout(() => setMessage({ text: "", type: "" }), 3000);
        setLoaded(false);
        setQuestions([]);
      }
    });
  };

  const handleOptionChange = (qIndex, optionLetter) => {
    setAnswers({ ...answers, [qIndex]: optionLetter });
  };

  const handleSubmit = () => {
    // ensure all questions are answered
    const total = questions.length;
    const answeredCount = Object.keys(answers).length;
    if (answeredCount < total) {
      setMessage({ text: `Please answer all ${total} questions before submitting.`, type: "error" });
      setTimeout(() => setMessage({ text: "", type: "" }), 3000);
      return;
    }

    let scoreCount = 0;
    questions.forEach((q, idx) => {
      if (answers[idx] && answers[idx] === q.correctAnswer) scoreCount++;
    });

    setScore(scoreCount);
    setSubmitted(true);
    setMessage({ text: `You scored ${scoreCount} / ${total}`, type: "success" });
    setTimeout(() => setMessage({ text: "", type: "" }), 4000);
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white shadow mt-10 rounded">
      <h2 className="text-3xl font-bold mb-6 text-center">Student Test</h2>
      <div className="mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            placeholder="Enter Test ID"
            className="col-span-2 w-full border px-3 py-2 rounded"
            value={testId}
            onChange={(e) => setTestId(e.target.value)}
            aria-label="Test ID"
          />
          <button
            onClick={loadTest}
            className="bg-blue-600 text-white px-6 py-2 rounded w-full"
            aria-label="Load Test"
          >
            Load Test
          </button>
        </div>

        {message.text && (
          <div className={`mt-3 p-3 rounded ${message.type === "success" ? "bg-green-50 border border-green-200 text-green-800" : "bg-red-50 border border-red-200 text-red-800"}`}>
            {message.text}
          </div>
        )}
      </div>

      {loaded && questions.length > 0 && (
        <form className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">Questions: {questions.length}</div>
            <div className="text-sm text-gray-600">Answered: {Object.keys(answers).length}</div>
          </div>

          {questions.map((q, idx) => (
            <div key={idx} className="border p-4 rounded bg-gray-50">
              <h3 className="font-semibold mb-2">
                {idx + 1}. {q.question}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {["A", "B", "C", "D"].map((opt, optIdx) => {
                  const selected = answers[idx] === opt;
                  const correct = q.correctAnswer === opt;
                  let optionClass = "px-3 py-2 border rounded w-full flex items-center";

                  if (submitted) {
                    if (selected && correct) optionClass += " bg-green-200 border-green-500";
                    else if (selected && !correct) optionClass += " bg-red-200 border-red-500";
                    else if (correct) optionClass += " bg-green-100";
                    else optionClass += " bg-white";
                  }

                  return (
                    <label key={optIdx} className={optionClass}>
                      <input
                        type="radio"
                        name={`q-${idx}`}
                        value={opt}
                        disabled={submitted}
                        className="mr-3"
                        checked={selected}
                        onChange={() => handleOptionChange(idx, opt)}
                      />
                      <div>
                        <div className="text-sm font-medium">{opt}. {q.options[optIdx]}</div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          ))}

          {!submitted ? (
            <div className="flex gap-3">
              <button
                type="button"
                className="bg-green-600 text-white px-6 py-2 rounded flex-1"
                onClick={handleSubmit}
                disabled={Object.keys(answers).length < questions.length}
                title={Object.keys(answers).length < questions.length ? "Answer all questions to enable submit" : "Submit Test"}
              >
                Submit Test
              </button>
              <button
                type="button"
                className="border px-6 py-2 rounded flex-1"
                onClick={() => {
                  setAnswers({});
                  setSubmitted(false);
                  setScore(0);
                }}
              >
                Clear Answers
              </button>
            </div>
          ) : (
            <div className="text-center">
              <div className="text-xl font-semibold text-green-600">You scored {score} out of {questions.length}</div>
              <div className="mt-3 flex gap-3 justify-center">
                <button
                  className="bg-blue-600 text-white px-4 py-2 rounded"
                  onClick={() => {
                    // retake: clear answers and score
                    setSubmitted(false);
                    setAnswers({});
                    setScore(0);
                    setMessage({ text: "You can retake the test now.", type: "success" });
                    setTimeout(() => setMessage({ text: "", type: "" }), 3000);
                  }}
                >
                  Retake
                </button>
                <button
                  className="border px-4 py-2 rounded"
                  onClick={() => {
                    // close test view
                    setLoaded(false);
                    setQuestions([]);
                    setAnswers({});
                    setSubmitted(false);
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </form>
      )}
    </div>
  );
};

export default StudentsTest;


