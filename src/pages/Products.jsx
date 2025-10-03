import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { db } from "../../firebase";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
} from "firebase/firestore";

const Products = () => {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);

  const [newProduct, setNewProduct] = useState({
    name: "",
    ingredients: "",
    description: "",
    price: "",
    category: "",
    active: true,
    imageUrl: "",
    startDate: "",
    endDate: "",
  });

  const [editingId, setEditingId] = useState(null);
  const [editingProduct, setEditingProduct] = useState({});

  // Fetch categories
  const fetchCategories = async () => {
    const snapshot = await getDocs(collection(db, "categories"));
    setCategories(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
  };

  // Fetch products and auto-update active status
  const fetchProducts = async () => {
    const snapshot = await getDocs(collection(db, "products"));
    const fetchedProducts = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    const today = new Date();

    // Auto-update active status based on date range
    for (const prod of fetchedProducts) {
      if (prod.startDate && prod.endDate) {
        const start = new Date(prod.startDate);
        const end = new Date(prod.endDate);
        const shouldBeActive = today >= start && today <= end;

        if (prod.active !== shouldBeActive) {
          await updateDoc(doc(db, "products", prod.id), {
            active: shouldBeActive,
          });
          prod.active = shouldBeActive;
        }
      }
    }

    setProducts(fetchedProducts);
  };

  useEffect(() => {
    fetchCategories();
    fetchProducts();
  }, []);

  // Add new product
  const addProduct = async () => {
    if (!newProduct.name || !newProduct.category) {
      alert("Name and category are required!");
      return;
    }

    await addDoc(collection(db, "products"), newProduct);

    setNewProduct({
      name: "",
      ingredients: "",
      description: "",
      price: "",
      category: "",
      active: true,
      imageUrl: "",
      startDate: "",
      endDate: "",
    });
    fetchProducts();
  };

  // Delete product
  const deleteProduct = async (id) => {
    await deleteDoc(doc(db, "products", id));
    fetchProducts();
  };

  // Start editing
  const startEdit = (product) => {
    setEditingId(product.id);
    setEditingProduct(product);
  };

  // Update product
  const updateProduct = async () => {
    await updateDoc(doc(db, "products", editingId), editingProduct);
    setEditingId(null);
    setEditingProduct({});
    fetchProducts();
  };

  // Manual toggle (overrides seasonal auto)
  const toggleActive = async (product) => {
    await updateDoc(doc(db, "products", product.id), {
      active: !product.active,
    });
    fetchProducts();
  };

  // Group products by category
  const groupedProducts = categories.map((cat) => ({
    ...cat,
    products: products.filter((prod) => prod.category === cat.name),
  }));

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <div className="p-6">
          <h2 className="text-3xl font-bold mb-4">Products Management</h2>
          <p className="mb-6 text-gray-600">
            Add, update, delete, activate/deactivate products with seasonal rules.
          </p>

          {/* Add New Product */}
          <div className="bg-white p-6 rounded shadow mb-6 max-w-2xl">
            <h3 className="text-xl font-semibold mb-4">Add New Product</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Name"
                value={newProduct.name}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, name: e.target.value })
                }
                className="border rounded px-3 py-2"
              />
              <input
                type="text"
                placeholder="Ingredients"
                value={newProduct.ingredients}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, ingredients: e.target.value })
                }
                className="border rounded px-3 py-2"
              />
              <textarea
                placeholder="Description"
                value={newProduct.description}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, description: e.target.value })
                }
                className="border rounded px-3 py-2 md:col-span-2"
              />
              <input
                type="number"
                placeholder="Price"
                value={newProduct.price}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, price: e.target.value })
                }
                className="border rounded px-3 py-2"
              />
              <select
                value={newProduct.category}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, category: e.target.value })
                }
                className="border rounded px-3 py-2"
              >
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Image URL"
                value={newProduct.imageUrl}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, imageUrl: e.target.value })
                }
                className="border rounded px-3 py-2 md:col-span-2"
              />

              {/* Seasonal activation */}
              <label className="text-sm text-gray-600">Start Date</label>
              <input
                type="date"
                value={newProduct.startDate}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, startDate: e.target.value })
                }
                className="border rounded px-3 py-2"
              />
              <label className="text-sm text-gray-600">End Date</label>
              <input
                type="date"
                value={newProduct.endDate}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, endDate: e.target.value })
                }
                className="border rounded px-3 py-2"
              />
            </div>
            <button
              onClick={addProduct}
              className="mt-4 bg-indigo-500 text-white px-6 py-2 rounded hover:bg-indigo-600 transition"
            >
              Add Product
            </button>
          </div>

          {/* Product List */}
          {groupedProducts.map((cat) => (
            <div key={cat.id} className="mb-8">
              <h3 className="text-2xl font-semibold mb-4 border-b pb-2">
                {cat.name}
              </h3>
              {cat.products.length === 0 ? (
                <p className="text-gray-500">No products in this category.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {cat.products.map((prod) => (
                    <div
                      key={prod.id}
                      className="bg-white p-4 rounded shadow hover:shadow-lg transition flex flex-col justify-between"
                    >
                      {editingId === prod.id ? (
                        <>
                          <input
                            type="text"
                            value={editingProduct.name}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                name: e.target.value,
                              })
                            }
                            className="border px-2 py-1 rounded mb-2"
                          />
                          <input
                            type="text"
                            value={editingProduct.ingredients}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                ingredients: e.target.value,
                              })
                            }
                            className="border px-2 py-1 rounded mb-2"
                          />
                          <textarea
                            value={editingProduct.description}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                description: e.target.value,
                              })
                            }
                            className="border px-2 py-1 rounded mb-2"
                          />
                          <input
                            type="number"
                            value={editingProduct.price}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                price: e.target.value,
                              })
                            }
                            className="border px-2 py-1 rounded mb-2"
                          />
                          <select
                            value={editingProduct.category}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                category: e.target.value,
                              })
                            }
                            className="border px-2 py-1 rounded mb-2"
                          >
                            <option value="">Select Category</option>
                            {categories.map((cat) => (
                              <option key={cat.id} value={cat.name}>
                                {cat.name}
                              </option>
                            ))}
                          </select>
                          <input
                            type="text"
                            placeholder="Image URL"
                            value={editingProduct.imageUrl}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                imageUrl: e.target.value,
                              })
                            }
                            className="border px-2 py-1 rounded mb-2"
                          />
                          <input
                            type="date"
                            value={editingProduct.startDate || ""}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                startDate: e.target.value,
                              })
                            }
                            className="border px-2 py-1 rounded mb-2"
                          />
                          <input
                            type="date"
                            value={editingProduct.endDate || ""}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                endDate: e.target.value,
                              })
                            }
                            className="border px-2 py-1 rounded mb-2"
                          />

                          <div className="flex justify-end gap-2">
                            <button
                              onClick={updateProduct}
                              className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600 transition"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => setEditingId(null)}
                              className="bg-gray-300 px-3 py-1 rounded hover:bg-gray-400 transition"
                            >
                              Cancel
                            </button>
                          </div>
                        </>
                      ) : (
                        <>
                          {prod.imageUrl && (
                            <img
                              src={prod.imageUrl}
                              alt={prod.name}
                              className="h-32 w-full object-cover rounded mb-2"
                            />
                          )}
                          <h3 className="text-lg font-semibold">{prod.name}</h3>
                          <p className="text-sm text-gray-600">
                            {prod.ingredients}
                          </p>
                          <p className="text-gray-700 font-medium">
                            ${prod.price}
                          </p>
                          <p className="text-xs text-gray-500">
                            {prod.startDate} → {prod.endDate}
                          </p>
                          <span
                            className={`mt-2 inline-block px-2 py-1 rounded text-sm text-white ${
                              prod.active ? "bg-green-500" : "bg-gray-400"
                            }`}
                          >
                            {prod.active ? "Active" : "Inactive"}
                          </span>

                          {/* Manual toggle always available */}
                          <div className="flex justify-between mt-2">
                            <button
                              onClick={() => toggleActive(prod)}
                              className={`px-2 py-1 rounded text-white ${
                                prod.active ? "bg-green-500" : "bg-gray-400"
                              } hover:opacity-80 transition`}
                            >
                              {prod.active ? "Deactivate" : "Activate"}
                            </button>
                            <div className="flex gap-2">
                              <button
                                onClick={() => startEdit(prod)}
                                className="text-blue-500 hover:text-blue-700"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => deleteProduct(prod.id)}
                                className="text-red-500 hover:text-red-700"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Products;
