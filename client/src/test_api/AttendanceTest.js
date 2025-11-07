import React, { useState } from 'react';
import { getAllAttendances, getAttendanceById, createAttendance, updateAttendance, deleteAttendance } from '../api/attendanceApi';

const AttendanceTest = ({ token }) => {
  const [attendances, setAttendances] = useState([]);
  const [attendanceId, setAttendanceId] = useState('');
  const [attendance, setAttendance] = useState(null);
  const [form, setForm] = useState({ user: '', checkIn: '', checkOut: '', device: '', date: '', status: 'present' });
  const [message, setMessage] = useState('');

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <div style={{ padding: 32 }}>
      <h2>Test Attendance API</h2>
      {/* Đã bỏ input token, token lấy từ props */}
      <button onClick={async () => setAttendances(await getAllAttendances(token))}>Lấy tất cả attendance</button>
      <button onClick={async () => setAttendance(await getAttendanceById(attendanceId, token))}>Lấy attendance theo ID</button>
      <input placeholder="Attendance ID" value={attendanceId} onChange={e => setAttendanceId(e.target.value)} />
      <button onClick={async () => setMessage(JSON.stringify(await createAttendance(form, token)))}>Tạo attendance</button>
      <button onClick={async () => setMessage(JSON.stringify(await updateAttendance(attendanceId, form, token)))}>Cập nhật attendance</button>
      <button onClick={async () => setMessage(JSON.stringify(await deleteAttendance(attendanceId, token)))}>Xóa attendance</button>
      <div>
        <h4>Form attendance</h4>
        {Object.keys(form).map(key => (
          <input key={key} name={key} value={form[key]} onChange={handleChange} placeholder={key} />
        ))}
      </div>
      <div>
        <h4>Kết quả:</h4>
        {Array.isArray(attendances) && attendances.length > 0 ? (
          <table border="1" cellPadding={4} style={{marginBottom: 8}}>
            <thead>
              <tr>
                {Object.keys(attendances[0]).map(key => <th key={key}>{key}</th>)}
              </tr>
            </thead>
            <tbody>
              {attendances.map(a => (
                <tr key={a._id}>
                  {Object.keys(attendances[0]).map(key => <td key={key}>{String(a[key])}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
        {attendance && <pre>{JSON.stringify(attendance, null, 2)}</pre>}
        <pre>{message}</pre>
      </div>
    </div>
  );
};

export default AttendanceTest;
