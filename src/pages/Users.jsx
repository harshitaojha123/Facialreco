import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

function Users() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/users");
      setUsers(res.data.users);
      toast.info(`📚 Found ${res.data.count} users`);
    } catch (error) {
      toast.error("❌ Failed to load users");
    }
  };

  const resetDatabase = async () => {
    if (!window.confirm("Are you sure you want to delete all users?")) return;
    try {
      const res = await axios.delete("http://127.0.0.1:8000/reset");
      setUsers([]);
      toast.warn(`🗑️ Cleared ${res.data.deleted} users`);
    } catch (error) {
      toast.error("❌ Reset failed!");
    }
  };

  return (
    <div style={{ padding: "30px", textAlign: "center" }}>
      <h1>👥 Registered Users</h1>
      <button
        onClick={resetDatabase}
        style={{
          background: "#f44336",
          color: "white",
          border: "none",
          borderRadius: "5px",
          padding: "10px 20px",
          cursor: "pointer",
          marginBottom: "20px",
        }}
      >
        Reset Database
      </button>

      {users.length === 0 ? (
        <p>No users found!</p>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
            gap: "20px",
            marginTop: "20px",
          }}
        >
          {users.map((u, i) => (
            <div
              key={i}
              style={{
                border: "1px solid #ddd",
                borderRadius: "10px",
                padding: "10px",
                boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
              }}
            >
              <img
                src={`http://127.0.0.1:8000/images/${u}.jpg`}
                alt={u}
                style={{
                  width: "100%",
                  borderRadius: "10px",
                  objectFit: "cover",
                  height: "150px",
                }}
              />
              <h3 style={{ marginTop: "10px" }}>{u}</h3>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Users;
