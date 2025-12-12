import { useForm } from "react-hook-form";
import { useSearchParams } from "react-router-dom";
import api from "../api/axios";

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get("token");
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm();

  const onSubmit = async (values) => {
    try {
      await api.post("/auth/reset-password", {
        token,
        password: values.password,
      });
      alert("Password updated! Please login.");
      window.location.href = "/login";
    } catch (e) {
      alert(e.response?.data?.message || e.message);
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h2>Choose a new password</h2>
        <form onSubmit={handleSubmit(onSubmit)}>
          <label className="label">New password</label>
          <input
            className="input"
            type="password"
            {...register("password", {
              required: true,
              minLength: { value: 6, message: "Min 6 chars" },
            })}
          />
          {errors.password && (
            <div className="error">{errors.password.message || "Required"}</div>
          )}

          <label className="label" style={{ marginTop: 10 }}>
            Confirm password
          </label>
          <input
            className="input"
            type="password"
            {...register("confirm", {
              validate: (v) =>
                v === watch("password") || "Passwords do not match",
            })}
          />
          {errors.confirm && (
            <div className="error">{errors.confirm.message}</div>
          )}

          <div className="actions" style={{ marginTop: 10 }}>
            <button className="btn primary" type="submit">
              Update
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
