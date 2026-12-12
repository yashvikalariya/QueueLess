
import { useState } from "react";
import { Link } from "react-router-dom";
import services from "../data/services";

function Services() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sortOrder, setSortOrder] = useState("az");
  const [expandedService, setExpandedService] = useState(null);

  // Search and Category Filter
  const filteredServices = services.filter((service) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      service.name.toLowerCase().includes(searchText) ||
      service.businessName.toLowerCase().includes(searchText) ||
      String(service.businessId).includes(search) ||
      service.category.toLowerCase().includes(searchText) ||
      service.description.toLowerCase().includes(searchText) ||
      service.duration.toLowerCase().includes(searchText) ||
      String(service.price).includes(search) ||
      service.hours.toLowerCase().includes(searchText) ||
      service.subServices?.some((sub) =>
        sub.name.toLowerCase().includes(searchText)
      );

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

  // Show and Hide Sub-Services
  const toggleSubServices = (serviceId) => {
    setExpandedService((previous) =>
      previous === serviceId ? null : serviceId
    );
  };

  return (
    <div className="services-page">
      <h1>Our Services</h1>
      <p>Explore our available services.</p>

      {/* Search */}
      <input
        type="text"
        placeholder="Search services..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <button type="button" onClick={() => setSearch("")}>
        Clear Search
      </button>

      {/* Category Filter */}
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

      {/* Sorting */}
      <select
        value={sortOrder}
        onChange={(e) => setSortOrder(e.target.value)}
      >
        <option value="az">Name: A to Z</option>
        <option value="za">Name: Z to A</option>
        <option value="low">Price: Low to High</option>
        <option value="high">Price: High to Low</option>
      </select>

      {/* Services */}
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

              {/* View Details */}
              <Link to={`/services/${service.id}`}>
                View Details
              </Link>

              <br />

              {/* Book Main Service */}
              <Link to={`/appointment?service=${service.id}`}>
                Book Appointment
              </Link>

              <br />

              {/* Sub-Service Button */}
              <button
                type="button"
                className="subservice-toggle-btn"
                onClick={() => toggleSubServices(service.id)}
              >
                {expandedService === service.id
                  ? "Hide Sub-Services ▲"
                  : "View Sub-Services ▼"}
              </button>

              {/* Sub-Service List */}
              {expandedService === service.id && (
                <div className="subservice-container">
                  <h4>Available Sub-Services</h4>

                  {service.subServices?.map((subService) => (
                    <div
                      className="subservice-card"
                      key={subService.id}
                    >
                      <h5>{subService.name}</h5>

                      <p>
                        Duration: {subService.duration}
                      </p>

                      <p>
                        Price: ₹{subService.price}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="no-results">
            <h3>No Services Found!</h3>
            <p>
              Try another service name, business name or category.
            </p>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCategory("All");
              }}
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Services;
