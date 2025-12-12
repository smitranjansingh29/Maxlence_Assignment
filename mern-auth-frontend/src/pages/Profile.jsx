import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user, setUser } = useAuth();
  const [params] = useSearchParams();
  const viewUserId = params.get("userId");
  const selfView = !viewUserId || String(user?.id) === String(viewUserId);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm();
  const [preview, setPreview] = useState(null);

  // ✅ Use effect with inline async function (React 19–friendly)
  useEffect(() => {
    const controller = new AbortController();

    const loadProfile = async () => {
      try {
        const id = viewUserId || user?.id;
        const { data } = await api.get(`/users/${id}`, {
          signal: controller.signal,
        });
        setValue("name", data.name);
        setValue("email", data.email);
        setPreview(data.avatarUrl || null);
      } catch (e) {
        if (e.name !== "CanceledError") {
          alert(e.response?.data?.message || e.message);
        }
      }
    };

    loadProfile();

    // Cleanup to avoid memory leaks
    return () => controller.abort();
  }, [viewUserId, user?.id, setValue]);

  const onImage = (e) => {
    const file = e.target.files?.[0];
    if (file) setPreview(URL.createObjectURL(file));
  };

  const onSubmit = async (values) => {
    if (!selfView) return;
    try {
      const fd = new FormData();
      fd.append("name", values.name);
      if (values.avatar?.[0]) fd.append("avatar", values.avatar[0]);

      const { data } = await api.put("/me", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      // update local storage + context
      const current = JSON.parse(localStorage.getItem("user") || "{}");
      const next = { ...current, name: data.name, avatarUrl: data.avatarUrl };
      localStorage.setItem("user", JSON.stringify(next));
      setUser(next);

      alert("Profile updated");
    } catch (e) {
      alert(e.response?.data?.message || e.message);
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h2>{selfView ? "My Profile" : "User Profile"}</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="row row-2">
          <div>
            <label className="label">Name</label>
            <input
              className="input"
              disabled={!selfView}
              {...register("name", { required: "Name is required" })}
            />
            {errors.name && <div className="error">{errors.name.message}</div>}

            <label className="label" style={{ marginTop: 10 }}>
              Email
            </label>
            <input className="input" disabled {...register("email")} />
          </div>

          <div>
            <label className="label">Avatar</label>
            <input
              className="input"
              type="file"
              disabled={!selfView}
              accept="image/*"
              {...register("avatar")}
              onChange={onImage}
            />
            {preview && <img className="preview" src={preview} alt="avatar" />}
          </div>

          {selfView && (
            <div className="actions" style={{ gridColumn: "1 / -1" }}>
              <button className="btn primary" type="submit">
                Save
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
