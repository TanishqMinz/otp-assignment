import { useState, useEffect } from 'react';
import { RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';
import { auth } from './firebase';

function App() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [user, setUser] = useState(null);

  // 1. Initialize Firebase's Invisible reCAPTCHA when the component mounts
  useEffect(() => {
    if (!window.recaptchaVerifier) {
      window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        size: 'invisible'
      });
    }

    // Cleanup function for React StrictMode and Vite HMR (Hot Module Replacement)
    // If the component unmounts, we clear the old verifier so it doesn't lose its DOM element
    return () => {
      if (window.recaptchaVerifier) {
        window.recaptchaVerifier.clear();
        window.recaptchaVerifier = null;
      }
    };
  }, []);

  // 2. Request OTP Code
  const requestOtp = async (e) => {
    e.preventDefault();

    // Basic validation to prevent random letters and ensure sufficient length
    const digitsOnly = phoneNumber.replace(/\D/g, '');
    if (digitsOnly.length < 10 || /[a-zA-Z]/.test(phoneNumber)) {
      alert("Please enter a valid phone number (no letters allowed).");
      return;
    }

    try {
      // Send the SMS via Firebase
      const confirmation = await signInWithPhoneNumber(auth, phoneNumber, window.recaptchaVerifier);
      setConfirmationResult(confirmation); // Save the confirmation object
    } catch (error) {
      console.error(error);
      alert('Error: ' + error.message);

      // Reset reCAPTCHA so it can be used again without refreshing the page
      if (window.recaptchaVerifier) {
        try {
          window.recaptchaVerifier.render().then((widgetId) => {
            window.grecaptcha.reset(widgetId);
          });
        } catch (e) {
          console.error('Failed to reset recaptcha', e);
        }
      }
    }
  };

  // 3. Verify OTP Code
  const verifyOtp = async (e) => {
    e.preventDefault();
    try {
      // Confirm the code entered by the user
      const result = await confirmationResult.confirm(otp);
      setUser(result.user); // Save the logged in user
    } catch (error) {
      console.error(error);
      alert('Invalid OTP.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 text-white font-sans">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-2xl">
        <h1 className="text-2xl font-bold mb-6 text-indigo-400">Login via Phone</h1>

        {/* Form 1: Enter Phone Number */}
        {!confirmationResult && !user && (
          <form onSubmit={requestOtp} className="space-y-4">
            <input
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+1 234 567 8900"
              className="w-full p-3 bg-slate-800 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
            <button type="submit" className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 rounded-lg font-bold transition">
              Send OTP
            </button>
          </form>
        )}

        {/* Form 2: Enter OTP Code */}
        {confirmationResult && !user && (
          <form onSubmit={verifyOtp} className="space-y-4">
            <p className="text-sm text-slate-400">Code sent to {phoneNumber}</p>
            <input
              type="text"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="123456"
              className="w-full p-3 bg-slate-800 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 tracking-widest text-center"
              required
            />
            <button type="submit" className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 rounded-lg font-bold transition">
              Verify Code
            </button>
          </form>
        )}

        {/* Screen 3: Logged In */}
        {user && (
          <div className="text-center space-y-4">
            <div className="text-green-400 text-xl font-bold">Successfully Logged In!</div>
            <p className="text-xs text-slate-400 break-all bg-slate-800 p-3 rounded">
              User ID: {user.uid}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="w-full py-3 border border-slate-700 hover:bg-slate-800 rounded-lg transition">
              Sign Out
            </button>
          </div>
        )}

        {/* Required hidden container for reCAPTCHA widget */}
        <div id="recaptcha-container"></div>
      </div>
    </div>
  );
}

export default App;
