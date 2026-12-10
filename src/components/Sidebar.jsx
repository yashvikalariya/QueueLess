import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
function Sidebar() {
  const [isAdmin, setIsAdmin] = useState(false);

useEffect(() => {
  const checkAdmin = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { data } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    setIsAdmin(!!data);
  };

  checkAdmin();
}, []);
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
  <li>
    <Link to="/services">🛍️ Services</Link>
  </li>
{isAdmin && (
  <li>
    <Link to="/admin-analytics">📊 Admin Analytics</Link>
  </li>
)}</ul>      </nav>
    </aside>
  );
}

export default Sidebar;