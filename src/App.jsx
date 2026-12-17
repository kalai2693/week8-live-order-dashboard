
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
import "./App.css";

function App() {
  return (
    <ErrorBoundary>
      <div className="app">
        <Header />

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
        <Footer />
      </div>
    </ErrorBoundary>
  );
}

export default App;
