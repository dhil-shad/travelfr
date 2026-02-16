import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import chatIcon from '../assets/images/ChatBotIcon.png';
import '../App.css';

const ChatBotIcon = () => {
    const location = useLocation();
    
    // Define paths where the icon should be hidden as per user request
    // Hidden on: login page, registration page (bus-register), and the chatbot page itself
    const hiddenPaths = ['/login', '/bus-register', '/chatbot'];
    
    if (hiddenPaths.includes(location.pathname)) {
        return null;
    }

    return (
        <Link to="/chatbot" className="floating-chat-icon">
            <img src={chatIcon} alt="ChatBot" />
        </Link>
    );
};

export default ChatBotIcon;
