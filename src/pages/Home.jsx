import React, { useState, useRef } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import Webcam from "react-webcam";
import "react-toastify/dist/ReactToastify.css";

const API_BASE = "http://127.0.0.1:8000";

function Home() {
  const [username, setUsername] = useState("");
  const [file, setFile] = useState(null);
  const [result, setResult] = useState("");
  const [useCamera, setUseCamera] = useState(false);
  const webcamRef = useRef(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  const videoConstraints = {
    width: 400,
    height: 300,
    facingMode: "user",
  };

  // 📚 Fetch all registered users
  const fetchUsers = async () => {
    try {
      const res = await axios.get(`${API_BASE}/users`);
      setUsers(res.data.users);
      toast.info(`📚 Found ${res.data.count} users`);
    } catch (error) {
      toast.error("❌ Failed to fetch users");
    }
  };

  // 🗑️ Reset database
  const resetDatabase = async () => {
    if (!window.confirm("Are you sure you want to delete all users?")) return;
    try {
      const res = await axios.delete(`${API_BASE}/reset`);
      setUsers([]);
      toast.warn(`🗑️ Database cleared (${res.data.deleted} users removed)`);
    } catch (error) {
      toast.error("❌ Failed to reset database");
    }
  };

  // 📸 Capture image from webcam
  const capture = () => {
    const imageSrc = webcamRef.current.getScreenshot();
    if (!imageSrc) {
      toast.error("Camera not ready!");
      return;
    }

    const byteString = atob(imageSrc.split(",")[1]);
    const mimeString = imageSrc.split(",")[0].split(":")[1].split(";")[0];
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) {
      ia[i] = byteString.charCodeAt(i);
    }

    const blob = new Blob([ab], { type: mimeString });
    const capturedFile = new File([blob], "capture.jpg", { type: mimeString });
    setFile(capturedFile);
    toast.success("📸 Captured photo from webcam!");
  };

  // 🧩 Register user
  const handleRegister = async () => {
    if (!username || !file) {
      toast.error("Please enter a username and capture or upload an image!");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await axios.post(`${API_BASE}/register/${username}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.data?.status === "registered") {
        toast.success(`✅ ${username} registered successfully!`);
      } else {
        toast.error(`⚠️ ${res.data.error || "Registration failed!"}`);
      }
    } catch (error) {
      console.error("❌ Registration error:", error);
      toast.error("❌ Registration failed! Check backend connection.");
    }
  };

  // 🧠 Recognize user
  const handleRecognize = async () => {
    if (!file) {
      toast.error("Please capture or upload an image first!");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await axios.post(`${API_BASE}/recognize`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.data.recognized) {
        toast.success(`🧠 Recognized: ${res.data.user}`);
        setResult(`Recognized as ${res.data.user} (Score: ${res.data.score.toFixed(2)})`);
      } else {
        toast.warn("🤔 Face not recognized");
        setResult("Unknown face");
      }
    } catch (error) {
      console.error("❌ Recognition error:", error);
      toast.error("❌ Recognition failed!");
    }
  };

  return (
    <div style={{ textAlign: "center", marginTop: "30px", fontFamily: "Arial" }}>
      <h1>👤 Facial Recognition System</h1>

      {/* Username + Webcam Toggle */}
      <div style={{ marginTop: "20px" }}>
        <input
          type="text"
          placeholder="Enter username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          style={{
            padding: "10px",
            width: "250px",
            marginBottom: "10px",
            borderRadius: "6px",
            border: "1px solid #aaa",
          }}
        />
        <br />
        <button
          onClick={() => setUseCamera(!useCamera)}
          style={{
            background: "#673ab7",
            color: "white",
            border: "none",
            borderRadius: "5px",
            padding: "8px 16px",
            margin: "10px",
            cursor: "pointer",
          }}
        >
          {useCamera ? "📁 Use File Upload" : "📷 Use Webcam"}
        </button>
      </div>

      {/* Webcam OR File Upload */}
      {useCamera ? (
        <div style={{ marginTop: "10px" }}>
          <Webcam
            audio={false}
            height={300}
            width={400}
            ref={webcamRef}
            screenshotFormat="image/jpeg"
            videoConstraints={videoConstraints}
          />
          <br />
          <button
            onClick={capture}
            style={{
              background: "#ff5722",
              color: "white",
              border: "none",
              borderRadius: "5px",
              padding: "10px 20px",
              marginTop: "10px",
              cursor: "pointer",
            }}
          >
            Capture Photo
          </button>
        </div>
      ) : (
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setFile(e.target.files[0])}
          style={{ marginTop: "10px" }}
        />
      )}

      {/* Register / Recognize Buttons */}
      <div style={{ marginTop: "20px" }}>
        <button
          onClick={handleRegister}
          style={{
            background: "#4caf50",
            color: "white",
            border: "none",
            borderRadius: "5px",
            padding: "10px 20px",
            marginRight: "10px",
            cursor: "pointer",
          }}
        >
          Register
        </button>
        <button
          onClick={handleRecognize}
          style={{
            background: "#2196f3",
            color: "white",
            border: "none",
            borderRadius: "5px",
            padding: "10px 20px",
            cursor: "pointer",
          }}
        >
          Recognize
        </button>
      </div>

      {/* Recognition Result */}
      {result && (
        <div style={{ marginTop: "30px", fontSize: "20px" }}>
          <strong>🧾 Result:</strong> {result}
        </div>
      )}

      {/* View / Reset Users */}
      <div style={{ marginTop: "30px" }}>
        <button
          onClick={fetchUsers}
          style={{
            background: "#9c27b0",
            color: "white",
            border: "none",
            borderRadius: "5px",
            padding: "10px 20px",
            marginRight: "10px",
            cursor: "pointer",
          }}
        >
          View Registered Users
        </button>
        <button
          onClick={resetDatabase}
          style={{
            background: "#f44336",
            color: "white",
            border: "none",
            borderRadius: "5px",
            padding: "10px 20px",
            cursor: "pointer",
          }}
        >
          Reset Database
        </button>
      </div>

      {users.length > 0 && (
        <div style={{ marginTop: "20px" }}>
          <h3>👥 Registered Users:</h3>
          <ul style={{ listStyle: "none", padding: 0 }}>
            {users.map((u, i) => (
              <li key={i} style={{ marginTop: "5px", fontWeight: "bold" }}>
                {i + 1}. {u}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default Home;
