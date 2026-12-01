function Sidebar() {
  return (
    <aside className="sidebar" aria-label="Dashboard sidebar">
      <h2>QueueLess</h2>

      <nav aria-label="Dashboard navigation">
        <ul>
          <li>🏠 Dashboard</li>
          <li>📅 Appointments</li>
          <li>🎫 My Tokens</li>
          <li>👤 Profile</li>
          <li>⚙️ Settings</li>
        </ul>
      </nav>
    </aside>
  );
}

export default Sidebar;