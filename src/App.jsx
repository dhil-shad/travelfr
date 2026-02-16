import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import 'bootstrap/dist/css/bootstrap.min.css';


// IMPORTS
import AuthPage from './components/AuthPage';
import BusRegister from './components/BusRegister';
import BusPanel from './components/BusPanel';
import Home from './components/Home';
import AddBusRoutes from './components/AddRoutes';
import SearchResults from './components/SearchResults';
import TicketPages from './components/TicketPages';
import BusTickets from './components/BusTickets';
import ChatBoat from './components/ChatBoat';
import ChatBotIcon from './components/ChatBotIcon';
import ForgotPassword from './components/ForgotPassword';
import ResetPassword from './components/ResetPassword';

function App() {
  return (
    <>
      <BrowserRouter>
        <ToastContainer position="top-center" autoClose={3000} />
        <ChatBotIcon />
        <Routes>
          {/* --- CHANGE 1: Home is now the landing page --- */}
          <Route path="/" element={<Home />} />

          {/* --- CHANGE 2: AuthPage is moved to '/login' --- */}
          <Route path="/login" element={<AuthPage />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:uid/:token" element={<ResetPassword />} />

          {/* Other Routes remain the same */}
          <Route path="/bus-register" element={<BusRegister />} />
          <Route path="/bus-panel" element={<BusPanel />} />
          <Route path="/add-bus-routes" element={<AddBusRoutes />} />

          <Route path="/search-results" element={<SearchResults />} />
          <Route path="/tickets" element={<TicketPages />} />
          <Route path="/bus-tickets" element={<BusTickets />} />
          <Route path="/chatbot" element={<ChatBoat />} />

        </Routes>
      </BrowserRouter>

    </>

  )
}

export default App;