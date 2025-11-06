// client/src/components/ProtectedRoute.jsx

// Import navigation component for route redirection
import { Navigate } from "react-router-dom";
// Import authentication context to access user state
import { useAuth } from "../context/AuthContext";

// Component that restricts access to routes based on authentication
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth(); // Get current user and loading state

  // Display loading indicator while authentication state is being determined
  if (loading) return <div>Loading...</div>;

  // If no user is logged in, redirect to the login page
  if (!user) return <Navigate to="/login" replace />;

  // If authenticated, render the protected child components
  return children;
};

// Export component for use in routing configuration
export default ProtectedRoute;
