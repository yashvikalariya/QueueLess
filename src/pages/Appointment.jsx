
import { useState } from "react";
import services from "../data/services";
import { useSearchParams } from "react-router-dom";
import { supabase } from "../lib/supabase";

const today = new Date().toISOString().split("T")[0];

function Appointment() {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [searchParams] = useSearchParams();

const selectedService = searchParams.get("service") || "";

const [service, setService] = useState(selectedService);

const handleBooking = async (e) => {
  e.preventDefault();

  if (!service || !date || !time) {
    alert("Please fill all appointment details!");
    return;
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    alert("Please login before booking an appointment.");
    return;
  }

  
const { data: appointmentData, error } = await supabase
  .from("appointments")
  .insert([
    {
      user_id: user.id,
      service_id: Number(service),
      appointment_date: date,
      appointment_time: time,
    },
  ])
  .select()
  .single();

if (error) {
  alert(error.message);
  return;
}

const { data: tokenData, error: tokenError } = await supabase
  .from("tokens")
  .insert([
    {
      appointment_id: appointmentData.id,
      user_id: user.id,
    },
  ])
  .select()
  .single();

if (tokenError) {
  alert("Appointment saved, but token generation failed: " + tokenError.message);
  return;
}

alert(
  `Appointment booked successfully!\nToken Number: ${tokenData.token_number}`
);

setService("");
setDate("");
setTime("");

  if (error) {
    alert(error.message);
} else {
  alert("Appointment booked successfully!");

  setService("");
  setDate("");
  setTime("");
}
};

  return (
    <div className="appointment-page">
      <h1>Book Your Appointment</h1>
      <p>Select a service, date and time.</p>

      <form onSubmit={handleBooking}>
        <label>Select Service</label>
        <select
          value={service}
          onChange={(e) => setService(e.target.value)}
          required
        >
          <option value="">Choose a service</option>

          {services.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>

        <label>Select Date</label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          min={today}
          required
        />

        <label>Select Time</label>
        <input
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          required
        />

        <button type="submit">Book Appointment</button>
      </form>
    </div>
  );
}

export default Appointment;
