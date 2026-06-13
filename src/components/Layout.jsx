import React from 'react';

function Layout({ children }) {
  return (
    <div className="flex h-screen bg-gray-900 text-gray-100">
      {children}
    </div>
  );
}

export default Layout;