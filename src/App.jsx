
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Button from "./components/Button";
import ServiceCard from "./components/Servicecard";
import Sidebar from "./components/Sidebar";
import Layout from "./components/Layout";
import "./App.css";

function App() {
  return (
    <>
      <Navbar />

      <main className="main-content">
<Layout>
        {/* Hero Section */}
        <section className="hero-section">
          <div className="hero-content">
            <h1>
              Skip The Wait,
              <span> Save Your Time!</span>
            </h1>

            <p>
              Book appointments online, get your digital
              token and track your queue from anywhere.
            </p>

            <Button
              text="Book Appointment"
              onClick={() => alert("Let's Book Your Appointment!")}
            />
          </div>
          <main className="main-content">
</main>
        </section>
        </Layout>


        {/* Services Section */}
        <section className="services-section">
          <h2>Our Services</h2>

          <p>Manage your appointments easily with QueueLess.</p>

          <div className="service-container">

            <ServiceCard
              icon="📅"
              title="Book Appointment"
              description="Book your appointment easily online."
            />

            <ServiceCard
              icon="🎫"
              title="Get Digital Token"
              description="Get your queue token without waiting."
            />

            <ServiceCard
              icon="📱"
              title="Track Your Queue"
              description="Track your queue status in real time."
            />

          </div>
        </section>

      </main>

      <Footer />
    </>
  );
}

export default App;
