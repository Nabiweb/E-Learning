import React, { useEffect, useState } from "react";
import { db } from "../firebase";
import { ref, set } from "firebase/database";

const defaultQuestion = () => ({ question: "", options: ["", "", "", ""], correctAnswer: "A" });

const Test = () => {
  const [testId, setTestId] = useState("");
  const [numberOfQuestions, setNumberOfQuestions] = useState(5);
  const [questions, setQuestions] = useState(Array.from({ length: 5 }, () => defaultQuestion()));
  const [message, setMessage] = useState({ text: "", type: "" });

  useEffect(() => {
    // Ensure questions array matches numberOfQuestions
    setQuestions((prev) => {
      const next = [...prev];
      while (next.length < numberOfQuestions) next.push(defaultQuestion());
      if (next.length > numberOfQuestions) next.length = numberOfQuestions;
      return next;
    });
  }, [numberOfQuestions]);

  const handleNumberChange = (e) => {
    const parsed = parseInt(e.target.value, 10);
    const newCount = isNaN(parsed) ? 1 : Math.max(1, parsed);
    setNumberOfQuestions(newCount);
  };

  const handleQuestionChange = (index, field, value) => {
    setQuestions((prev) => {
      const updated = prev.map((q, i) => ({ ...q }));
      if (field === "question") updated[index].question = value;
      else if (field === "correctAnswer") updated[index].correctAnswer = value;
      else updated[index].options[field] = value;
      return updated;
    });
  };

  const validate = () => {
    if (!testId.trim()) return "Please enter a Test ID.";
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.question.trim()) return `Question ${i + 1}: text is required.`;
      if (q.options.some((o) => !o.trim())) return `Question ${i + 1}: all options are required.`;
      if (!["A", "B", "C", "D"].includes(q.correctAnswer)) return `Question ${i + 1}: select a valid correct answer.`;
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) {
      setMessage({ text: err, type: "error" });
      return;
    }

    try {
      const testRef = ref(db, `tests/${testId}`);
      await set(testRef, { questions });
      setMessage({ text: "Test submitted successfully!", type: "success" });

      // reset to defaults after success
      setTestId("");
      setNumberOfQuestions(5);
      setQuestions(Array.from({ length: 5 }, () => defaultQuestion()));

      setTimeout(() => setMessage({ text: "", type: "" }), 4000);
    } catch (error) {
      console.error("Error saving test:", error);
      setMessage({ text: "Failed to submit test. Try again.", type: "error" });
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white shadow mt-10 rounded">
      <h2 className="text-3xl font-bold mb-4 text-center">Create MCQ Test</h2>

      {message.text && (
        <div className={`mb-4 p-3 rounded ${message.type === "success" ? "bg-green-50 border border-green-200 text-green-800" : "bg-red-50 border border-red-200 text-red-800"}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="col-span-2">
            <div className="text-sm text-gray-600 mb-1">Test ID</div>
            <input
              type="text"
              placeholder="Unique test identifier"
              className="w-full border px-3 py-2 rounded"
              value={testId}
              onChange={(e) => setTestId(e.target.value)}
            />
          </label>

          <label>
            <div className="text-sm text-gray-600 mb-1">Number of questions</div>
            <input
              type="number"
              min={1}
              className="w-full border px-3 py-2 rounded"
              value={numberOfQuestions}
              onChange={handleNumberChange}
            />
          </label>
        </div>

        <div className="space-y-4">
          {questions.map((q, idx) => (
            <section key={idx} className="border p-4 rounded bg-gray-50">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">Question {idx + 1}</h3>
                <div className="text-sm text-gray-500">Answer: <span className="font-medium">{q.correctAnswer}</span></div>
              </div>

              <div className="mt-3">
                <input
                  type="text"
                  placeholder="Enter question"
                  className="w-full mb-3 border px-3 py-2 rounded"
                  value={q.question}
                  onChange={(e) => handleQuestionChange(idx, "question", e.target.value)}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {q.options.map((opt, optIdx) => (
                    <div key={optIdx} className="flex items-center gap-3">
                      <div className="w-8 text-sm font-medium">{String.fromCharCode(65 + optIdx)}</div>
                      <input
                        type="text"
                        placeholder={`Option ${String.fromCharCode(65 + optIdx)}`}
                        className="flex-1 border px-3 py-2 rounded"
                        value={opt}
                        onChange={(e) => handleQuestionChange(idx, optIdx, e.target.value)}
                      />
                    </div>
                  ))}
                </div>

                <div className="mt-3">
                  <label className="text-sm text-gray-600 mr-2">Correct answer</label>
                  <select
                    value={q.correctAnswer}
                    onChange={(e) => handleQuestionChange(idx, "correctAnswer", e.target.value)}
                    className="border px-3 py-2 rounded"
                  >
                    <option value="A">A</option>
                    <option value="B">B</option>
                    <option value="C">C</option>
                    <option value="D">D</option>
                  </select>
                </div>
              </div>
            </section>
          ))}
        </div>

        <div className="flex gap-3">
          <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded flex-1">Submit Test</button>
          <button
            type="button"
            onClick={() => {
              setTestId("");
              setNumberOfQuestions(5);
              setQuestions(Array.from({ length: 5 }, () => defaultQuestion()));
              setMessage({ text: "Form reset.", type: "success" });
              setTimeout(() => setMessage({ text: "", type: "" }), 2000);
            }}
            className="border px-6 py-2 rounded flex-1"
          >
            Reset
          </button>
        </div>
      </form>
    </div>
  );
};

export default Test;





