import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import SignUp from "./pages/SignupPage";
import Login from "./pages/LoginPage";
import Chat from "./pages/ChatPage";
import ConversationalForm from "./pages/ConversationalForm";
import ClientHomePage from "./pages/Client";
import ProviderDetailsPage from "./pages/ProviderDetailsPage";
import Home from "./pages/HomePage";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/home" element={<Home />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/login" element={<Login />} />
          <Route path="/quiz" element={<ConversationalForm />} />


        <Route path="/chat" element={<Chat />} />
        <Route path="/producers" element={<ClientHomePage />} />
        <Route path="/producers/:id" element={<ProviderDetailsPage />} />
      </Routes>
    </Router>
  );
}

export default App;
