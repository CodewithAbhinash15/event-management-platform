
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import CreateEvent from "./pages/CreateEvent";
import LandingPageBuilder from "./pages/LandingPageBuilder";
import RegistrationFormBuilder from "./pages/RegistrationFormBuilder";
import TicketManagement from "./pages/TicketManagement";
import PublicEvent from "./pages/PublicEvent";
import ParticipantRegistration from "./pages/ParticipantRegistration";
import RegistrationManagement from "./pages/RegistrationManagement";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/create-event" element={<CreateEvent />} />
        <Route path="/landing-builder/:eventId" element={<LandingPageBuilder />} />

            <Route
  path="/form-builder/:eventId"
  element={<RegistrationFormBuilder />}
/>
<Route
  path="/tickets/:eventId"
  element={<TicketManagement />}
/>
<Route path="/events/:slug" element={<PublicEvent />} />
<Route
  path="/events/:slug/register"
  element={<ParticipantRegistration />}
/>
<Route
  path="/registrations/:eventId"
  element={<RegistrationManagement />}
/>
      </Routes>
  </BrowserRouter>
  );
}

export default App;
