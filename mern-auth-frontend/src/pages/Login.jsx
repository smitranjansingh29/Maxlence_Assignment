import { useForm } from "react-hook-form";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (values) => {
    const res = await login(values);
    if (res.ok) {
      // ✅ React Router navigation (no ESLint warning)
      navigate("/");
    } else {
      alert(res.message || "Login failed");
    }
  };

  const loginGoogle = () => {
    // Redirect to backend OAuth route
    window.location.assign(
      (import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api") +
        "/auth/google"
    );
  };

  return (
    <div className="container">
      <div className="card">
        <h2>Login</h2>
        <form className="row" onSubmit={handleSubmit(onSubmit)}>
          <div className="row row-2">
            <div>
              <label className="label">Email</label>
              <input
                className="input"
                type="email"
                {...register("email", { required: "Email is required" })}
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
                {...register("password", { required: "Password is required" })}
              />
              {errors.password && (
                <div className="error">{errors.password.message}</div>
              )}
            </div>
          </div>

          <div className="actions">
            <button className="btn primary" type="submit" disabled={loading}>
              Login
            </button>
            <a className="btn" href="/request-reset">
              Forgot password?
            </a>
            <button className="btn" type="button" onClick={loginGoogle}>
              Login with Google
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
