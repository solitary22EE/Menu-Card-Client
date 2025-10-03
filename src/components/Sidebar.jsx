import { Link } from "react-router-dom";

const Sidebar = () => {
  return (
    <aside className="bg-gray-800 text-white w-60 min-h-screen p-5">
      <ul className="space-y-4">
        <li><Link to="/dashboard" className="hover:text-indigo-400">Dashboard</Link></li>
        <li><Link to="/categories" className="hover:text-indigo-400">Categories</Link></li>
        <li><Link to="/products" className="hover:text-indigo-400">Products</Link></li>
        <li><Link to="/reports" className="hover:text-indigo-400">Reports</Link></li>
      </ul>
    </aside>
  );
};

export default Sidebar;
