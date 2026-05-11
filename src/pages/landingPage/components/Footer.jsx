import React, { memo } from 'react';

const Footer = memo(() => {
  return (
    <footer className="footer">
      <div className="footer-content">
        VALIDATION GATEWAY &middot; © FEDERAL AUTHORITY FOR IDENTITY AND CITIZENSHIP
      </div>
    </footer>
  );
});

Footer.displayName = 'Footer';

export default Footer;
