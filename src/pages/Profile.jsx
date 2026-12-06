
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

function Profile() {
  const [profile, setProfile] = useState(null);
  const [fullName, setFullName] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const getProfile = async () => {
      const { data: { user }, error } =
        await supabase.auth.getUser();

      if (error) {
        setMessage(error.message);
        return;
      }

      if (user) {
        setProfile(user);
        setFullName(user.user_metadata?.full_name || "");
      }
    };

    getProfile();
  }, []);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const { data, error } = await supabase.auth.updateUser({
      data: {
        full_name: fullName,
      },
    });

    if (error) {
      setMessage(error.message);
    } else {
      setProfile(data.user);
      setMessage("Profile updated successfully!");
    }

    setLoading(false);
  };

  if (!profile) {
    return <p>Loading profile...</p>;
  }

  return (
    <div className="profile-page">
      <h1>My Profile</h1>

      <div className="profile-card">
        <h2>{profile.user_metadata?.full_name || "User"}</h2>

        <p>
          <strong>Email:</strong> {profile.email}
        </p>

        <p>
          <strong>User ID:</strong> {profile.id}
        </p>

        <p>
          <strong>Account Created:</strong>{" "}
          {new Date(profile.created_at).toLocaleDateString()}
        </p>

        <hr />

        <h2>Edit Profile</h2>

        <form onSubmit={handleUpdate}>
          <input
            type="text"
            placeholder="Enter Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Updating..." : "Update Profile"}
          </button>
        </form>

        {message && <p>{message}</p>}
      </div>
    </div>
  );
}

export default Profile;
