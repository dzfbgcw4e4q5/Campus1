import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { FiMenu } from 'react-icons/fi';
import PartnerNavbar from './Navbar';
import '../styles/Dashboard.css';

const PartnerLayout = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };
  
  return (
    <div className="partner-layout">
      <PartnerNavbar 
        isMobileMenuOpen={isMobileMenuOpen} 
        setIsMobileMenuOpen={setIsMobileMenuOpen} 
      />
      <div className="partner-content">
        {/* Mobile menu button is now handled inside PartnerNavbar */}
        <Outlet />
      </div>
    </div>
  );
};

export default PartnerLayout;