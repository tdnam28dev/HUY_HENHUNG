import React from 'react';
import { Link } from 'react-router-dom';

const TestApiHome = () => (
  <div style={{ padding: 32 }}>
    <h1>Trang test API</h1>
    <ul>
      <li><Link to="/test-api/login">Đăng nhập (Test Auth)</Link></li>
      <li><Link to="/test-api/users">Test User API</Link></li>
      <li><Link to="/test-api/departments">Test Department API</Link></li>
      <li><Link to="/test-api/devices">Test Device API</Link></li>
      <li><Link to="/test-api/access-logs">Test AccessLog API</Link></li>
      <li><Link to="/test-api/attendances">Test Attendance API</Link></li>
    </ul>
  </div>
);

export default TestApiHome;
