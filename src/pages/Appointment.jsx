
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
  const [subService, setSubService] = useState("");

  const selectedMainService = services.find(
    (item) => String(item.id) === String(service)
  );

  const selectedSubService = selectedMainService?.subServices?.find(
    (item) => String(item.id) === String(subService)
  );

  const handleBooking = async (e) => {
    e.preventDefault();

    if (!service || !subService || !date || !time) {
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
          sub_service_id: Number(subService),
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
      alert(
        "Appointment saved, but token generation failed: " +
          tokenError.message
      );
      return;
    }

    alert(
      `Appointment booked successfully!\nService: ${selectedMainService.name}\nSub-Service: ${selectedSubService.name}\nPrice: ₹${selectedSubService.price}\nToken Number: ${tokenData.token_number}`
    );

    setService("");
    setSubService("");
    setDate("");
    setTime("");
  };

  return (
    <div className="appointment-page">
      <h1>Book Your Appointment</h1>
      <p>Select a service, sub-service, date and time.</p>

      <form onSubmit={handleBooking}>
        <label>Select Main Service</label>

        <select
          value={service}
          onChange={(e) => {
            setService(e.target.value);
            setSubService("");
          }}
          required
        >
          <option value="">Choose a service</option>

          {services.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>

        <label>Select Sub-Service</label>

        <select
          value={subService}
          onChange={(e) => setSubService(e.target.value)}
          required
          disabled={!selectedMainService}
        >
          <option value="">Choose a sub-service</option>

          {selectedMainService?.subServices?.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name} - ₹{item.price} ({item.duration})
            </option>
          ))}
        </select>

        {selectedSubService && (
          <div className="selected-subservice">
            <p>Selected: {selectedSubService.name}</p>
            <p>Price: ₹{selectedSubService.price}</p>
            <p>Duration: {selectedSubService.duration}</p>
          </div>
        )}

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
