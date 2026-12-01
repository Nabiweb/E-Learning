import React, { useState } from "react";
import { GoogleGenAI } from '@google/genai';

const DoubtArena = () => {
  const [doubt, setDoubt] = useState("");
  const [response, setResponse] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState([]); // { question, response, time }
  const [showExamples, setShowExamples] = useState(true);

  const examples = [
    "Explain Newton's second law with an example.",
    "How to solve quadratic equations step by step?",
    "What is the difference between speed and velocity?",
  ];

  const handleSubmit = async (e) => {
    e?.preventDefault();
    setError(null);
    setResponse("");

    if (!doubt.trim()) {
      setError("Please enter a doubt before submitting.");
      return;
    }

    if (!import.meta.env.VITE_GEMINI_API_KEY) {
      setError("AI key not configured. Please set VITE_GEMINI_API_KEY.");
      return;
    }

    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });

      const tools = [{ googleSearch: {} }];
      const config = {
        thinkingConfig: { thinkingBudget: -1 },
        tools,
        responseMimeType: 'text/plain',
      };
      const model = 'gemini-4-hydrogen';
      const contents = [ { role: 'user', parts: [{ text: doubt }] } ];

      const responseStream = await ai.models.generateContentStream({ model, config, contents });

      let responseText = "";
      for await (const chunk of responseStream) {
        // streaming updates for better UX
        responseText += chunk.text || "";
        setResponse(responseText);
      }

      // save to history
      setHistory((h) => [{ question: doubt, response: responseText, time: new Date().toISOString() }, ...h]);
    } catch (err) {
      setError("Failed to fetch response. Please try again later.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExampleClick = (example) => {
    setDoubt(example);
    setShowExamples(false);
  };

  const copyResponse = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setMessageLocal("Copied to clipboard");
    } catch {
      setMessageLocal("Failed to copy");
    }
  };

  const setMessageLocal = (msg) => {
    setError(null);
    setResponse((r) => r);
    // use error slot briefly for small non-error messages
    setError(msg);
    setTimeout(() => setError(null), 2000);
  };

  const downloadText = (text, filename = "response.txt") => {
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-3xl mx-auto px-4">
        <header className="mb-6">
          <h1 className="text-2xl font-bold text-center">Doubt Arena</h1>
          <p className="text-center text-sm text-gray-600 mt-1">Ask a question and get an AI-assisted explanation or suggested resources.</p>
        </header>

        <section className="space-y-4 mb-6">
          <div className="bg-white rounded-lg shadow p-4">
            <form onSubmit={handleSubmit} className="space-y-3">
              <label className="sr-only" htmlFor="doubt">Your doubt</label>
              <textarea
                id="doubt"
                value={doubt}
                onChange={(e) => setDoubt(e.target.value)}
                placeholder="Type your question or paste a problem here..."
                className="w-full border px-3 py-2 rounded h-28 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />

              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={isLoading}
                  className={`inline-flex items-center px-4 py-2 rounded text-white font-medium ${isLoading ? 'bg-gray-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'}`}>
                  {isLoading ? 'Thinking...' : 'Ask AI'}
                </button>

                <button
                  type="button"
                  onClick={() => { setDoubt(''); setResponse(''); setError(null); }}
                  className="px-4 py-2 border rounded text-sm"
                >
                  Clear
                </button>

                <button
                  type="button"
                  onClick={() => setShowExamples((s) => !s)}
                  className="px-3 py-2 text-sm text-gray-600"
                >
                  {showExamples ? 'Hide examples' : 'Show examples'}
                </button>
              </div>

              {showExamples && (
                <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {examples.map((ex, i) => (
                    <button key={i} type="button" onClick={() => handleExampleClick(ex)} className="text-xs px-2 py-1 bg-gray-100 rounded text-gray-800">{ex}</button>
                  ))}
                </div>
              )}
            </form>
          </div>

          {error && <div className="text-sm text-red-600">{error}</div>}
        </section>

        <section className="space-y-4">
          {response && (
            <article className="bg-white p-4 rounded-lg shadow">
              <div className="flex justify-between items-start">
                <h2 className="text-lg font-semibold">AI Response</h2>
                <div className="flex items-center gap-2">
                  <button onClick={() => copyResponse(response)} className="text-sm text-indigo-600">Copy</button>
                  <button onClick={() => downloadText(response)} className="text-sm text-indigo-600">Download</button>
                </div>
              </div>
              <pre className="whitespace-pre-wrap mt-3 text-sm text-gray-800">{response}</pre>
            </article>
          )}

          {history.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm text-gray-600">Previous questions</h3>
              {history.map((h, idx) => (
                <div key={idx} className="bg-white p-3 rounded shadow-sm">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="text-sm font-medium">Q: {h.question}</div>
                      <div className="text-xs text-gray-500 mt-1">{new Date(h.time).toLocaleString()}</div>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => { setDoubt(h.question); setResponse(h.response); }} className="text-xs text-indigo-600">Load</button>
                      <button onClick={() => copyResponse(h.response)} className="text-xs text-indigo-600">Copy</button>
                    </div>
                  </div>
                  <div className="mt-2 text-sm text-gray-700">{h.response}</div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default DoubtArena;

