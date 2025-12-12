import { useForm } from "react-hook-form";
import api from "../api/axios";

export default function RequestReset() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (values) => {
    try {
      await api.post("/auth/request-reset", { email: values.email });
      alert("If your email exists, a reset link has been sent.");
    } catch (e) {
      alert(e.response?.data?.message || e.message);
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h2>Reset password</h2>
        <form onSubmit={handleSubmit(onSubmit)}>
          <label className="label">Email</label>
          <input
            className="input"
            type="email"
            {...register("email", { required: "Email is required" })}
          />
          {errors.email && <div className="error">{errors.email.message}</div>}

          <div className="actions" style={{ marginTop: 10 }}>
            <button className="btn primary" type="submit">
              Send reset link
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
