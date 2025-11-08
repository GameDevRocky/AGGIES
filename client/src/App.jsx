import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import SignUp from "./pages/SignupPage";
import Login from "./pages/LoginPage";
import Chat from "./pages/ChatPage";
import ProtectedRoute from "./context/ProtectedRoute";
import ClientHomePage from "./pages/Client";
import ProviderDetailsPage from "./pages/ProviderDetailsPage";
import Home from "./pages/HomePage";
import MainLayout from "./components/MainLayout";

function App() {
  return (
    <Router>
      <Routes>
        <Route element= {<MainLayout/>} >

        <Route path="/" element={<Home />} />
        <Route path="/home" element={<Home />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/chat"
          element={
            <ProtectedRoute>
              {" "}
              <Chat />{" "}
            </ProtectedRoute>
          }
          />
        <Route
          path="/producers"
          element={
            <ProtectedRoute>
              <ClientHomePage />
            </ProtectedRoute>
          }
          />
        <Route
          path="/producers/:id"
          element={
            <ProtectedRoute>
              <ProviderDetailsPage />
            </ProtectedRoute>
          }
          />
          </Route>
      </Routes>
    </Router>
  );
}

export default App;
