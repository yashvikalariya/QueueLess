
import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

function AdminRoute({ children }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAdmin = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) {
        console.error(error.message);
      }

      setIsAdmin(!!data);
      setLoading(false);
    };

    checkAdmin();
  }, []);

  if (loading) {
    return <p>Checking admin access...</p>;
  }

  return isAdmin ? children : <Navigate to="/login" replace />;
}

export default AdminRoute;
