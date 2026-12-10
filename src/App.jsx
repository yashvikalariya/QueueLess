
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Button from "./components/Button";
import ServiceCard from "./components/Servicecard";
import Layout from "./components/Layout";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Services from "./pages/Services";
import ServiceDetails from "./pages/ServiceDetails";
import NotFound from "./pages/NotFound";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import Appointment from "./pages/Appointment";
import MyAppointments from "./pages/MyAppointments";
import MyTokens from "./pages/MyTokens";
import AdminTokens from "./pages/AdminTokens";
import AdminRoute from "./components/AdminRoute";
import AdminAnalytics from "./pages/AdminAnalytics";
import ResetPassword from "./pages/ResetPassword";

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route
          path="/"
          element={
            <main className="main-content">
              <Layout>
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
                </section>
              </Layout>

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
          }
        />

<Route element={<Layout />}>
  <Route path="/services" element={<Services />} />
  <Route path="/services/:id" element={<ServiceDetails />} />
</Route>        <Route path="*" element={<NotFound />} />
<Route path="/register" element={<Register />} />
<Route path="/login" element={<Login />} />
<Route path="/profile" element={<Profile />} />
<Route path="/appointment" element={<Appointment />} />
<Route
  path="/my-appointments"
  element={<MyAppointments />}
/>
<Route path="/my-tokens" element={<MyTokens />} />
<Route
  path="/admin-tokens"
  element={
    <AdminRoute>
      <AdminTokens />
    </AdminRoute>
  }
/>
<Route
  path="/admin-analytics"
  element={
    <AdminRoute>
      <AdminAnalytics />
    </AdminRoute>
  }
/>
<Route
  path="/reset-password"
  element={<ResetPassword />}
/>
      </Routes>

      <Footer />
    </BrowserRouter>
  );
}

export default App;
