import { Link } from 'react-router-dom';

const Landing = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <img
            src="https://t3.ftcdn.net/jpg/05/07/66/58/360_F_507665856_dFXIKJJ4SwROG0df8GNPBhqsZV44p6jn.jpg"
            alt="Ekates logo"
            className="w-12 h-12 rounded-md shadow-sm"
          />
          <span className="font-semibold text-lg">Ekates</span>
        </div>
        <nav className="hidden md:flex gap-6 text-sm text-gray-700">
          <Link to="/" aria-label="Home" className="hover:text-gray-900">Home</Link>
          <Link to="/students-auth" aria-label="Students" className="hover:text-gray-900">Students</Link>
          <Link to="/teachers-auth" aria-label="Teachers" className="hover:text-gray-900">Teachers</Link>
        </nav>
      </header>

      <main className="relative">
        {/* Background image with overlay */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          aria-hidden="true"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-white/80 via-white/60 to-transparent" aria-hidden="true" />

        <section className="relative z-10 max-w-5xl mx-auto px-6 py-12 flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1">
            <h1 className="text-4xl md:text-5xl font-extrabold leading-tight text-gray-900">
              Learn smarter. Teach better.
            </h1>
            <p className="mt-4 text-lg text-gray-700">
              Ekates brings lessons, tests, and live doubt support together in one
              modern platform for students and teachers.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row gap-4">
              <Link
                to="/students-auth"
                className="inline-flex items-center justify-center px-6 py-3 rounded-md bg-indigo-600 text-white font-medium shadow hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                aria-label="Continue as Student"
              >
                Get Started (Students)
              </Link>

              <Link
                to="/teachers-auth"
                className="inline-flex items-center justify-center px-6 py-3 rounded-md bg-white border border-gray-200 text-gray-800 hover:shadow-md"
                aria-label="Continue as Teacher"
              >
                I'm a Teacher
              </Link>
            </div>

            <ul className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-gray-600">
              <li>• Interactive tests and instant feedback</li>
              <li>• Live doubt resolution and teacher profiles</li>
              <li>• Secure student authentication</li>
              <li>• Clean, mobile-friendly UI</li>
            </ul>
          </div>

          <div className="w-full md:w-1/2 flex justify-center">
            <div className="w-80 bg-white/90 rounded-xl shadow-lg p-6 flex flex-col justify-center">
              <h3 className="text-xl font-semibold text-gray-900">Why choose Ekates</h3>
              <ul className="mt-3 text-sm text-gray-600 space-y-2">
                <li>• Personalized learning paths for every student</li>
                <li>• Real-time doubt support and teacher collaboration</li>
                <li>• Powerful analytics and progress reports</li>
              </ul>
              <div className="mt-4 flex gap-3">
                <Link to="/" className="inline-block px-4 py-2 bg-indigo-600 text-white rounded-md text-sm font-medium hover:bg-indigo-700">Explore features</Link>
                <Link to="/ask-doubt" className="inline-block px-4 py-2 border border-gray-200 rounded-md text-sm text-gray-700 hover:shadow">Doubt Arena</Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="mt-12 border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col md:flex-row items-center justify-between text-sm text-gray-600">
          <span>© {new Date().getFullYear()} Ekates — All rights reserved</span>
          <div className="flex gap-4 mt-3 md:mt-0">
            <a href="#" className="hover:text-gray-900">Privacy</a>
            <a href="#" className="hover:text-gray-900">Terms</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
