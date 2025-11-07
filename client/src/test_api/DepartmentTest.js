import React, { useState } from 'react';
import { getAllDepartments, getDepartmentById, createDepartment, updateDepartment, deleteDepartment } from '../api/departmentApi';

const DepartmentTest = ({ token }) => {
  const [departments, setDepartments] = useState([]);
  const [departmentId, setDepartmentId] = useState('');
  const [department, setDepartment] = useState(null);
  const [form, setForm] = useState({ name: '', description: '' });
  const [message, setMessage] = useState('');

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <div style={{ padding: 32 }}>
      <h2>Test Department API</h2>
      {/* Đã bỏ input token, token lấy từ props */}
      <button onClick={async () => setDepartments(await getAllDepartments(token))}>Lấy tất cả phòng ban</button>
      <button onClick={async () => setDepartment(await getDepartmentById(departmentId, token))}>Lấy phòng ban theo ID</button>
      <input placeholder="Department ID" value={departmentId} onChange={e => setDepartmentId(e.target.value)} />
      <button onClick={async () => setMessage(JSON.stringify(await createDepartment(form, token)))}>Tạo phòng ban</button>
      <button onClick={async () => setMessage(JSON.stringify(await updateDepartment(departmentId, form, token)))}>Cập nhật phòng ban</button>
      <button onClick={async () => setMessage(JSON.stringify(await deleteDepartment(departmentId, token)))}>Xóa phòng ban</button>
      <div>
        <h4>Form phòng ban</h4>
        {Object.keys(form).map(key => (
          <input key={key} name={key} value={form[key]} onChange={handleChange} placeholder={key} />
        ))}
      </div>
      <div>
        <h4>Kết quả:</h4>
        {Array.isArray(departments) && departments.length > 0 ? (
          <table border="1" cellPadding={4} style={{marginBottom: 8}}>
            <thead>
              <tr>
                {Object.keys(departments[0]).map(key => <th key={key}>{key}</th>)}
              </tr>
            </thead>
            <tbody>
              {departments.map(dep => (
                <tr key={dep._id}>
                  {Object.keys(departments[0]).map(key => <td key={key}>{String(dep[key])}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
        {department && <pre>{JSON.stringify(department, null, 2)}</pre>}
        <pre>{message}</pre>
      </div>
    </div>
  );
};

export default DepartmentTest;
