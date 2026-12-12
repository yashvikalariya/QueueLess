import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { jsPDF } from "jspdf";
import services from "../data/services";

function AdminAnalytics() {
    const [totalAppointments, setTotalAppointments] = useState(0);
const [totalTokens, setTotalTokens] = useState(0);
const [completedTokens, setCompletedTokens] = useState(0);
const [waitingTokens, setWaitingTokens] = useState(0);
const [servingTokens, setServingTokens] = useState(0);
const [loading, setLoading] = useState(true);
const [dailyAppointments, setDailyAppointments] = useState([]);
const [monthlyAppointments, setMonthlyAppointments] = useState([]);
const [serviceAppointments, setServiceAppointments] = useState([]);
const [startDate, setStartDate] = useState("");
const [endDate, setEndDate] = useState("");
const [appointmentStatuses, setAppointmentStatuses] = useState([]);
const [tokenStatuses, setTokenStatuses] = useState([]);
const [refreshKey, setRefreshKey] = useState(0);
const [lastUpdated, setLastUpdated] = useState(null);
const downloadPDF = () => {
  const doc = new jsPDF();

  doc.setFontSize(20);
  doc.text("QueueLess Analytics Report", 20, 20);
const generatedDate = new Date().toLocaleString();

doc.setFontSize(10);
doc.text(`Generated On: ${generatedDate}`, 20, 27);
  doc.setFontSize(12);
  doc.text(`Total Appointments: ${totalAppointments}`, 20, 40);
  doc.text(`Total Tokens: ${totalTokens}`, 20, 50);
  doc.text(`Completed Tokens: ${completedTokens}`, 20, 60);
  doc.text(`Waiting Tokens: ${waitingTokens}`, 20, 70);
  doc.text(`Serving Tokens: ${servingTokens}`, 20, 80);
doc.setFontSize(12);
doc.text("Report Date Range", 20, 95);

doc.setFontSize(11);
doc.text(`From: ${startDate || "All Dates"}`, 20, 105);
doc.text(`To: ${endDate || "All Dates"}`, 20, 115);
let y = 120;

doc.setFontSize(14);
doc.text("Service-wise Appointments", 20, y);
y += 10;

doc.setFontSize(11);

serviceAppointments.forEach((item) => {
  doc.text(`${item.name}: ${item.count}`, 20, y);
  y += 8;
});
y += 5;

doc.setFontSize(14);
doc.text("Daily Appointment Statistics", 20, y);
y += 10;

doc.setFontSize(11);

dailyAppointments.forEach((item) => {
  if (y > 270) {
    doc.addPage();
    y = 20;
  }

  doc.text(`${item.date}: ${item.count} Appointments`, 20, y);
  y += 8;
});
y += 5;

if (y > 270) {
  doc.addPage();
  y = 20;
}

doc.setFontSize(14);
doc.text("Monthly Appointment Statistics", 20, y);
y += 10;

doc.setFontSize(11);

monthlyAppointments.forEach((item) => {
  if (y > 270) {
    doc.addPage();
    y = 20;
  }

  doc.text(`${item.month}: ${item.count} Appointments`, 20, y);
  y += 8;
});
const pageCount = doc.internal.getNumberOfPages();

for (let i = 1; i <= pageCount; i++) {
  doc.setPage(i);

  const pageHeight = doc.internal.pageSize.height;
  const pageWidth = doc.internal.pageSize.width;

  doc.setFontSize(9);
  doc.text(
    "QueueLess - Analytics Report",
    20,
    pageHeight - 10
  );

  doc.text(
    `Page ${i} of ${pageCount}`,
    pageWidth - 40,
    pageHeight - 10
  );
}
  doc.save("QueueLess-Analytics-Report.pdf");
  
};
const downloadCSV = () => {
const csvData = [
  ["QueueLess Analytics Report"],
  [],
  ["Overview"],
  ["Total Appointments", totalAppointments],
  ["Total Tokens", totalTokens],
  ["Completed Tokens", completedTokens],
  ["Waiting Tokens", waitingTokens],
  ["Serving Tokens", servingTokens],
  [],
  ["Service-wise Appointments"],
  ["Service Name", "Appointments"],
  ...serviceAppointments.map((item) => [
    item.name,
    item.count,
  ]),
  [],
  ["Appointment Status Statistics"],
  ["Status", "Count"],
  ...appointmentStatuses.map((item) => [
    item.status,
    item.count,
  ]),
  [],
  ["Token Status Statistics"],
  ["Status", "Count"],
  ...tokenStatuses.map((item) => [
    item.status,
    item.count,
  ]),

  [],
["Daily Appointment Statistics"],
["Date", "Appointments"],
...dailyAppointments.map((item) => [
  item.date,
  item.count,
]),

[],
["Monthly Appointment Statistics"],
["Month", "Appointments"],
...monthlyAppointments.map((item) => [
  item.month,
  item.count,
]),
];
  const csvContent = csvData
    .map((row) => row.join(","))
    .join("\n");

  const blob = new Blob([csvContent], {
    type: "text/csv;charset=utf-8;",
  });

  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "QueueLess-Analytics.csv";
  link.click();

  URL.revokeObjectURL(link.href);
  
};
useEffect(() => {
  const fetchAnalytics = async () => {
    const [
      appointments,
      tokens,
      completed,
      waiting,
      serving,
    ] = await Promise.all([
      supabase.from("appointments").select("*", { count: "exact", head: true }),
      supabase.from("tokens").select("*", { count: "exact", head: true }),
      supabase.from("tokens").select("*", { count: "exact", head: true }).eq("status", "completed"),
      supabase.from("tokens").select("*", { count: "exact", head: true }).eq("status", "waiting"),
      supabase.from("tokens").select("*", { count: "exact", head: true }).eq("status", "serving"),
    ]);
let appointmentQuery = supabase
  .from("appointments")
  .select("appointment_date");

if (startDate) {
  appointmentQuery = appointmentQuery.gte(
    "appointment_date",
    startDate
  );
}


if (endDate) {
  appointmentQuery = appointmentQuery.lte(
    "appointment_date",
    endDate
  );
}

const { data: appointmentDates, error } =
  await appointmentQuery.order("appointment_date", {
    ascending: true,
  });
if (error) {
  console.error("Daily appointments error:", error.message);
} else {
  const groupedData = {};

  appointmentDates.forEach((appointment) => {
    const date = appointment.appointment_date;

    groupedData[date] = (groupedData[date] || 0) + 1;
  });

  setDailyAppointments(
    Object.entries(groupedData).map(([date, count]) => ({
      date,
      count,
    }))
  );
  const { data: monthlyDates, error: monthlyError } =
  await supabase
    .from("appointments")
    .select("appointment_date");

if (monthlyError) {
  console.error("Monthly appointments error:", monthlyError.message);
} else {
  const groupedMonths = {};

  monthlyDates.forEach((appointment) => {
    const date = new Date(appointment.appointment_date);
    const month = date.toLocaleString("en-US", {
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });

    groupedMonths[month] = (groupedMonths[month] || 0) + 1;
  });

  setMonthlyAppointments(
    Object.entries(groupedMonths).map(([month, count]) => ({
      month,
      count,
    }))
  );
}
const { data: serviceData, error: serviceError } =
  await supabase
    .from("appointments")
    .select("service_id");

if (serviceError) {
  console.error("Service analytics error:", serviceError.message);
} else {
  const groupedServices = {};

  serviceData.forEach((appointment) => {
    const service = services.find(
      (item) => item.id === appointment.service_id
    );

    const serviceName = service?.name || "Unknown Service";

    groupedServices[serviceName] =
      (groupedServices[serviceName] || 0) + 1;
  });

  setServiceAppointments(
    Object.entries(groupedServices).map(([name, count]) => ({
      name,
      count,
    }))
  );
}
const revenue = (serviceData || []).reduce((total, appointment) => {
  const service = services.find(
    (item) => String(item.id) === String(appointment.service_id)
  );

  return total + (Number(service?.price) || 0);
}, 0);

setTotalRevenue(revenue);
const { data: statusData, error: statusError } =
  await supabase
    .from("appointments")
    .select("status");

if (statusError) {
  console.error("Appointment status error:", statusError.message);
} else {
  const groupedStatuses = {};

  statusData.forEach((appointment) => {
    const status = appointment.status || "pending";

    groupedStatuses[status] =
      (groupedStatuses[status] || 0) + 1;
  });

  setAppointmentStatuses(
    Object.entries(groupedStatuses).map(([status, count]) => ({
      status,
      count,
    }))
  );
}
const { data: tokenStatusData, error: tokenStatusError } =
  await supabase
    .from("tokens")
    .select("status");

if (tokenStatusError) {
  console.error("Token status error:", tokenStatusError.message);
} else {
  const groupedTokenStatuses = {};

  tokenStatusData.forEach((token) => {
    const status = token.status || "waiting";

    groupedTokenStatuses[status] =
      (groupedTokenStatuses[status] || 0) + 1;
  });

  setTokenStatuses(
    Object.entries(groupedTokenStatuses).map(([status, count]) => ({
      status,
      count,
    }))
  );
}
}
    setTotalAppointments(appointments.count || 0);
    setTotalTokens(tokens.count || 0);
    setCompletedTokens(completed.count || 0);
    setWaitingTokens(waiting.count || 0);
    setServingTokens(serving.count || 0);
setLastUpdated(new Date());
    setLoading(false);

  };

  fetchAnalytics();
}, [startDate, endDate, refreshKey]);
if (loading) {
  return <p>Loading analytics...</p>;
}
  return (
    <div className="my-tokens-page">
      <h1>Admin Analytics Dashboard</h1>
      <button
  type="button"
  onClick={() => setRefreshKey((prev) => prev + 1)}
>
  🔄 Refresh Analytics
</button>
{lastUpdated && (
  <p className="last-updated">
    Last Updated: {lastUpdated.toLocaleString()}
  </p>
)}
      <button
  type="button"
  onClick={downloadPDF}
>
  📄 Download Analytics PDF
</button>
<button type="button" onClick={downloadCSV}>
  📊 Export Analytics CSV
</button>
      <div className="date-filter">
  <label>
    Start Date:
    <input
      type="date"
      value={startDate}
      onChange={(e) => setStartDate(e.target.value)}
    />
  </label>

  <label>
    End Date:
    <input
      type="date"
      value={endDate}
      onChange={(e) => setEndDate(e.target.value)}
    />
  </label>
</div>
<button
  type="button"
  onClick={() => {
    setStartDate("");
    setEndDate("");
  }}
>
  Clear Dates
</button>
      <div className="admin-stats">
        <div className="stat-card">
<h3>Total Appointments</h3>
<h2>{totalAppointments}</h2>        </div>

        <div className="stat-card">
          <h3>Total Tokens</h3>
          <h2>{totalTokens}</h2>
        </div>

        <div className="stat-card completed-stat">
          <h3>Completed Tokens</h3>
          <h2>{completedTokens}</h2>
        </div>

        <div className="stat-card waiting-stat">
          <h3>Waiting Tokens</h3>
          <h2>{waitingTokens}</h2>
        </div>

        <div className="stat-card serving-stat">
          <h3>Serving Tokens</h3>
          <h2>{servingTokens}</h2>
        </div>
        
      </div>
      {dailyAppointments.length > 0 ? (
  <div className="daily-chart">
    {dailyAppointments.map((item) => {
      const maxCount = Math.max(
        ...dailyAppointments.map((data) => data.count),
        1
      );

      return (
        <div className="daily-chart-column" key={item.date}>
          <span>{item.count}</span>

          <div
            className="daily-chart-bar"
            style={{
              height: `${(item.count / maxCount) * 180}px`,
            }}
          />

          <small>{item.date}</small>
          <h2>Monthly Appointment Statistics</h2>

{monthlyAppointments.length > 0 ? (
  <div className="daily-chart">
    {monthlyAppointments.map((item) => {
      const maxCount = Math.max(
        ...monthlyAppointments.map((data) => data.count),
        1
      );

      return (
        <div className="daily-chart-column" key={item.month}>
          <span>{item.count}</span>

          <div
            className="daily-chart-bar"
            style={{
              height: `${(item.count / maxCount) * 180}px`,
            }}
          />

          <small>{item.month}</small>
        </div>
      );
    })}
  </div>
) : (
  <p>No monthly appointment data available.</p>
)}
        </div>
        
      );
    })}
    <h2>Service-wise Appointment Statistics</h2>

{serviceAppointments.length > 0 ? (
  <div className="daily-chart">
    {serviceAppointments.map((item) => {
      const maxCount = Math.max(
        ...serviceAppointments.map((data) => data.count),
        1
      );

      return (
        <div className="daily-chart-column" key={item.name}>
          <span>{item.count}</span>

          <div
            className="daily-chart-bar"
            style={{
              height: `${(item.count / maxCount) * 180}px`,
            }}
          />

          <small>{item.name}</small>
        </div>
      );
    })}
    <h2>Appointment Status Statistics</h2>

{appointmentStatuses.length > 0 ? (
  <div className="daily-chart">
    {appointmentStatuses.map((item) => {
      const maxCount = Math.max(
        ...appointmentStatuses.map((data) => data.count),
        1
      );

      return (
        <div className="daily-chart-column" key={item.status}>
          <span>{item.count}</span>

          <div
            className="daily-chart-bar"
            style={{
              height: `${(item.count / maxCount) * 180}px`,
            }}
          />

          <small>{item.status}</small>
        </div>
      );
    })}
    <h2>Token Status Statistics</h2>

{tokenStatuses.length > 0 ? (
  <div className="daily-chart">
    {tokenStatuses.map((item) => {
      const maxCount = Math.max(
        ...tokenStatuses.map((data) => data.count),
        1
      );

      return (
        <div className="daily-chart-column" key={item.status}>
          <span>{item.count}</span>

          <div
            className="daily-chart-bar"
            style={{
              height: `${(item.count / maxCount) * 180}px`,
            }}
          />

          <small>{item.status}</small>
        </div>
      );
    })}
  </div>
) : (
  <p>No token status data available.</p>
)}
  </div>
) : (
  <p>No appointment status data available.</p>
)}
  </div>
) : (
  <p>No service appointment data available.</p>
)}
  </div>
) : (
  <p>No appointment data available.</p>
)}
    </div>
  );
}

export default AdminAnalytics;