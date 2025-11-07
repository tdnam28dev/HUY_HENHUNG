import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./login.css";
import { login as loginApi } from "../../../api/auth";
import LogoTudo from '../../../components/Logo_td';
// import SloganType1 from '../../../components/SloganType1';
// import SloganType2 from '../../../components/SloganType2';

const Login = ({ setToken }) => {
  // State lưu thông tin đăng nhập
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(""); // Thông báo lỗi
  const [message, setMessage] = useState(""); // Thông báo thành công
  const [role, setRole] = useState("staff"); // Trạng thái checkbox admin
  const navigate = useNavigate(); // Dùng để chuyển trang


  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    if (!username || !password) {
      setError("Vui lòng nhập đầy đủ thông tin!");
      return;
    }
    const res = await loginApi(username, password, role);
    if (res.token) {
      setMessage("Đăng nhập thành công!");
      setToken(res.token);
      localStorage.setItem("accessToken", res.token);
      localStorage.setItem("userId", res.id);
      navigate("/admin-dashboard");
    } else {
      setError(res.error || "Đăng nhập thất bại");
    }
  };

  return (
    <div className="login-bg" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', position: 'relative' }}>
      <div className="login-container" style={{ zIndex: 2, position: 'relative' }}>
        <div className="td-logo-login">
          <LogoTudo width={350} height={70} />
        </div>
        <form className="login-form" onSubmit={handleLogin}>
          <h2 className="login-title">Đăng nhập hệ thống</h2>
          <div className="login-field">
            <label>Tên đăng nhập</label>
            <input
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="Nhập tên đăng nhập"
              autoFocus
            />
          </div>
          <div className="login-field">
            <label>Mật khẩu</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu"
            />
          </div>
          {error
            ? <div className="login-error">{error}</div>
            : (message && <div className="login-success">{message}</div>)}
          <button className="login-btn" type="submit">Đăng nhập</button>
        </form>
      </div>
    </div>
  );
};

export default Login;
