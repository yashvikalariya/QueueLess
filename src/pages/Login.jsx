import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
const navigate = useNavigate();
  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setMessage(error.message);
    }  else {
  setMessage("Login successful!");
  navigate("/");
}
    setLoading(false);
  };
const handleForgotPassword = async () => {
  if (!email) {
    setMessage("Please enter your email address first.");
    return;
  }

  setLoading(true);

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  });

  if (error) {
    setMessage(error.message);
  } else {
    setMessage("Password reset link sent! Please check your email.");
  }

  setLoading(false);
};
  return (
    <div className="login-page">
      <h1>Login</h1>

      <form onSubmit={handleLogin}>
        <input
          type="email"
          placeholder="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>
        <button
  type="button"
  onClick={handleForgotPassword}
  disabled={loading}
>
  Forgot Password?
</button>
      </form>

      {message && <p>{message}</p>}
    </div>
  );
}

export default Login;
