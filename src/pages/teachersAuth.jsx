import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { setDoc, doc } from 'firebase/firestore';
import { auth, firestore } from "../firebase";

const TeachersAuth = () => {
  const [isSignUp, setIsSignUp] = useState(true);
  const [signUpData, setSignUpData] = useState({ email: '', password: '', firstName: '', lastName: '' });
  const [signInData, setSignInData] = useState({ email: '', password: '' });
  const [message, setMessage] = useState({ text: '', type: '' });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  // Show message with fade-out effect
  const showMessage = (text, type) => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 5000);
  };

  // Handle sign-up form submission
  const handleSignUp = async (e) => {
    e.preventDefault();
    const { email, password, firstName, lastName } = signUpData;

    // Basic validation
    if (password.length < 6) {
      showMessage('Password must be at least 6 characters long', 'error');
      return;
    }

    if (!firstName.trim() || !lastName.trim()) {
      showMessage('Please enter both first and last name', 'error');
      return;
    }

    setIsLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      const userData = {
        email,
        firstName,
        lastName,
        role: 'teacher',
        joinedAt: new Date().toISOString()
      };

      await setDoc(doc(firestore, 'users', user.uid), userData);
      showMessage('Teacher account created successfully!', 'success');
      setTimeout(() => navigate('/teachers-home'), 1500);
    } catch (error) {
      if (error.code === 'auth/email-already-in-use') {
        showMessage('Email address already exists', 'error');
      } else {
        showMessage('Unable to create account', 'error');
        console.error('Sign-up error:', error);
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Handle sign-in form submission
  const handleSignIn = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const { email, password } = signInData;
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      localStorage.setItem('loggedInUserId', userCredential.user.uid);
      localStorage.setItem('userRole', 'teacher');
      showMessage('Login successful!', 'success');
      setTimeout(() => navigate('/teachers-home'), 1500);
    } catch (error) {
      if (error.code === 'auth/wrong-password') {
        showMessage('Incorrect password', 'error');
      } else if (error.code === 'auth/user-not-found') {
        showMessage('Account does not exist', 'error');
      } else {
        showMessage('An error occurred', 'error');
        console.error('Sign-in error:', error);
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Handle input changes
  const handleSignUpChange = (e) => {
    setSignUpData({ ...signUpData, [e.target.name]: e.target.value });
  };

  const handleSignInChange = (e) => {
    setSignInData({ ...signInData, [e.target.name]: e.target.value });
  };

  return (
    <div className='min-h-screen flex flex-col bg-gray-50'>
      <main className='flex-1 flex flex-col items-center justify-center p-4'>
        <div className='w-full max-w-md bg-white rounded-lg shadow-md p-6'>
          <div className="flex justify-center items-center">
            <img 
              src="https://img.icons8.com/?size=100&id=VPahQZa1Dl8N&format=png&color=000000" 
              className="w-16 h-16 mb-4" 
              alt="Teacher Authentication"
            />
          </div>

          <h2 className="text-2xl font-bold text-center mb-2">
            {isSignUp ? 'Create Teacher Account' : 'Welcome Back, Teacher!'}
          </h2>
          <p className="text-center text-gray-600 text-sm mb-6">
            {isSignUp ? 'Join our teaching community' : 'Sign in to access your dashboard'}
          </p>

          {message.text && (
            <div
              className={`mb-4 p-3 rounded text-sm transition-all duration-300 ${
                message.type === 'success' 
                  ? 'bg-green-50 text-green-800 border border-green-200' 
                  : 'bg-red-50 text-red-800 border border-red-200'
              }`}
            >
              {message.text}
            </div>
          )}

          {isSignUp ? (
            <form onSubmit={handleSignUp}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="firstName">
                    First Name
                  </label>
                  <input
                    type="text"
                    id="firstName"
                    name="firstName"
                    value={signUpData.firstName}
                    onChange={handleSignUpChange}
                    className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="lastName">
                    Last Name
                  </label>
                  <input
                    type="text"
                    id="lastName"
                    name="lastName"
                    value={signUpData.lastName}
                    onChange={handleSignUpChange}
                    className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    required
                  />
                </div>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="rEmail">
                  Email
                </label>
                <input
                  type="email"
                  id="rEmail"
                  name="email"
                  value={signUpData.email}
                  onChange={handleSignUpChange}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  required
                />
              </div>
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="rPassword">
                  Password
                </label>
                <input
                  type="password"
                  id="rPassword"
                  name="password"
                  value={signUpData.password}
                  onChange={handleSignUpChange}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  required
                  minLength={6}
                />
                <p className="mt-1 text-xs text-gray-500">Must be at least 6 characters long</p>
              </div>
              <button
                type="submit"
                disabled={isLoading}
                className={`w-full py-2 px-4 rounded-md text-white font-medium transition-colors ${
                  isLoading ? 'bg-emerald-400 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700'
                }`}
              >
                {isLoading ? 'Creating Account...' : 'Create Teacher Account'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignIn}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="email">
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={signInData.email}
                  onChange={handleSignInChange}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  required
                />
              </div>
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="password">
                  Password
                </label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={signInData.password}
                  onChange={handleSignInChange}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={isLoading}
                className={`w-full py-2 px-4 rounded-md text-white font-medium transition-colors ${
                  isLoading ? 'bg-emerald-400 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700'
                }`}
              >
                {isLoading ? 'Signing In...' : 'Sign In'}
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-sm text-gray-600">
            {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              type="button"
              onClick={() => setIsSignUp(!isSignUp)}
              className="text-emerald-600 hover:text-emerald-800 font-medium transition-colors"
            >
              {isSignUp ? 'Sign In' : 'Sign Up'}
            </button>
          </p>
        </div>
      </main>
      
      <footer className='p-4'>
        <div className='max-w-md mx-auto'>
          <Link 
            to='/students-auth' 
            className='bg-blue-600 flex items-center justify-center text-white font-semibold rounded px-4 py-3 w-full text-base hover:bg-blue-700 transition-colors'
          >
            Sign Up as a Student
          </Link>
        </div>
      </footer>
    </div>
  );
};

export default TeachersAuth;
