
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import services from "../data/services";

function MyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const getAppointments = async () => {
      const { data: { user }, error: userError } =
        await supabase.auth.getUser();

      if (userError || !user) {
        setMessage("Please login to view appointments.");
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("appointments")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        setMessage(error.message);
      } else {
        setAppointments(data || []);
      }

      setLoading(false);
    };

    getAppointments();
  }, []);

  if (loading) return <p>Loading appointments...</p>;

  return (
    <div className="appointments-page">
      <h1>My Appointments</h1>

      {message && <p>{message}</p>}

      {appointments.length === 0 && !message ? (
        <p>No appointments found.</p>
      ) : (
        appointments.map((item) => (
          <div className="appointment-card" key={item.id}>
            <h3>Appointment #{item.id}</h3>
            <p>
  Service: {
    services.find(
      (service) => Number(service.id) === Number(item.service_id)
    )?.name || "Unknown Service"
  }
</p>
            <p>Date: {item.appointment_date}</p>
            <p>Time: {item.appointment_time}</p>
            <p>
  Status: <span className={`status-badge ${item.status}`}>
    {item.status}
  </span>
</p>
          </div>
        ))
      )}
    </div>
  );
}

export default MyAppointments;
