
import { useState } from "react";
import { Link } from "react-router-dom";
import services from "../data/services";

function Services() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sortOrder, setSortOrder] = useState("az");

  // Search and Category Filter
  const filteredServices = services.filter((service) => {
const matchesSearch =
  service.name.toLowerCase().includes(search.toLowerCase()) ||
  service.businessName.toLowerCase().includes(search.toLowerCase()) ||
  String(service.businessId).includes(search) ||
  service.category.toLowerCase().includes(search.toLowerCase()) ||
  service.description.toLowerCase().includes(search.toLowerCase()) ||
  service.duration.toLowerCase().includes(search.toLowerCase()) ||
  String(service.price).includes(search) ||
  service.hours.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || service.category === category;

    return matchesSearch && matchesCategory;
  });

  // Sorting
  const sortedServices = [...filteredServices].sort((a, b) => {
    if (sortOrder === "az") {
      return a.name.localeCompare(b.name);
    }
    if (sortOrder === "za") {
      return b.name.localeCompare(a.name);
    }
    if (sortOrder === "low") {
      return a.price - b.price;
    }
    if (sortOrder === "high") {
      return b.price - a.price;
    }
    return 0;
  });

  return (
    <div className="services-page">
      <h1>Our Services</h1>
      <p>Explore our available services.</p>

      <input
        type="text"
        placeholder="Search services..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <button onClick={() => setSearch("")}>
  Clear Search
</button>

      <select
        value={category}
        onChange={(e) => setCategory(e.target.value)}
      >
        <option value="All">All Categories</option>
        <option value="Healthcare">Healthcare</option>
        <option value="Beauty">Beauty</option>
        <option value="Finance">Finance</option>
        <option value="Automobile">Automobile</option>
      </select>

      <select
        value={sortOrder}
        onChange={(e) => setSortOrder(e.target.value)}
      >
        <option value="az">Name: A to Z</option>
        <option value="za">Name: Z to A</option>
        <option value="low">Price: Low to High</option>
        <option value="high">Price: High to Low</option>
      </select>

      <div className="service-container">
        {sortedServices.length > 0 ? (
          sortedServices.map((service) => (
            <div className="service-card" key={service.id}>
              <h3>{service.name}</h3>
              <p>Business: {service.businessName}</p>
              <p>Category: {service.category}</p>
              <p>Duration: {service.duration}</p>
              <p>Business Hours: {service.hours}</p>
              <p>Price: ₹{service.price}</p>
              <p>{service.description}</p>

              <Link to={`/services/${service.id}`}>
                View Details
              </Link>

<Link to={`/appointment?service=${service.id}`}>
  Book Appointment
</Link>            </div>
          ))
        ) : (
<div className="no-results">
  <h3>No Services Found!</h3>
  <p>Try another service name, business name or category.</p>
  <button onClick={() => {
    setSearch("");
    setCategory("All");
  }}>
    Reset Filters
  </button>
</div>        )}
      </div>
    </div>
  );
}

export default Services;
