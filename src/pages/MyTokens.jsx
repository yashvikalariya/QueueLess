
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import services from "../data/services";

function MyTokens() {
  const [tokens, setTokens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [queuePositions, setQueuePositions] = useState([]);

  useEffect(() => {
    const getTokens = async () => {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        setMessage("Please login to view your tokens.");
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
  .from("tokens")
  .select(`
    *,
    appointments (
      service_id,
      appointment_date,
      appointment_time
    )
  `)
  .order("created_at", { ascending: false });

if (error) {
  setMessage(error.message);
} else {
  setTokens(data || []);

  const { data: positions, error: positionError } =
    await supabase.rpc("get_my_queue_positions");

  if (positionError) {
    console.error(positionError.message);
  } else {
    setQueuePositions(positions || []);
  }
}
      setLoading(false);
    };

    getTokens();
    const channel = supabase
  .channel("tokens-realtime")
  .on(
    "postgres_changes",
    {
      event: "*",
      schema: "public",
      table: "tokens",
    },
    (payload) => {
  console.log("Realtime Event Received:", payload);
  getTokens();
}
  )
.subscribe((status) => {
  console.log("Realtime Status:", status);
});
return () => {
  supabase.removeChannel(channel);
};
  }, []);

  if (loading) return <p>Loading tokens...</p>;

  return (
    <div className="my-tokens-page">
      <h1>My Tokens</h1>

      {message && <p>{message}</p>}

      {tokens.length === 0 && !message ? (
        <p>No tokens found.</p>
      ) : (
        tokens.map((token) => (
          <div className="token-card" key={token.id}>
            <h2>{token.token_number}</h2>
            <p>
  Service: {
    services.find(
      (service) =>
        service.id === token.appointments?.service_id
    )?.name || "Unknown Service"
  }
</p>

<p>
  Appointment Date: {token.appointments?.appointment_date || "N/A"}
</p>

<p>
  Appointment Time: {token.appointments?.appointment_time || "N/A"}
</p>

<p>
  Status:{" "}
  <span className={`token-status ${token.status}`}>
    {token.status}
  </span>
</p>
{token.status === "waiting" && (
  <>
    <p>
      Queue Position: {
        queuePositions.find(
          (position) => position.token_id === token.id
        )?.queue_position ?? "Calculating..."
      }
    </p>

    <p>
      People Ahead: {
        queuePositions.find(
          (position) => position.token_id === token.id
        )?.people_ahead ?? "Calculating..."
      }
    </p>
  </>
)}
          </div>
        ))
      )}
    </div>
  );
}

export default MyTokens;
