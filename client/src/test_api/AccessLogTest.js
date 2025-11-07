import React, { useState } from 'react';
import { getAllAccessLogs, getAccessLogById, createAccessLog, updateAccessLog, deleteAccessLog } from '../api/accessLogApi';

const AccessLogTest = ({ token }) => {
  const [logs, setLogs] = useState([]);
  const [logId, setLogId] = useState('');
  const [log, setLog] = useState(null);
  const [form, setForm] = useState({ user: '', accessType: 'in', cardNumber: '' });
  const [message, setMessage] = useState('');

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <div style={{ padding: 32 }}>
      <h2>Test AccessLog API</h2>
      {/* Đã bỏ input token, token lấy từ props */}
      <button onClick={async () => setLogs(await getAllAccessLogs(token))}>Lấy tất cả access log</button>
      <button onClick={async () => setLog(await getAccessLogById(logId, token))}>Lấy access log theo ID</button>
      <input placeholder="AccessLog ID" value={logId} onChange={e => setLogId(e.target.value)} />
      <button onClick={async () => setMessage(JSON.stringify(await createAccessLog(form, token)))}>Tạo access log</button>
      <button onClick={async () => setMessage(JSON.stringify(await updateAccessLog(logId, form, token)))}>Cập nhật access log</button>
      <button onClick={async () => setMessage(JSON.stringify(await deleteAccessLog(logId, token)))}>Xóa access log</button>
      <div>
        <h4>Form access log</h4>
        {Object.keys(form).map(key => (
          <input key={key} name={key} value={form[key]} onChange={handleChange} placeholder={key} />
        ))}
      </div>
      <div>
        <h4>Kết quả:</h4>
        {Array.isArray(logs) && logs.length > 0 ? (
          <table border="1" cellPadding={4} style={{marginBottom: 8}}>
            <thead>
              <tr>
                {Object.keys(logs[0]).map(key => <th key={key}>{key}</th>)}
              </tr>
            </thead>
            <tbody>
                {logs.map(l => (
                  <tr key={l._id}>
                    {Object.keys(logs[0]).map(key => (
                      <td key={key}>
                        {key === 'timestamp' && l[key]
                          ? new Date(l[key]).toLocaleString('vi-VN')
                          : String(l[key])}
                      </td>
                    ))}
                  </tr>
                ))}
            </tbody>
          </table>
        ) : null}
        {log && <pre>{JSON.stringify(log, null, 2)}</pre>}
        <pre>{message}</pre>
      </div>
    </div>
  );
};

export default AccessLogTest;
