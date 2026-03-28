import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-gray-200 py-4 px-6">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-sm text-gray-600">
          © {new Date().getFullYear()} K2Zen Adventure. All rights reserved.
        </p>
        <div className="flex items-center gap-6">
          <a href="#" className="text-sm text-gray-600 hover:text-primary-600">
            Privacy Policy
          </a>
          <a href="#" className="text-sm text-gray-600 hover:text-primary-600">
            Terms of Service
          </a>
          <a href="#" className="text-sm text-gray-600 hover:text-primary-600">
            Contact Support
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;