//react imports
import { useEffect, useState } from "react";

//Custom hook to get user credentials
import { useAuth } from "../context/AuthContext";

//Allows for routing 
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { Navigate } from "react-router-dom";

const Login = () => {
  // Gets user and other functions from custom hook
  const { user, loginWithEmail, loginWithGooglePopup } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  //navigation hook to navigate to different pages
  const nav = useNavigate();


  //Handles logging in with email and password with error correction
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please fill out all fields.");
      return;
    }

    //Tries to verify user credentials through http request on server side
    try {
      setLoading(true);

      //signs in through email and password using firebase auth
      const userCredential = await loginWithEmail(email, password);
      const token = await userCredential.user.getIdToken();

      //sends token to server for verification
      const res = await fetch(`${import.meta.env.VITE_API_BASE}/api/auth/verifyToken`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });

      //if not verified
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Failed to verify token");
      }

      const data = await res.json();
      
      nav("/chat")

    } 
    //Checking different types of errors from fail verification or firebase errors
    catch (err) {
      console.error(err);
      if (err.code === "auth/invalid-email") {
        setError("Please enter a valid email address.");
      } else if (err.code === "auth/user-not-found") {
        setError("No account found with this email.");
      } else if (err.code === "auth/wrong-password") {
        setError("Incorrect password.");
      } else {
        setError("Failed to log in. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  // Sign in via google sign in through firebase
  const handleGoogleLogin = async () => {
    setError("");
    try {
      setLoading(true);
      //gets user
      const result = await loginWithGooglePopup();
      const user = result.user;

      //verifies token from user via server
      const token = await user.getIdToken();
      const res = await fetch(`${import.meta.env.VITE_API_BASE}api/auth/verifyToken`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      //throws error if not veriefied
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Failed to verify token");
      }
      //data from backend affirming verification
      const data = await res.json();

      //navigates to chat page
      nav("/chat")
    } 
    //outcomes for different errors
    catch (err) {
      console.error(err);
      setError(err.message || "Google login failed");
    } finally {
      setLoading(false);
    }
  };
  
  
  return (
    <>
    {/*Login Page*/} 
    {user && <Navigate to="/chat" />}
    <div className="w-full p-8 flex flex-col  items-center justify-center h-screen ">

      <form
        onSubmit={handleSubmit}
        className="form w-full flex flex-col gap-4 max-w-sm"
        >
        <h1 className="text-xl font-semibold text-center">Sign In</h1>
        <h2 className="text-xs text-center text-gray-500">
          Hi! Welcome Back
        </h2>        

        <label className="floating-label">
          <input
            type="email"
            placeholder="Email"
            required 
            className="input input-sm validator outline-0 w-full"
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

        <label className=" text-sm text-right link-info cursor-pointer">
          Forget Password?
        </label>

        {error && (
            <div role="alert" className="alert p-1 text-sm alert-error alert-soft justify-center">
            <span>{error}</span>
          </div>
        )}

        <button
          disabled={loading}
          className="btn btn-block btn-sm btn-accent "
        >
          {loading ? <span className="loading loading-spinner loading-sm"> </span> : "Sign In"}
        </button>
      <div className="divider text-sm ">OR</div>
      </form>

      {/* Google Button */} 
      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={loading}
        className="btn btn-sm p-4 w-full bg-white text-black border border-[#e5e5e5] flex items-center gap-2 disabled:opacity-50"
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
      <h1 className="text-sm mt-4">
        Don't have an account? <Link to="/signup" className="link-info">Sign Up</Link>
      </h1>
    </div>
    </>
  );
};

export default Login;
