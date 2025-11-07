import React, { useState, useEffect } from 'react';
import { getUsers } from '../../../../api/user';
import { getAllAccessLogs } from '../../../../api/accesslog';
import dayjs from 'dayjs';
import './Overview.css';

// Component tổng quan kinh doanh cho admin
function Overview({ token }) {
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [accessLogs, setAccessLogs] = useState([]);
  const [serverStatus, setServerStatus] = useState('Hoạt động');
  const [showLogDetail, setShowLogDetail] = useState(false);
  const [logDetail, setLogDetail] = useState(null);
  // Filter state
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterTime, setFilterTime] = useState('day');
  const [filterDate, setFilterDate] = useState(dayjs());

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      const userData = await getUsers(token);
      const logs = await getAllAccessLogs(token);
      // Đảm bảo users luôn là mảng
      if (Array.isArray(userData)) {
        setUsers(userData);
      } else if (userData && Array.isArray(userData.users)) {
        setUsers(userData.users);
      } else {
        setUsers([]);
      }
      setAccessLogs(Array.isArray(logs) ? logs : []);
      setLoading(false);
    }
    fetchData();
  }, [token]);

  // Filter logs theo thời gian
  let filteredLogs = accessLogs;
  if (filterTime === 'day') {
    const dayStr = filterDate.format('YYYY-MM-DD');
    filteredLogs = filteredLogs.filter(l => dayjs(l.timestamp).format('YYYY-MM-DD') === dayStr);
  } else if (filterTime === 'week') {
    const startOfWeek = filterDate.startOf('week');
    const endOfWeek = filterDate.endOf('week');
    filteredLogs = filteredLogs.filter(l => dayjs(l.timestamp).isAfter(startOfWeek) && dayjs(l.timestamp).isBefore(endOfWeek));
  } else if (filterTime === 'month') {
    const monthStr = filterDate.format('YYYY-MM');
    filteredLogs = filteredLogs.filter(l => dayjs(l.timestamp).format('YYYY-MM') === monthStr);
  } else if (filterTime === 'year') {
    const yearStr = filterDate.format('YYYY');
    filteredLogs = filteredLogs.filter(l => dayjs(l.timestamp).format('YYYY') === yearStr);
  }
  // Filter theo loại
  if (filterType !== 'all') {
    filteredLogs = filteredLogs.filter(l => l.accessType === filterType);
  }
  // Filter theo trạng thái
  if (filterStatus !== 'all') {
    filteredLogs = filteredLogs.filter(l => l.status === filterStatus);
  }
  // Thống kê số lần vào/ra
  const inCount = filteredLogs.filter(l => l.accessType === 'in').length;
  const outCount = filteredLogs.filter(l => l.accessType === 'out').length;

  // Tạo tiêu đề động cho card và bảng log
  const getTimeTitle = () => {
    if (filterTime === 'day') {
      const todayStr = dayjs().format('YYYY-MM-DD');
      if (filterDate.format('YYYY-MM-DD') === todayStr) return 'hôm nay';
      return `ngày ${filterDate.format('DD/MM/YYYY')}`;
    }
    if (filterTime === 'week') return `tuần ${filterDate.format('WW/YYYY')}`;
    if (filterTime === 'month') return `tháng ${filterDate.format('MM/YYYY')}`;
    if (filterTime === 'year') return `năm ${filterDate.format('YYYY')}`;
    return '';
  };
  return (
    <div className="overview">
      <div className="overview__header">
        <h2 className="overview__title">Tổng quan hệ thống</h2>
      </div>
      {loading ? (
        <div className="overview__loading">Đang tải dữ liệu...</div>
      ) : (
        <div className="overview__cards">
          <div className="overview__card overview__card--user">
            <div className="overview__card-title">Nhân viên</div>
            <div className="overview__card-value">{users.length}</div>
          </div>
          <div className="overview__card overview__card--in">
            <div className="overview__card-title">Lượt vào {getTimeTitle()}</div>
            <div className="overview__card-value">{inCount}</div>
          </div>
          <div className="overview__card overview__card--out">
            <div className="overview__card-title">Lượt ra {getTimeTitle()}</div>
            <div className="overview__card-value">{outCount}</div>
          </div>
          <div className="overview__card overview__card--server">
            <div className="overview__card-title">Server</div>
            <div className="overview__card-status">{serverStatus}</div>
          </div>
        </div>
      )}
      {/* Bộ lọc log */}
      {!loading && (
        <div className="overview__log-detail">
          <h3 className="overview__log-title">Bảng chi tiết log {getTimeTitle()}</h3>
          <div style={{ display: 'flex', gap: 16, marginBottom: 16, flexWrap: 'wrap' }}>
            <select value={filterTime} onChange={e => setFilterTime(e.target.value)}>
              <option value="day">Ngày</option>
              <option value="week">Tuần</option>
              <option value="month">Tháng</option>
              <option value="year">Năm</option>
            </select>
            <input
              type={filterTime === 'year' ? 'number' : 'date'}
              value={filterTime === 'year' ? filterDate.format('YYYY') : filterDate.format('YYYY-MM-DD')}
              onChange={e => {
                if (filterTime === 'year') setFilterDate(dayjs(e.target.value + '-01-01'));
                else setFilterDate(dayjs(e.target.value));
              }}
              min={filterTime === 'year' ? '2000' : undefined}
              max={filterTime === 'year' ? '2100' : undefined}
              style={{ minWidth: 120 }}
            />
            <select value={filterType} onChange={e => setFilterType(e.target.value)}>
              <option value="all">Tất cả loại</option>
              <option value="in">Vào</option>
              <option value="out">Ra</option>
            </select>
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
              <option value="all">Tất cả trạng thái</option>
              <option value="accepted">Chấp nhận</option>
              <option value="rejected">Từ chối</option>
            </select>
          </div>
          <table className="overview__log-table">
            <thead>
              <tr>
                <th>Nhân viên</th>
                <th>Thời gian</th>
                <th>Loại</th>
                <th>Trạng thái</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map(log => {
                const user = users.find(u => u._id === (log.user?._id || log.user));
                return (
                  <tr key={log._id}>
                    <td>{user ? user.name : 'Không xác định'}</td>
                    <td>{dayjs(log.timestamp).format('DD/MM/YYYY HH:mm')}</td>
                    <td>{log.accessType === 'in' ? 'Vào' : 'Ra'}</td>
                    <td>{log.status === 'accepted' ? 'Chấp nhận' : 'Từ chối'}</td>
                    <td>
                      <button className="overview__log-btn" onClick={() => { setLogDetail(log); setShowLogDetail(true); }}>Chi tiết</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {/* Popup chi tiết log */}
          {showLogDetail && logDetail && (
            <div className="overview__popup-bg">
              <div className="overview__popup">
                <h3 className="overview__popup-title">Chi tiết log truy cập</h3>
                <div className="overview__popup-row"><b>Nhân viên:</b> {users.find(u => u._id === (logDetail.user?._id || logDetail.user))?.name || 'Không xác định'}</div>
                <div className="overview__popup-row"><b>Thời gian:</b> {dayjs(logDetail.timestamp).format('DD/MM/YYYY HH:mm:ss')}</div>
                <div className="overview__popup-row"><b>Loại:</b> {logDetail.accessType === 'in' ? 'Vào' : 'Ra'}</div>
                <div className="overview__popup-row"><b>Trạng thái:</b> {logDetail.status === 'accepted' ? 'Chấp nhận' : 'Từ chối'}</div>
                <div className="overview__popup-row"><b>Thẻ khách:</b> {logDetail.isGuest ? 'Khách' : 'Nhân viên'}</div>
                <div className="overview__popup-row"><b>Mã thẻ:</b> {logDetail.cardNumber}</div>
                <div className="overview__popup-actions">
                  <button className="overview__popup-btn" onClick={() => setShowLogDetail(false)}>Đóng</button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Overview;