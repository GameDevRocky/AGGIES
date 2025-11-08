import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import SignUp from "./pages/SignupPage";
import Login from "./pages/LoginPage";
import Chat from "./pages/ChatPage";
import ProtectedRoute from "./context/ProtectedRoute";
import ClientHomePage from "./pages/Client";
import ProducerDetailsPage from "./pages/ProducerDetailsPage";
import Home from "./pages/HomePage";
import MainLayout from "./components/MainLayout";
import EventsPage from "./pages/EventsPage";
import EventDetailsPage from "./pages/EventDetailsPage";

function App() {
  return (
    <Router>
      <Routes>
        {/* Routes with Main Layout */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="*" element={<Home />} />
          <Route path="/home" element={<Home />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/login" element={<Login />} />
          <Route path="/chat" element={<ProtectedRoute> <Chat /> </ProtectedRoute>}/>
          <Route path="/producers" element={<ProtectedRoute> <ClientHomePage /></ProtectedRoute>}/>
          <Route path="/producer/:id" element={ <ProtectedRoute> <ProducerDetailsPage /> </ProtectedRoute>}/>
          <Route path="/events" element={ <ProtectedRoute> <EventsPage /> </ProtectedRoute> }/>
          <Route path="/events/:id" element={ <ProtectedRoute> <EventDetailsPage /> </ProtectedRoute> } />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
