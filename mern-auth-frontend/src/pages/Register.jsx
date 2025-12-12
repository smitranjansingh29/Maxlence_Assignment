import { useForm } from "react-hook-form";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function Register() {
  const { register: registerUser, loading } = useAuth();
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm();
  const [preview, setPreview] = useState(null);
  const navigate = useNavigate();

  const onImage = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setValue("avatar", file);
      setPreview(URL.createObjectURL(file));
    } else {
      setPreview(null);
      setValue("avatar", null);
    }
  };

  const onSubmit = async (values) => {
    const fd = new FormData();
    fd.append("name", values.name);
    fd.append("email", values.email);
    fd.append("password", values.password);
    if (values.avatar) fd.append("avatar", values.avatar);
    const res = await registerUser(fd);
    if (res.ok) {
      alert("Registered! Please verify your email to login.");
      navigate("/login"); // ✅ uses React Router, no ESLint warning
    } else {
      alert(res.message || "Registration failed");
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h2>Create account</h2>
        <form className="row" onSubmit={handleSubmit(onSubmit)}>
          <div className="row row-2">
            <div>
              <label className="label">Name</label>
              <input
                className="input"
                placeholder="Your name"
                {...register("name", { required: "Name is required" })}
              />
              {errors.name && (
                <div className="error">{errors.name.message}</div>
              )}

              <label className="label" style={{ marginTop: 10 }}>
                Email
              </label>
              <input
                className="input"
                placeholder="email@example.com"
                type="email"
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^\S+@\S+$/i,
                    message: "Enter a valid email",
                  },
                })}
              />
              {errors.email && (
                <div className="error">{errors.email.message}</div>
              )}

              <label className="label" style={{ marginTop: 10 }}>
                Password
              </label>
              <input
                className="input"
                type="password"
                placeholder="Min 6 chars"
                {...register("password", {
                  required: true,
                  minLength: { value: 6, message: "Min 6 characters" },
                })}
              />
              {errors.password && (
                <div className="error">
                  {errors.password.message || "Password is required"}
                </div>
              )}
            </div>

            <div>
              <label className="label">Profile Image</label>
              <input
                className="input"
                type="file"
                accept="image/*"
                onChange={onImage}
              />
              {preview && (
                <img className="preview" src={preview} alt="preview" />
              )}
              <div style={{ fontSize: 12, opacity: 0.7, marginTop: 6 }}>
                Preview updates immediately before upload.
              </div>
            </div>
          </div>

          <div className="actions">
            <button className="btn primary" type="submit" disabled={loading}>
              Register
            </button>
            <a href="/login" className="btn">
              Already have an account?
            </a>
          </div>
        </form>
      </div>
    </div>
  );
}
