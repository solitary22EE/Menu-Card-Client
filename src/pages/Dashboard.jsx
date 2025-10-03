import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import { db } from "../../firebase";
import { collection, getDocs } from "firebase/firestore";
import { useAuth } from "../context/AuthContext";

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch categories and products from Firebase
  const fetchCategories = async () => {
    const snapshot = await getDocs(collection(db, "categories"));
    setCategories(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  const fetchProducts = async () => {
    const snapshot = await getDocs(collection(db, "products"));
    setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  useEffect(() => {
    fetchCategories();
    fetchProducts();
  }, []);

  // Filter products based on search query
  const filteredProducts = products.filter(
    prod =>
      prod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prod.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Group filtered products by category
  const groupedProducts = categories
    .map(cat => ({
      ...cat,
      products: filteredProducts.filter(prod => prod.category === cat.name),
    }))
    .filter(cat => cat.products.length > 0); // Only categories with products

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        {/* Top bar with Logout button and search */}
        <div className="flex items-center justify-between p-4 bg-white shadow">
          <input
            type="text"
            placeholder="Search by category or product..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="border rounded px-4 py-2 w-full max-w-md"
          />
          <button
            onClick={logout}
            className="ml-4 bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition"
          >
            Logout
          </button>
        </div>

        {/* Display categories and products */}
        <div className="p-6 space-y-8">
          {groupedProducts.map((cat) => (
            <div key={cat.id}>
              <h2 className="text-xl font-semibold mb-4 border-b pb-2">{cat.name}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {cat.products.map((prod) => (
                  <div
                    key={prod.id}
                    className="bg-white p-4 rounded shadow hover:shadow-lg transition flex flex-col justify-between"
                  >
                    {prod.imageUrl && (
                      <img
                        src={prod.imageUrl}
                        alt={prod.name}
                        className="h-32 w-full object-cover rounded mb-2"
                      />
                    )}
                    <h3 className="text-lg font-semibold">{prod.name}</h3>
                    <p className="text-gray-700 font-medium">${prod.price}</p>
                    <span
                      className={`mt-2 inline-block px-2 py-1 rounded text-sm text-white ${
                        prod.active ? "bg-green-500" : "bg-gray-400"
                      }`}
                    >
                      {prod.active ? "Active" : "Inactive"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {groupedProducts.length === 0 && (
            <p className="text-gray-500">No products found for your search.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
