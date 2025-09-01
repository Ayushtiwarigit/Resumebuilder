import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css'; 
import Dashboard from "./pages/Home/Dashboard.jsx";
import LandingPage from './pages/LandingPage';
import Login from './pages/Auth/Login.jsx';
import Signup from './pages/Auth/SignUp.jsx';
import './index.css';
import EditResume from './pages/EditResume.jsx';

const App = () => {
  return (
    <div>
      <Router>
        <ToastContainer position="top-right" autoClose={3000} />

        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/dashboard" element={<Dashboard />} />
         <Route path="/resume/:id" element={<EditResume />} />


        </Routes>
      </Router>
    </div>
  );
};

export default App;
