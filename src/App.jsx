
import { useState } from "react";
import Header from "./components/Header.jsx";
import Card from "./components/Card";
import Badge from "./components/Badge";
import Footer from "./components/Footer";
import OrderTracker from "./components/OrderTracker.jsx";
import OrdersPanel from "./features/OrdersPanel.jsx";
import HealthStatus from "./components/HealthStatus.jsx";
import OrdersSummary from "./components/OrdersSummary.jsx";
import OrderManager from "./features/OrderManager.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import ModalDemo from "./components/ModalDemo.jsx";
import VirtualOrders from "./components/VirtualOrders.jsx";
import PerformanceDemo from "./components/PerformanceDemo.jsx";
import Upload from "./components/Upload.jsx";
import LiveOrders from "./components/LiveOrders.jsx";
import Auth from "./Auth.jsx";
import "./App.css";

function App() {
  const [auth, setAuth] = useState(() => {
    const accessToken = sessionStorage.getItem("accessToken");
    const refreshToken = sessionStorage.getItem("refreshToken");

    if (!accessToken || !refreshToken) {
      return null;
    }

    return {
      accessToken,
      refreshToken,
      user: { email: "Logged-in user" },
    };
  });

  function handleLogin(data) {
    sessionStorage.setItem("accessToken", data.accessToken);
    sessionStorage.setItem("refreshToken", data.refreshToken);
    setAuth(data);
  }

  function handleLogout() {
    sessionStorage.removeItem("accessToken");
    sessionStorage.removeItem("refreshToken");
    setAuth(null);
  }

  if (!auth) {
    return <Auth onLogin={handleLogin} />;
  }

  return (
    <ErrorBoundary>
      <div className="app">
        <Header />

        <div style={{ padding: "10px 20px", background: "white" }}>
          <span>Logged in as: {auth.user.email}</span>
          <button onClick={handleLogout} style={{ marginLeft: "15px" }}>
            Logout
          </button>
        </div>

        <main className="dashboard">
          <h2>Order Overview</h2>

          <div className="card-grid">
            <Card title="Total Orders" value="100">
              All registered orders
            </Card>

            <Card title="Active Orders" value="65">
              <Badge status="Active" />
            </Card>

            <Card title="Completed Orders" value="35">
              <Badge status="Completed" />
            </Card>
          </div>
        </main>

        <OrderTracker />
        <HealthStatus />
        <OrdersSummary />
        <OrdersPanel />
        <OrderManager />
        <ModalDemo />
        <VirtualOrders />
        <PerformanceDemo />
        <Upload />
        <LiveOrders />
        <Footer />
      </div>
    </ErrorBoundary>
  );
}

export default App;
