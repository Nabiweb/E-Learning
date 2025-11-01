import React, { useEffect, useState } from "react";
import { db, auth, firestore } from "../firebase";
import { doc, getDoc } from "firebase/firestore";
import { ref, onValue } from "firebase/database";
import { Link } from "react-router-dom";

const Home = () => {
  const [name, setName] = useState("Student");
  const [cards, setCards] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const loadName = async () => {
      // 1) try localStorage (legacy)
      const storedName = localStorage.getItem("studentName");
      if (storedName) {
        setName(storedName);
        return;
      }

      // 2) try saved loggedInUserId from auth flow
      const uid = localStorage.getItem("loggedInUserId") || auth?.currentUser?.uid;
      if (!uid) return;

      try {
        const userDoc = await getDoc(doc(firestore, "users", uid));
        if (userDoc.exists()) {
          const data = userDoc.data();
          const fullName = [data.firstName, data.lastName].filter(Boolean).join(" ");
          if (fullName) {
            setName(fullName);
            return;
          }
        }
      } catch (err) {
        console.error("Failed to load user name:", err);
      }
    };

    loadName();
  }, []);

  useEffect(() => {
    const postsRef = ref(db, "teacherPosts");
    onValue(postsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const cardArray = Object.entries(data).map(([id, value]) => ({
          id,
          ...value,
        }));
        setCards(cardArray);
      } else {
        setCards([]);
      }
    });
  }, []);

  const filteredCards = cards.filter(
    (card) =>
      card.topicName?.toLowerCase().includes(search.toLowerCase()) ||
      card.subjects?.join(" ").toLowerCase().includes(search.toLowerCase())
  );

  const teacherCount = new Set(cards.map((c) => c.teacherName)).size;
  const topicCount = cards.length;

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Welcome back, {name}</h1>
          <p className="text-sm text-gray-600 mt-1">Continue learning with curated topics and expert teachers.</p>
        </div>

        <div className="w-full md:w-1/2">
          <div className="flex items-center gap-3 bg-white border border-gray-200 rounded-md shadow-sm p-2">
            <input
              type="text"
              placeholder="Search topics, subjects, or teacher..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 px-3 py-2 text-sm focus:outline-none"
            />
            <button
              onClick={() => {}}
              className="px-4 py-2 bg-indigo-600 text-white rounded-md text-sm hover:bg-indigo-700"
              aria-label="Search"
            >
              Search
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white p-4 rounded-lg shadow flex flex-col">
          <span className="text-sm text-gray-500">Topics</span>
          <span className="mt-2 text-2xl font-semibold text-gray-900">{topicCount}</span>
        </div>
        <div className="bg-white p-4 rounded-lg shadow flex flex-col">
          <span className="text-sm text-gray-500">Teachers</span>
          <span className="mt-2 text-2xl font-semibold text-gray-900">{teacherCount}</span>
        </div>
        <div className="bg-white p-4 rounded-lg shadow flex flex-col">
          <span className="text-sm text-gray-500">Account</span>
          <Link to="/students-auth" className="mt-2 text-indigo-600 font-medium">Manage profile</Link>
        </div>
      </div>

      <section className="space-y-6">
        {filteredCards.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredCards.map((card) => (
              <article key={card.id} className="bg-white rounded-lg shadow p-5 flex gap-4">
                <img
                  src={card.teacherImage || "https://via.placeholder.com/96"}
                  alt={card.teacherName || "Teacher"}
                  className="w-24 h-24 rounded-full object-cover flex-shrink-0"
                />

                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <h2 className="text-lg font-semibold text-gray-900">{card.topicName || "Untitled Topic"}</h2>
                      <p className="text-sm text-gray-600">by <span className="font-medium text-gray-800">{card.teacherName}</span></p>
                    </div>
                    <div className="text-right text-sm text-gray-500">{card.testId ? "Test available" : "No test"}</div>
                  </div>

                  <p className="mt-3 text-sm text-gray-700">
                    {card.description ? (card.description.length > 120 ? card.description.slice(0, 120) + "..." : card.description) : "No description provided."}
                  </p>

                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex flex-wrap gap-2">
                      {card.subjects?.map((s, i) => (
                        <span key={i} className="text-xs bg-gray-100 text-gray-800 px-2 py-1 rounded">{s}</span>
                      ))}
                    </div>

                    <div className="flex items-center gap-3">
                      <Link to={`/teachers-profile/${card.id}`} className="text-sm text-indigo-600 hover:underline">Teacher profile</Link>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500">No topics or teachers found.</p>
        )}
      </section>
    </div>
  );
};

export default Home;


