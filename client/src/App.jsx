import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import SignUp from "./pages/SignupPage";
import Login from "./pages/LoginPage";
import Chat from "./pages/ChatPage";
import ProtectedRoute from "./context/ProtectedRoute";
import ConversationalForm from "./pages/ConversationalForm";
import ClientHomePage from "./pages/Client";
import ProviderDetailsPage from "./pages/ProviderDetailsPage";

function App() {
  return (
      <Router>
        <Routes>
          <Route path="/" element={<SignUp />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/login" element={<Login />} />
          <Route path="/quiz" element={<ConversationalForm />} />


          <Route path="/chat" element={ <ProtectedRoute> <Chat/> </ProtectedRoute>}/>
          <Route path="/home" element={<ProtectedRoute><ClientHomePage /></ProtectedRoute>} />
          <Route path="/provider/:id" element={<ProtectedRoute><ProviderDetailsPage/></ProtectedRoute>}/>
        </Routes>
      </Router>
  );
}

export default App;
