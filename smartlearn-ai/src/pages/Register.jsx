
import { useState } from "react";
import "./Register.css";

function Register({ onBackToLogin }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState("");

  const handleRegister = async (event) => {
    event.preventDefault();

    setErrors({});
    setSuccess("");

    // Frontend validation
    const newErrors = {};

    if (name.trim().length < 2) {
      newErrors.name = "Name must contain at least 2 characters.";
    }

    if (!email.trim()) {
      newErrors.email = "Email is required.";
    }

    if (password.length < 6) {
      newErrors.password = "Password must contain at least 6 characters.";
    }

    if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:8080/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            password,
          }),
        }
      );

      // Safely read backend response
      const responseText = await response.text();

      let data = {};

      if (responseText) {
        try {
          data = JSON.parse(responseText);
        } catch {
          data = { message: responseText };
        }
      }

      if (!response.ok) {
        const message =
          data.message ||
          data.error ||
          "Registration failed. Please try again.";

        const lowerMessage = String(message).toLowerCase();

        if (
          lowerMessage.includes("email") ||
          lowerMessage.includes("already") ||
          lowerMessage.includes("exist") ||
          lowerMessage.includes("duplicate")
        ) {
          setErrors({ email: message });
        } else if (lowerMessage.includes("name")) {
          setErrors({ name: message });
        } else if (lowerMessage.includes("password")) {
          setErrors({ password: message });
        } else {
          setErrors({ general: message });
        }

        return;
      }

      setSuccess("Account created successfully! Please login.");

      setName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");

    } catch (error) {
      setErrors({
        general: "Unable to connect to server. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-container">
      <h1>SmartLearn AI</h1>
      <h2>Create Account</h2>
      <p>Start your learning journey with us.</p>

      <form onSubmit={handleRegister}>

        {/* Name */}
        <div className="register-field">
          <input
            type="text"
            placeholder="Enter your full name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setErrors((prev) => ({ ...prev, name: "" }));
            }}
            required
          />
          {errors.name && (
            <small className="field-error">{errors.name}</small>
          )}
        </div>

        {/* Email */}
        <div className="register-field">
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setErrors((prev) => ({ ...prev, email: "" }));
            }}
            required
          />
          {errors.email && (
            <small className="field-error">{errors.email}</small>
          )}
        </div>

        {/* Password */}
        <div className="register-field">
          <input
            type="password"
            placeholder="Create password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setErrors((prev) => ({ ...prev, password: "" }));
            }}
            required
          />
          {errors.password && (
            <small className="field-error">{errors.password}</small>
          )}
        </div>

        {/* Confirm Password */}
        <div className="register-field">
          <input
            type="password"
            placeholder="Confirm password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              setErrors((prev) => ({ ...prev, confirmPassword: "" }));
            }}
            required
          />
          {errors.confirmPassword && (
            <small className="field-error">
              {errors.confirmPassword}
            </small>
          )}
        </div>

        {errors.general && (
          <p className="register-error">{errors.general}</p>
        )}

        {success && (
          <p className="register-success">{success}</p>
        )}

        <button type="submit" disabled={loading}>
          {loading ? "Creating Account..." : "Sign Up"}
        </button>

        <p className="login-link">
          Already have an account?
          <span onClick={onBackToLogin}> Login</span>
        </p>

      </form>
    </div>
  );
}

export default Register;
