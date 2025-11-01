import React, { useState, useEffect } from "react";
import { db, auth } from "../firebase";
import { ref, push, onValue, get } from "firebase/database";
import { Link, useNavigate } from "react-router-dom";

const TeachersHome = () => {
  const [teacherName, setTeacherName] = useState("");
  const [teacherImage, setTeacherImage] = useState("");
  const [subjects, setSubjects] = useState("");
  const [topicName, setTopicName] = useState("");
  const [description, setDescription] = useState("");
  const [testId, setTestId] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState({ text: "", type: "" });

  const navigate = useNavigate();

  useEffect(() => {
    const postsRef = ref(db, "teacherPosts");
    onValue(postsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const postArray = Object.entries(data).map(([id, value]) => ({
          id,
          ...value,
        }));
        setPosts(postArray);
      } else {
        setPosts([]);
      }
    });
  }, []);

  const checkTestIdUnique = async (testIdToCheck) => {
    const postsRef = ref(db, "teacherPosts");
    const snapshot = await get(postsRef);
    const posts = snapshot.val();
    if (posts) {
      return !Object.values(posts).some((post) => post.testId === testIdToCheck);
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!teacherName || !teacherImage || !subjects || !topicName || !description || !testId) {
      setMessage({ text: "Please fill all required fields.", type: "error" });
      return;
    }

    if (!auth.currentUser) {
      setMessage({ text: "You must be logged in to create a post.", type: "error" });
      navigate("/login");
      return;
    }

    const isTestIdUnique = await checkTestIdUnique(testId);
    if (!isTestIdUnique) {
      setError("This Test ID is already in use by another teacher. Please choose a different one.");
      return;
    }

    try {
      const postRef = ref(db, "teacherPosts");
      const newPostRef = await push(postRef, {
        teacherName,
        teacherImage,
        subjects: subjects.split(",").map((s) => s.trim()),
        topicName,
        description,
        testId,
        createdBy: auth.currentUser.uid,
      });

      const newPostId = newPostRef.key;

      setTeacherName("");
      setTeacherImage("");
      setSubjects("");
      setTopicName("");
      setDescription("");
      setTestId("");
      setError("");
      setMessage({ text: "Post created successfully.", type: "success" });
      setTimeout(() => setMessage({ text: "", type: "" }), 4000);

      navigate(`/teachers-profile/${newPostId}`);
    } catch (error) {
      console.error("Error creating post:", error);
      setError("Failed to create post. Please try again.");
      setMessage({ text: "Failed to create post. Please try again.", type: "error" });
    }
  };

  const filteredPosts = posts.filter((post) =>
    post.teacherName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (post.topicName || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto p-6 mt-10">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Teacher Dashboard</h2>
        <div className="flex gap-3">
          <Link to="/test" className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded">Make a Test</Link>
          <Link to="/teachers-home" className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded">New Profile</Link>
        </div>
      </div>

      {/* inline message */}
      {message.text && (
        <div className={`mb-4 p-3 rounded ${message.type === "success" ? "bg-green-50 border border-green-200 text-green-800" : "bg-red-50 border border-red-200 text-red-800"}`}>
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: creation form */}
        <aside className="col-span-1 bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-3">Create / Update Post</h3>
          {error && <div className="mb-3 text-red-600 text-sm">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Teacher name</label>
              <input type="text" className="w-full border px-3 py-2 rounded" value={teacherName} onChange={(e) => setTeacherName(e.target.value)} />
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Profile picture URL</label>
              <input type="text" className="w-full border px-3 py-2 rounded" value={teacherImage} onChange={(e) => setTeacherImage(e.target.value)} />
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Subjects (comma separated)</label>
              <input type="text" className="w-full border px-3 py-2 rounded" value={subjects} onChange={(e) => setSubjects(e.target.value)} />
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Topic name</label>
              <input type="text" className="w-full border px-3 py-2 rounded" value={topicName} onChange={(e) => setTopicName(e.target.value)} />
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Description</label>
              <textarea rows={4} className="w-full border px-3 py-2 rounded" value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Test ID</label>
              <input type="text" className="w-full border px-3 py-2 rounded" value={testId} onChange={(e) => setTestId(e.target.value)} />
            </div>

            <button type="submit" className="w-full bg-blue-600 text-white rounded py-2">Publish Post</button>
          </form>
        </aside>

        {/* Right: posts list */}
        <main className="col-span-2">
          <div className="bg-white shadow rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Your / Other Teachers' Posts</h3>
              <div className="w-1/3">
                <input type="text" placeholder="Search by teacher or topic..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full border px-3 py-2 rounded" />
              </div>
            </div>

            <div className="space-y-4">
              {filteredPosts.map((post) => (
                <div key={post.id} className="flex items-start gap-4 bg-gray-50 p-4 rounded">
                  <img src={post.teacherImage || "https://via.placeholder.com/80"} alt={post.teacherName} className="w-16 h-16 rounded-full object-cover flex-shrink-0" />
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-semibold text-gray-900">{post.topicName}</h4>
                        <p className="text-sm text-gray-600">{post.teacherName}</p>
                      </div>
                      <div className="text-sm text-gray-500">{post.testId ? "Test: " + post.testId : "No test"}</div>
                    </div>

                    <p className="mt-2 text-sm text-gray-700">{post.description ? (post.description.length > 150 ? post.description.slice(0, 150) + "..." : post.description) : "No description."}</p>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex gap-2">
                        {(post.subjects || []).map((s, i) => (
                          <span key={i} className="text-xs bg-gray-100 px-2 py-1 rounded">{s}</span>
                        ))}
                      </div>

                      <div className="flex gap-3">
                        <Link to={`/teachers-profile/${post.id}`} className="text-indigo-600 text-sm hover:underline">View profile</Link>
                        {post.createdBy === auth.currentUser?.uid && (
                          <Link to={`/teachers-profile/${post.id}`} className="text-sm bg-red-600 text-white px-3 py-1 rounded">Edit</Link>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {filteredPosts.length === 0 && (
                <p className="text-center text-gray-500">No teachers found.</p>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default TeachersHome;


