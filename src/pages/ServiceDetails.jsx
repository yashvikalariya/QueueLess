import { useParams } from "react-router-dom";
import services from "../data/services";

function ServiceDetails() {
  const { id } = useParams();

  const service = services.find(
    (item) => item.id === Number(id)
  );

  if (!service) {
    return <h2>Service Not Found!</h2>;
  }

  return (
    <div className="service-details">
      <h1>{service.name}</h1>
      <p>Business Name: {service.businessName}</p>
      <p>Business ID: {service.businessId}</p>
      <p>Category: {service.category}</p>
      <p>Duration: {service.duration}</p>
      <p>Business Hours: {service.hours}</p>
      <p>Price: ₹{service.price}</p>
      <p>{service.description}</p>
    </div>
  );
}

export default ServiceDetails;