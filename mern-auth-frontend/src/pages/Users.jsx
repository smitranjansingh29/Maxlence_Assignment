import { useEffect, useMemo, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Users() {
  const { user } = useAuth();
  const [list, setList] = useState([]);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const limit = 8;

  // Fetch users (memoized to avoid recreation)
  const fetchUsers = async (signal) => {
    try {
      const { data } = await api.get("/users", {
        params: { page, limit, q },
        signal,
      });
      setList(data.items || []);
      setTotal(data.total || 0);
    } catch (e) {
      if (e.name !== "CanceledError") {
        console.error(e);
        alert(e.response?.data?.message || e.message);
      }
    }
  };

  // ✅ Correct, ESLint-compliant effect
  useEffect(() => {
    const controller = new AbortController();

    const loadUsers = async () => {
      try {
        const { data } = await api.get("/users", {
          params: { page, limit, q },
          signal: controller.signal,
        });
        setList(data.items || []);
        setTotal(data.total || 0);
      } catch (e) {
        if (e.name !== "CanceledError") {
          console.error(e);
          alert(e.response?.data?.message || e.message);
        }
      }
    };

    loadUsers();
    return () => controller.abort();
  }, [page, q]);

  const pages = useMemo(() => Math.max(1, Math.ceil(total / limit)), [total]);

  const resetSearch = () => {
    setQ("");
    setPage(1);
  };

  const deleteUser = async (id) => {
    if (!confirm("Delete this user?")) return;
    try {
      await api.delete(`/users/${id}`);
      // refetch after delete
      const controller = new AbortController();
      fetchUsers(controller.signal);
    } catch (e) {
      alert(e.response?.data?.message || e.message);
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h2>Users</h2>

        <div className="searchbar">
          <input
            className="input"
            placeholder="Search name or email..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <button className="btn" onClick={resetSearch}>
            Reset
          </button>
        </div>

        <table className="table">
          <thead>
            <tr>
              <th>Avatar</th>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {list.map((u) => (
              <tr key={u.id}>
                <td>
                  {u.avatarUrl ? (
                    <img
                      src={u.avatarUrl}
                      alt=""
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 8,
                        objectFit: "cover",
                      }}
                    />
                  ) : (
                    "-"
                  )}
                </td>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>
                  <span className="badge">{u.role}</span>
                </td>
                <td className="actions">
                  <a className="btn" href={`/profile?userId=${u.id}`}>
                    View
                  </a>
                  {user?.role === "admin" && (
                    <button
                      className="btn danger"
                      onClick={() => deleteUser(u.id)}
                    >
                      Delete
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {list.length === 0 && (
              <tr>
                <td colSpan={5} style={{ opacity: 0.7 }}>
                  No users found.
                </td>
              </tr>
            )}
          </tbody>
        </table>

        <div className="pagination">
          <button
            className="btn"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Prev
          </button>
          <span style={{ padding: "10px 6px" }}>
            Page {page} / {pages}
          </span>
          <button
            className="btn"
            disabled={page >= pages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
