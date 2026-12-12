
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
            sub_service_id,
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
        tokens.map((token) => {
          const appointment = token.appointments;

          const mainService = services.find(
            (service) =>
              Number(service.id) === Number(appointment?.service_id)
          );

          const selectedSubService =
            mainService?.subServices?.find(
              (sub) =>
                Number(sub.id) === Number(appointment?.sub_service_id)
            );

          const queueInfo = queuePositions.find(
            (position) => position.token_id === token.id
          );

          return (
            <div className="token-card" key={token.id}>
              <h2>{token.token_number}</h2>

              <p>
                Main Service: {mainService?.name || "Unknown Service"}
              </p>

              <p>
                Sub-Service: {selectedSubService?.name || "Not available"}
              </p>

              {selectedSubService && (
                <>
                  <p>Duration: {selectedSubService.duration} minutes</p>
                  <p>Price: ₹{selectedSubService.price}</p>
                </>
              )}

              <p>
                Appointment Date: {appointment?.appointment_date || "N/A"}
              </p>

              <p>
                Appointment Time: {appointment?.appointment_time || "N/A"}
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
                    Queue Position:{" "}
                    {queueInfo?.queue_position ?? "Calculating..."}
                  </p>

                  <p>
                    People Ahead:{" "}
                    {queueInfo?.people_ahead ?? "Calculating..."}
                  </p>
                </>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}

export default MyTokens;
