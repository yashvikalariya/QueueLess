
function Navbar() {
  return (
    <nav className="navbar" aria-label="Main navigation">
      <div className="logo">
        QueueLess
      </div>

      <div className="nav-links">
        <a href="/">Home</a>
        <a href="/services">Services</a>
        <a href="/about">About</a>
        <a href="/contact">Contact</a>
      </div>

      <div className="nav-buttons">
        <button className="login-btn">
          Login
        </button>

        <button className="signup-btn">
          Sign Up
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
