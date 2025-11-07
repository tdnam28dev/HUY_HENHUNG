import React, { useState } from 'react';
import { getAllDevices, getDeviceById, createDevice, updateDevice, deleteDevice } from '../api/deviceApi';

const DeviceTest = ({ token }) => {
  const [devices, setDevices] = useState([]);
  const [deviceId, setDeviceId] = useState('');
  const [device, setDevice] = useState(null);
  const [form, setForm] = useState({ name: '', location: '', deviceId: '', type: 'door', status: 'active' });
  const [message, setMessage] = useState('');

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <div style={{ padding: 32 }}>
      <h2>Test Device API</h2>
      {/* Đã bỏ input token, token lấy từ props */}
      <button onClick={async () => setDevices(await getAllDevices(token))}>Lấy tất cả thiết bị</button>
      <button onClick={async () => setDevice(await getDeviceById(deviceId, token))}>Lấy thiết bị theo ID</button>
      <input placeholder="Device ID" value={deviceId} onChange={e => setDeviceId(e.target.value)} />
      <button onClick={async () => setMessage(JSON.stringify(await createDevice(form, token)))}>Tạo thiết bị</button>
      <button onClick={async () => setMessage(JSON.stringify(await updateDevice(deviceId, form, token)))}>Cập nhật thiết bị</button>
      <button onClick={async () => setMessage(JSON.stringify(await deleteDevice(deviceId, token)))}>Xóa thiết bị</button>
      <div>
        <h4>Form thiết bị</h4>
        {Object.keys(form).map(key => (
          <input key={key} name={key} value={form[key]} onChange={handleChange} placeholder={key} />
        ))}
      </div>
      <div>
        <h4>Kết quả:</h4>
        {Array.isArray(devices) && devices.length > 0 ? (
          <table border="1" cellPadding={4} style={{marginBottom: 8}}>
            <thead>
              <tr>
                {Object.keys(devices[0]).map(key => <th key={key}>{key}</th>)}
              </tr>
            </thead>
            <tbody>
              {devices.map(d => (
                <tr key={d._id || d.deviceId}>
                  {Object.keys(devices[0]).map(key => <td key={key}>{String(d[key])}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
        {device && <pre>{JSON.stringify(device, null, 2)}</pre>}
        <pre>{message}</pre>
      </div>
    </div>
  );
};

export default DeviceTest;
