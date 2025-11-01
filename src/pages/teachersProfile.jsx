import React, { useState, useEffect } from "react";
import { db, auth } from "../firebase";
import { ref, onValue, update, get } from "firebase/database";
import { useParams, useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";

const TeachersProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [teacherName, setTeacherName] = useState("");
  const [teacherImage, setTeacherImage] = useState("");
  const [subjects, setSubjects] = useState("");
  const [topicName, setTopicName] = useState("");
  const [description, setDescription] = useState("");
  const [testId, setTestId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isOwner, setIsOwner] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });

  const userRole = localStorage.getItem("userRole"); // Retrieve user role (student or teacher)

  useEffect(() => {
    if (!auth.currentUser) {
      navigate("/teachers-auth");
      return;
    }

    const teacherRef = ref(db, `teacherPosts/${id}`);
    onValue(teacherRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setIsOwner(data.createdBy === auth.currentUser.uid);
        setTeacherName(data.teacherName);
        setTeacherImage(data.teacherImage);
        setSubjects(data.subjects.join(", "));
        setTopicName(data.topicName);
        setDescription(data.description);
        setTestId(data.testId);
        setLoading(false);
      } else {
        setError("Profile not found.");
        setLoading(false);
      }
    });
  }, [id, navigate]);

  const checkTestIdUnique = async (testIdToCheck, currentPostId) => {
    const postsRef = ref(db, "teacherPosts");
    const snapshot = await get(postsRef);
    const posts = snapshot.val();
    if (posts) {
      return !Object.entries(posts).some(
        ([postId, post]) => post.testId === testIdToCheck && postId !== currentPostId
      );
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!teacherName || !teacherImage || !subjects || !topicName || !description || !testId) {
      alert("Please fill all required fields.");
      return;
    }

    const isTestIdUnique = await checkTestIdUnique(testId, id);
    if (!isTestIdUnique) {
      setError("This Test ID is already in use by another teacher. Please choose a different one.");
      return;
    }

    try {
      const teacherRef = ref(db, `teacherPosts/${id}`);
      await update(teacherRef, {
        teacherName,
        teacherImage,
        subjects: subjects.split(",").map((s) => s.trim()),
        topicName,
        description,
        testId,
        createdBy: auth.currentUser.uid,
      });

      setMessage({ text: "Profile updated successfully!", type: "success" });
      setIsEditing(false);
      setError("");
      setTimeout(() => setMessage({ text: "", type: "" }), 4000);
    } catch (err) {
      setError("Failed to update profile. Please try again.");
      console.error(err);
    }
  };

  if (loading) {
    return <p className="text-center mt-10 text-gray-500">Loading...</p>;
  }

  if (error) {
    return <p className="text-center mt-10 text-red-500">{error}</p>;
  }

  return (
    <div className="max-w-4xl mx-auto p-6 mt-10">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Teacher Profile</h2>
        {isOwner && !isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="bg-green-600 text-white font-semibold rounded px-4 py-2"
          >
            Edit Profile
          </button>
        )}
      </div>

      {/* inline message */}
      {message.text && (
        <div
          className={`mb-4 p-3 rounded ${message.type === "success" ? "bg-green-50 border border-green-200 text-green-800" : "bg-red-50 border border-red-200 text-red-800"}`}
        >
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left: profile card */}
        <aside className="col-span-1 bg-white shadow rounded-lg p-5 flex flex-col items-center text-center">
          <img src={teacherImage} alt={teacherName} className="w-28 h-28 rounded-full object-cover mb-4" />
          <h3 className="text-xl font-semibold">{teacherName}</h3>
          <p className="text-sm text-gray-600 mt-1">{subjects}</p>
          <div className="mt-4 w-full">
            <div className="text-sm text-gray-500">Topic</div>
            <div className="font-medium text-gray-900">{topicName}</div>
          </div>
          <div className="mt-4 w-full">
            <div className="text-sm text-gray-500">Test ID</div>
            <div className="font-medium text-gray-900">{testId || "—"}</div>
          </div>
          <Link to={`/video-call/${testId}`} className="mt-5 w-full inline-flex items-center justify-center bg-red-600 text-white rounded px-3 py-2">1:1 Video Session</Link>
        </aside>

        {/* Right: editable details */}
        <main className="col-span-2 bg-white shadow rounded-lg p-6">
          {isEditing ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col">
                  <span className="text-sm text-gray-600 mb-1">Teacher name</span>
                  <input
                    type="text"
                    placeholder="Teacher Name"
                    className="w-full border px-3 py-2 rounded"
                    value={teacherName}
                    onChange={(e) => setTeacherName(e.target.value)}
                  />
                </label>

                <label className="flex flex-col">
                  <span className="text-sm text-gray-600 mb-1">Profile picture URL</span>
                  <input
                    type="text"
                    placeholder="Profile Pic URL"
                    className="w-full border px-3 py-2 rounded"
                    value={teacherImage}
                    onChange={(e) => setTeacherImage(e.target.value)}
                  />
                </label>
              </div>

              <label className="flex flex-col">
                <span className="text-sm text-gray-600 mb-1">Subjects (comma separated)</span>
                <input
                  type="text"
                  placeholder="Subjects (e.g. Math, Physics)"
                  className="w-full border px-3 py-2 rounded"
                  value={subjects}
                  onChange={(e) => setSubjects(e.target.value)}
                />
              </label>

              <label className="flex flex-col">
                <span className="text-sm text-gray-600 mb-1">Topic name</span>
                <input
                  type="text"
                  placeholder="Topic Name"
                  className="w-full border px-3 py-2 rounded"
                  value={topicName}
                  onChange={(e) => setTopicName(e.target.value)}
                />
              </label>

              <label className="flex flex-col">
                <span className="text-sm text-gray-600 mb-1">Description</span>
                <textarea
                  placeholder="Description of the Topic"
                  className="w-full border px-3 py-2 rounded"
                  rows={5}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col">
                  <span className="text-sm text-gray-600 mb-1">Test ID</span>
                  <input
                    type="text"
                    placeholder="testId"
                    className="w-full border px-3 py-2 rounded"
                    value={testId}
                    onChange={(e) => setTestId(e.target.value)}
                  />
                </label>

                <div className="flex items-end gap-3">
                  <button
                    type="submit"
                    className="bg-blue-600 text-white font-semibold rounded px-4 py-2 w-full"
                  >
                    Save changes
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="bg-gray-200 text-gray-800 rounded px-4 py-2 w-full"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold">About this topic</h3>
                <p className="mt-2 text-gray-700">{description || "No description provided."}</p>
              </div>

              <div>
                <h4 className="text-sm text-gray-500">Subjects</h4>
                <div className="mt-2 flex flex-wrap gap-2">
                  {subjects.split(",").map((s, i) => (
                    <span key={i} className="text-xs bg-gray-100 text-gray-800 px-2 py-1 rounded">{s.trim()}</span>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 mt-4">
                <Link to={`/video-call/${testId}`} className="inline-flex items-center px-4 py-2 bg-red-600 text-white rounded">1:1 Video Session</Link>
                {userRole === "student" && (
                  <>
                    <Link to="/ask-doubt" className="inline-flex items-center px-4 py-2 bg-gray-900 text-white rounded">Ask Your Doubt</Link>
                    <Link to="/students-test" className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded">Give a Test</Link>
                  </>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default TeachersProfile;

