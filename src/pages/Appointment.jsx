
import { useState } from "react";
import services from "../data/services";
import { useSearchParams } from "react-router-dom";

const today = new Date().toISOString().split("T")[0];

function Appointment() {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [searchParams] = useSearchParams();

const selectedService = searchParams.get("service") || "";

const [service, setService] = useState(selectedService);
  const handleBooking = (e) => {
    e.preventDefault();
    if (!service || !date || !time) {
  alert("Please fill all appointment details!");
  return;
}

const selectedServiceName = services.find(
  (item) => String(item.id) === service
)?.name;

alert(
  `Appointment booking submitted!\nService: ${selectedServiceName}\nDate: ${date}\nTime: ${time}`
);    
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
