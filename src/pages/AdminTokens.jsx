
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

function AdminTokens() {
  const [tokens, setTokens] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  const [totalTokens, setTotalTokens] = useState(0);
  const [waitingTokens, setWaitingTokens] = useState(0);
  const [servingTokens, setServingTokens] = useState(0);
  const [completedTokens, setCompletedTokens] = useState(0);


const handleStatusChange = async (tokenId, newStatus) => {
  const { error } = await supabase
    .from("tokens")
    .update({ status: newStatus })
    .eq("id", tokenId);

  if (error) {
    alert("Status update failed: " + error.message);
    return;
  }

  const updatedTokens = tokens.map((token) =>
    token.id === tokenId
      ? { ...token, status: newStatus }
      : token
  );

  setTokens(updatedTokens);

  setTotalTokens(updatedTokens.length);

  setWaitingTokens(
    updatedTokens.filter((token) => token.status === "waiting").length
  );

  setServingTokens(
    updatedTokens.filter((token) => token.status === "serving").length
  );

  setCompletedTokens(
    updatedTokens.filter((token) => token.status === "completed").length
  );

  alert("Token status updated successfully!");
};
const handleNextToken = async () => {
  const nextToken = [...tokens]
    .filter((token) => token.status === "waiting")
    .sort(
      (a, b) =>
        new Date(a.created_at) - new Date(b.created_at)
    )[0];

  if (!nextToken) {
    alert("No waiting tokens available!");
    return;
  }

  // Previous serving token becomes completed
  const { error: completeError } = await supabase
    .from("tokens")
    .update({ status: "completed" })
    .eq("status", "serving");

  if (completeError) {
    alert("Failed to complete previous token: " + completeError.message);
    return;
  }

  // Next waiting token becomes serving
  const { error: servingError } = await supabase
    .from("tokens")
    .update({ status: "serving" })
    .eq("id", nextToken.id);

  if (servingError) {
    alert("Failed to call next token: " + servingError.message);
    return;
  }

  alert("Next token called successfully!");
};
useEffect(() => {
  const getTokens = async () => {
    const { data, error } = await supabase
      .from("tokens")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error.message);
    } else {
      setTokens(data || []);

      setTotalTokens(data?.length || 0);

      setWaitingTokens(
        data?.filter((token) => token.status === "waiting").length || 0
      );

      setServingTokens(
        data?.filter((token) => token.status === "serving").length || 0
      );

      setCompletedTokens(
        data?.filter((token) => token.status === "completed").length || 0
      );
    }

    setLoading(false);
  };

  getTokens();

  const channel = supabase
    .channel("admin-tokens-realtime")
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "tokens",
      },
      (payload) => {
        console.log("Admin Realtime Event Received:", payload);
        getTokens();
      }    )
    .subscribe((status) => {
      console.log("Admin Realtime Status:", status);
    });

  return () => {
    supabase.removeChannel(channel);
  };
}, []);

  if (loading) return <p>Loading tokens...</p>;

  return (
    <div className="my-tokens-page">
      <h1>Admin - Manage Tokens</h1>
      <button
  type="button"className="call-next-btn"
  onClick={handleNextToken}
>
  📢 Call Next Token
</button>
      <div className="admin-search">
        <div className="admin-filter-buttons">
<button
  className={statusFilter === "all" ? "active-filter" : ""}
  onClick={() => setStatusFilter("all")}
>    All
  </button>

<button
  className={statusFilter === "waiting" ? "active-filter" : ""}
  onClick={() => setStatusFilter("waiting")}
>
  Waiting
</button>
<button
  className={statusFilter === "serving" ? "active-filter" : ""}
  onClick={() => setStatusFilter("serving")}
>
  Serving
</button>
<button
  className={statusFilter === "completed" ? "active-filter" : ""}
  onClick={() => setStatusFilter("completed")}
>
  Completed
</button></div>
  <input
    type="text"
    placeholder="Search Token Number or Appointment ID..."
    value={search}
    onChange={(e) => setSearch(e.target.value)}
  />
  <button
  type="button"
  onClick={() => setSearch("")}
>
  Clear Search
</button>
</div>
<p className="token-summary">
  Showing {tokens.filter((token) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      token.token_number?.toLowerCase().includes(searchText) ||
      token.appointment_id?.toString().includes(searchText);

    const matchesStatus =
      statusFilter === "all" || token.status === statusFilter;

    return matchesSearch && matchesStatus;
  }).length} of {totalTokens} tokens
</p>
      <div className="admin-stats">
        <div className="stat-card">
          <h3>Total Tokens</h3>
          <h2>{totalTokens}</h2>
        </div>

        <div className="stat-card waiting-stat">
          <h3>Waiting</h3>
          <h2>{waitingTokens}</h2>
        </div>

        <div className="stat-card serving-stat">
          <h3>Serving</h3>
          <h2>{servingTokens}</h2>
        </div>

        <div className="stat-card completed-stat">
          <h3>Completed</h3>
          <h2>{completedTokens}</h2>
        </div>
      </div>

{tokens.filter((token) => {
  const searchText = search.toLowerCase();

  const matchesSearch =
    token.token_number?.toLowerCase().includes(searchText) ||
    token.appointment_id?.toString().includes(searchText);

  const matchesStatus =
    statusFilter === "all" || token.status === statusFilter;

  return matchesSearch && matchesStatus;
}).length === 0 ? (
  <p>No tokens found matching your search or filter.</p>      ) : (

tokens
  .filter((token) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      token.token_number?.toLowerCase().includes(searchText) ||
      token.appointment_id?.toString().includes(searchText);

    const matchesStatus =
      statusFilter === "all" || token.status === statusFilter;

    return matchesSearch && matchesStatus;
  })
  .map((token) => (
           <div className="token-card" key={token.id}>
            <h2>{token.token_number}</h2>

            <p>Appointment ID: {token.appointment_id}</p>

            <p>
              Status:{" "}
              <select
                value={token.status}
                onChange={(e) =>
                  handleStatusChange(token.id, e.target.value)
                }
              >
                <option value="waiting">Waiting</option>
                <option value="serving">Serving</option>
                <option value="completed">Completed</option>
              </select>
            </p>
          </div>
        ))
      )}
    </div>
  );
}

export default AdminTokens;
