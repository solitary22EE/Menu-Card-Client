import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

const Reports = () => {
  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1">
        <Navbar />
        <div className="p-6">
          <h2 className="text-xl font-bold mb-4">Reports</h2>
          <p>Here you will see sales and seasonal reports.</p>
        </div>
      </div>
    </div>
  );
};

export default Reports;
