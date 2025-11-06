//react imports
import { useState } from "react";

//custom hook to get user and other functions
import { useAuth } from "../context/AuthContext";

//navigation hooks and tags
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { Navigate } from "react-router-dom";

const SignUp = () => {
  //grabs user and sign in options via custom authentication hook
  const {user, signupWithEmail, loginWithGooglePopup } = useAuth();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const nav = useNavigate();

  // Handle email/password signup
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!firstName || !lastName || !email || !password || !confirmPassword) {
      setError("Please fill out all fields.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    //tries to sign up with email and password
    try {
      setLoading(true);

      //gets user credentials via firebase functions and gets token
      const userCredential = await signupWithEmail(email, password);
      const token = await userCredential.user.getIdToken();

      //Makes a post request to server sending name content while verifying token in server
      const res = await fetch(`${import.meta.env.VITE_API_BASE}/api/auth/verifyToken`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, firstName, lastName }),
      });

      // if response is not ok throws an error
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Failed to verify token");
      }
      //gets data returned from response

      const data = await res.json();
      //navigates to chat page after correctly signing up 
      nav("/chat")
    } 
    
    //Handles different error cases
    catch (err) {
        console.log(err);
        if (err.code === "auth/email-already-in-use") {
          setError("This email is already in use.");
        } else if (err.code === "auth/invalid-email") {
          setError("Please enter a valid email address.");
        } else if (err.code === "auth/weak-password") {
          setError("Password is too weak.");
        } else {
          setError("Failed to create an account. Please try again.");
        }
      } finally {
        setLoading(false);
      }
    };

    //Handles Google Sign Up 
    const handleGoogleLogin = async () => {
      setError("");
      try {
        setLoading(true);

        //Gets user credentials and firebase token
        const result = await loginWithGooglePopup();
        const user = result.user;
        const token = await user.getIdToken();

        //makes a post request to server verifying token from signed up user
        const res = await fetch(`${import.meta.env.VITE_API_BASE}/api/auth/verifyToken`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });
        //if not verified returns an error
        if (!res.ok) {
          const text = await res.text();
          throw new Error(text || "Failed to verify token");
        }

        const data = await res.json();
        console.log("User verified on backend:", data);

        //navigates to chat page
        nav("/chat")
      } 

      //handles error cases
      catch (err) {
        console.error(err);
        setError(err.message || "Google login failed");
      } finally {
        setLoading(false);
      }
    };


  return (
    <>
    {/* Signup Page */} 
     {user && <Navigate to="/chat" />}
    <div className="w-full p-8 flex flex-col  items-center justify-center h-screen ">
      {/* Sign up Form */} 
      <form
        onSubmit={handleSubmit}
        className="form w-full flex flex-col gap-4 max-w-sm"
      >
        <h1 className="text-xl font-semibold text-center">Create Account</h1>
        <h2 className="text-xs text-center text-gray-500">
          Fill your information below or register with your social account
        </h2>        

        <label className="floating-label">
          <input
            type="text"
            placeholder="First Name"
            className="input input-sm outline-0 w-full"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
          />
          <span>First Name</span>
        </label>

        <label className="floating-label">
          <input
            type="text"
            placeholder="Last Name"
            className="input input-sm outline-0 w-full"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
          />
          <span>Last Name</span>
        </label>

        <label className="floating-label">
          <input
            type="email"
            placeholder="Email"
            className="input input-sm outline-0 w-full"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            />
          <span>Email</span>
        </label>

        <label className="floating-label">
          <input
            type="password"
            placeholder="Password"
            className="input input-sm outline-0 w-full"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <span>Password</span>
        </label>

        <label className="floating-label">
          <input
            type="password"
            placeholder="Confirm Password"
            className="input input-sm outline-0 w-full"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
          <span>Confirm Password</span>
        </label>

        <label className="text-sm">
           Agree with <span className="link-info cursor-pointer">Terms & Conditions</span>
        </label>
        {error && <div role="alert" className="alert p-1 text-sm alert-error alert-soft justify-center"><span>{error}</span></div> }

        <button
          disabled={loading}
          className="btn btn-block btn-sm btn-accent "
        >
          {loading ? <span className="loading loading-spinner loading-sm"> </span> : "Sign Up"}

        </button>
      <div className="divider text-sm ">OR</div>
      </form>

      {/* Google Button */} 
      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={loading}
        className="btn btn-sm  p-4 w-full bg-white text-black border border-[#e5e5e5] flex items-center gap-2 disabled:opacity-50"
      >
        <svg
          aria-label="Google logo"
          width="16"
          height="16"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 512 512"
        >
          <g>
            <path d="m0 0H512V512H0" fill="#fff"></path>
            <path
              fill="#34a853"
              d="M153 292c30 82 118 95 171 60h62v48A192 192 0 0190 341"
            ></path>
            <path
              fill="#4285f4"
              d="m386 400a140 175 0 0053-179H260v74h102q-7 37-38 57"
            ></path>
            <path
              fill="#fbbc02"
              d="m90 341a208 200 0 010-171l63 49q-12 37 0 73"
            ></path>
            <path
              fill="#ea4335"
              d="m153 219c22-69 116-109 179-50l55-54c-78-75-230-72-297 55"
            ></path>
          </g>
        </svg>
        Continue with Google
      </button>
      <h1 className="text-sm mt-4"> Already have an account? <Link to= "/login" className="link-info">Sign In</Link> </h1>
    </div>
    </>
  );
};

export default SignUp;
