import { useEffect, useState } from "react";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
} from "firebase/firestore";
import { db } from "../../firebase";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

const defaultCategories = [
  "Drinks",
  "Starters",
  "Main Course",
  "Desserts",
];

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingValue, setEditingValue] = useState("");

  // Fetch categories from Firebase
  const fetchCategories = async () => {
    const snapshot = await getDocs(collection(db, "categories"));
    const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    
    // If empty, add default categories
    if (data.length === 0) {
      defaultCategories.forEach(async (cat) => {
        await addDoc(collection(db, "categories"), { name: cat });
      });
      fetchCategories(); // re-fetch after adding defaults
    } else {
      setCategories(data);
    }
  };

  const addCategory = async () => {
    if (!newCategory) return;
    await addDoc(collection(db, "categories"), { name: newCategory });
    setNewCategory("");
    fetchCategories();
  };

  const deleteCategory = async (id) => {
    await deleteDoc(doc(db, "categories", id));
    fetchCategories();
  };

  const startEdit = (category) => {
    setEditingId(category.id);
    setEditingValue(category.name);
  };

  const updateCategory = async (id) => {
    if (!editingValue) return;
    await updateDoc(doc(db, "categories", id), { name: editingValue });
    setEditingId(null);
    setEditingValue("");
    fetchCategories();
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <div className="p-6">
          <h2 className="text-3xl font-bold mb-4">Category Management</h2>
          <p className="mb-6 text-gray-600">
            Manage categories: create, update, delete. Default categories:
            Drinks, Starters, Main Course, Desserts.
          </p>

          {/* Add new category */}
          <div className="flex mb-6 max-w-md">
            <input
              type="text"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="Add new category..."
              className="border rounded-l px-4 py-2 w-full focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              onClick={addCategory}
              className="bg-indigo-500 text-white px-6 rounded-r hover:bg-indigo-600 transition"
            >
              Add
            </button>
          </div>

          {/* Category list */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="bg-white p-4 rounded-lg shadow hover:shadow-lg transition flex flex-col justify-between"
              >
                {editingId === cat.id ? (
                  <>
                    <input
                      value={editingValue}
                      onChange={(e) => setEditingValue(e.target.value)}
                      className="border px-2 py-1 rounded focus:outline-none mb-2"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => updateCategory(cat.id)}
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
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">
                      {cat.name}
                    </h3>
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => startEdit(cat)}
                        className="text-blue-500 hover:text-blue-700"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteCategory(cat.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Categories;
