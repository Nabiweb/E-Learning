import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ZegoUIKitPrebuilt } from '@zegocloud/zego-uikit-prebuilt';

// Generate a random ID for the user
const generateRandomId = (length = 5) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  return Array.from(
    { length },
    () => chars.charAt(Math.floor(Math.random() * chars.length))
  ).join('');
};

const Call = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!roomId) {
      setError('Invalid room ID. Please check your link and try again.');
      setIsLoading(false);
    }
  }, [roomId]);

  const initializeVideoCall = async (element) => {
    try {
      const appID = Number(import.meta.env.VITE_ZEGO_APP_ID);
      const serverSecret = import.meta.env.VITE_ZEGO_SERVER_SECRET;

      if (!appID || !serverSecret) {
        throw new Error('Missing video call configuration. Please contact support.');
      }

      const userId = generateRandomId();
      const userName = generateRandomId();
      
      const kitToken = ZegoUIKitPrebuilt.generateKitTokenForTest(
        appID, 
        serverSecret, 
        roomId,
        userId,
        userName
      );

      const zc = ZegoUIKitPrebuilt.create(kitToken);

      // Join the video call room with configuration
      await zc.joinRoom({
        container: element,
        scenario: {
          mode: ZegoUIKitPrebuilt.OneONoneCall,
        },
        showScreenSharingButton: true,
        showCameraButton: true,
        showMyMicrophoneToggleButton: true,
        showParticipantsVideo: true,
        showChatButton: true,
        showLeaveButton: true,
        onLeaveRoom: () => navigate('/doubt-arena'),
        branding: {
          logoURL: 'https://img.icons8.com/?size=100&id=IZh9flxscPig&format=png&color=000000',
        },
        showLayoutButton: true,
        showPinButton: true,
        showNonVideoUser: true,
        showUserList: true,
        maxUsers: 2,
        layout: 'Auto',
        showRoomTimer: true,
        enableCamera: true,
        enableMicrophone: true,
        videoCodec: 'H264',
        turnOnCameraWhenJoining: true,
        turnOnMicrophoneWhenJoining: true,
        useFrontFacingCamera: true,
        roomTimerDisplayFormat: 'HH:mm:ss',
      });

      setIsLoading(false);
    } catch (error) {
      console.error('Video call initialization error:', error);
      setError('Failed to initialize video call. Please try again.');
      setIsLoading(false);
    }
  };
  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gray-50">
        <div className="w-full max-w-md p-6 bg-white rounded-lg shadow-lg text-center">
          <div className="text-red-600 mb-4">
            <svg className="w-12 h-12 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <h2 className="text-xl font-semibold mb-2">Connection Error</h2>
            <p className="text-gray-600">{error}</p>
          </div>
          <button
            onClick={() => navigate('/doubt-arena')}
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
          >
            Return to Doubt Arena
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
        <header className="mb-8">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
              Video Doubt Session
            </h1>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-emerald-100 text-emerald-800">
              Room: {roomId}
            </span>
          </div>
          <p className="mt-2 text-sm text-gray-600">
            Connect with your mentor for personalized guidance and doubt resolution
          </p>
        </header>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-[60vh] bg-white rounded-lg shadow-lg">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-600 border-t-transparent"></div>
            <p className="mt-4 text-gray-600">Initializing video call...</p>
          </div>
        ) : (
          <div className="relative">
            <div
              ref={initializeVideoCall}
              className="w-full aspect-video bg-white rounded-lg shadow-lg overflow-hidden"
            />
            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/50 to-transparent">
              <div className="flex justify-between items-center text-white">
                <p className="text-sm">
                  Having technical issues?{' '}
                  <button 
                    onClick={() => window.location.reload()}
                    className="text-emerald-400 hover:text-emerald-300 transition-colors"
                  >
                    Click here to refresh
                  </button>
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h2 className="text-sm font-medium text-blue-800 mb-2">Quick Tips:</h2>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>• Ensure your camera and microphone permissions are enabled</li>
            <li>• Use Chrome or Firefox for the best experience</li>
            <li>• Connect to a stable internet connection</li>
            <li>• Use headphones to prevent audio feedback</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default Call
