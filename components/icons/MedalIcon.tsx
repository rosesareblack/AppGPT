import React from 'react';

export const MedalIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M12 15l-3-3 3-3 3 3-3 3z" />
    <path d="M9 12l-3-3 3-3" />
    <path d="M15 12l3-3-3-3" />
    <path d="M12 9V6" />
    <path d="M12 15v3" />
    <path d="M9 12H6" />
    <path d="M15 12h3" />
    <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z" />
  </svg>
);
