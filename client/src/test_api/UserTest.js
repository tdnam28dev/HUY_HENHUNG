import React, { useState, useEffect } from 'react';
import { getAllUsers, getUserById, createUser, updateUser, deleteUser } from '../api/userApi';
import { getAllDepartments } from '../api/departmentApi';

const UserTest = ({ token }) => {

  const [users, setUsers] = useState([]);
  const [userId, setUserId] = useState('');
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({
    username: '', password: '', name: '', employeeId: '', department: '', position: '', cardNumber: '', role: 'employee'
  });
  const [departments, setDepartments] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    (async () => {
      const res = await getAllDepartments(token);
      setDepartments(Array.isArray(res) ? res : []);
    })();
  }, [token]);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <div style={{ padding: 32 }}>
      <h2>Test User API</h2>
      {/* Đã bỏ input token, token lấy từ props */}
      <button onClick={async () => setUsers(await getAllUsers(token))}>Lấy tất cả user</button>
      <button onClick={async () => setUser(await getUserById(userId, token))}>Lấy user theo ID</button>
      <input placeholder="User ID" value={userId} onChange={e => setUserId(e.target.value)} />
      <button onClick={async () => setMessage(JSON.stringify(await createUser(form, token)))}>Tạo user</button>
      <button onClick={async () => setMessage(JSON.stringify(await updateUser(userId, form, token)))}>Cập nhật user</button>
      <button onClick={async () => setMessage(JSON.stringify(await deleteUser(userId, token)))}>Xóa user</button>
      <div>
        <h4>Form user</h4>
        {Object.keys(form).map(key => {
          if (key === 'department') {
            return (
              <select key={key} name={key} value={form[key]} onChange={handleChange}>
                <option value="">--Chọn phòng ban--</option>
                {departments.map(dep => (
                  <option key={dep._id} value={dep._id}>{dep.name}</option>
                ))}
              </select>
            );
          }
          if (key === 'role') {
            return (
              <select key={key} name={key} value={form[key]} onChange={handleChange}>
                <option value="employee">employee</option>
                <option value="admin">admin</option>
              </select>
            );
          }
          return <input key={key} name={key} value={form[key]} onChange={handleChange} placeholder={key} />;
        })}
      </div>
      <div>
        <h4>Kết quả:</h4>
        {Array.isArray(users) && users.length > 0 ? (
          <table border="1" cellPadding={4} style={{marginBottom: 8}}>
            <thead>
              <tr>
                {Object.keys(users[0]).map(key => <th key={key}>{key}</th>)}
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id || u.employeeId}>
                  {Object.keys(users[0]).map(key => <td key={key}>{String(u[key])}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
        {user && <pre>{JSON.stringify(user, null, 2)}</pre>}
        <pre>{message}</pre>
      </div>
    </div>
  );
};

export default UserTest;
