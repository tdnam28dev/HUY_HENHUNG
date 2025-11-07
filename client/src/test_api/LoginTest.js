import React, { useState } from 'react';
import { login } from '../api/authApi';

const LoginTest = ({ setToken }) => {
  const [form, setForm] = useState({ username: '', password: '' });
  const [message, setMessage] = useState('');

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleLogin = async () => {
    const res = await login(form);
    if (res.token) {
      setToken(res.token);
      localStorage.setItem('accessToken', res.token);
      setMessage('Đăng nhập thành công!');
    } else {
      setMessage(res.error || 'Đăng nhập thất bại!');
    }
  };

  return (
    <div style={{ padding: 32 }}>
      <h2>Đăng nhập để test API</h2>
      <input name="username" placeholder="Username" value={form.username} onChange={handleChange} />
      <input name="password" type="password" placeholder="Password" value={form.password} onChange={handleChange} />
      <button onClick={handleLogin}>Đăng nhập</button>
      <div>{message}</div>
    </div>
  );
};

export default LoginTest;
