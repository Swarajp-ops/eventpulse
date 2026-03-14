const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-content">
       <div className="footer-brand">
  ⚡ <span>EventPulse</span>
</div>

        <p className="footer-copy">
          © {new Date().getFullYear()} All Rights Reserved &nbsp;|&nbsp;
          <span className="footer-name">SwarajOps</span>
        </p>
        <div className="footer-glow" />
      </div>
    </footer>
  );
};

export default Footer;
