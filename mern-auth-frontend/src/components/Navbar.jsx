import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  return (
    <div className="nav">
      <Link className="brand" to="/">
        MERN Auth
      </Link>
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <NavLink to="/users">Users</NavLink>
        {user ? (
          <>
            <NavLink to="/profile">My Profile</NavLink>
            <span className="badge">{user.role || "user"}</span>
            <button className="btn" onClick={logout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login">Login</NavLink>
            <NavLink to="/register">Register</NavLink>
          </>
        )}
      </div>
    </div>
  );
}
