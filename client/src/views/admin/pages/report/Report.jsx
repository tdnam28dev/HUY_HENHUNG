

import React, { useEffect, useState } from 'react';
import './Report.css';
import { getAllAttendances } from '../../../../api/attendance';
import { getUsers } from '../../../../api/user';

function formatDateInput(date) {
  // Trả về yyyy-MM-dd cho input type date
  const d = new Date(date);
  return d.toISOString().slice(0, 10);
}


function Report({ token }) {
  const [attendances, setAttendances] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('day');
  // Luôn lấy ngày hiện tại theo timezone trình duyệt khi render
  const getToday = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 10);
  };
  const [filterDate, setFilterDate] = useState(getToday());
  const [showDetail, setShowDetail] = useState(false);
  const [detailData, setDetailData] = useState(null);
  const [detailUser, setDetailUser] = useState(null);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      const usersData = await getUsers(token);
      setUsers(usersData);
      const attendanceData = await getAllAttendances(token);
      setAttendances(attendanceData);
      setLoading(false);
    }
    fetchData();
  }, [token]);


  // Đảm bảo attendances luôn là mảng
  const attendancesArray = Array.isArray(attendances) ? attendances : [];

  // Bộ lọc theo ngày/tháng
  let filteredAttendances = [];
  let monthAttendances = [];
  if (filterType === 'day') {
    filteredAttendances = attendancesArray.filter(att => {
      if (!att.date) return false;
      const attDate = new Date(att.date);
      const filter = new Date(filterDate);
      return attDate.getFullYear() === filter.getFullYear() &&
        attDate.getMonth() === filter.getMonth() &&
        attDate.getDate() === filter.getDate();
    });
  } else if (filterType === 'month') {
    monthAttendances = attendancesArray.filter(att => {
      if (!att.date) return false;
      const attDate = new Date(att.date);
      const filter = new Date(filterDate + '-01');
      return attDate.getFullYear() === filter.getFullYear() &&
        attDate.getMonth() === filter.getMonth();
    });
  }

  // Số nhân viên đi làm trong ngày (chỉ đếm trạng thái khác absent)
  const workingUsersCount = filterType === 'day'
    ? filteredAttendances.filter(att => att.status !== 'absent').length
    : 0;
  // Số nhân viên đi làm muộn trong ngày
  const lateUsersCount = filterType === 'day'
    ? filteredAttendances.filter(att => att.status === 'late').length
    : 0;

  // Tổng hợp bảng nhân viên tháng
  let monthUserRows = [];
  if (filterType === 'month') {
    monthUserRows = users.map(user => {
      // Lấy các attendance của user trong tháng
      const userAtts = monthAttendances.filter(att => (att.user?._id || att.user) === user._id);
      const daysWorked = userAtts.length;
      const daysLate = userAtts.filter(att => att.status === 'late').length;
      return {
        user,
        daysWorked,
        daysLate,
        attendances: userAtts
      };
    });
  }

  // Popup chi tiết từng nhân viên tháng đó
  const renderMonthUserDetail = () => {
    if (!detailUser) return null;
    return (
      <div className="report__popup-bg">
        <div className="report__popup">
          <h3 className="report__popup-title">Chi tiết chấm công tháng {filterDate.split('-').reverse().join('/')}</h3>
          <div className="report__popup-row"><b>Nhân viên:</b> {detailUser.user.name}</div>
          <table className="report__popup-checkin-table">
            <thead>
              <tr>
                <th>Ngày</th>
                <th>Check in</th>
                <th>Check out</th>
                <th>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {detailUser.attendances.map(att => (
                <tr key={att._id}>
                  <td>{att.date ? new Date(att.date).toLocaleDateString() : '-'}</td>
                  <td>{att.checkIns[0] ? new Date(att.checkIns[0]).toLocaleString() : '-'}</td>
                  <td>{att.checkInLast ? new Date(att.checkInLast).toLocaleString() : '-'}</td>
                  <td>{att.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="report__popup-actions">
            <button className="report__popup-btn" onClick={() => setShowDetail(false)}>Đóng</button>
          </div>
        </div>
      </div>
    );
  };


  return (
    <div className="report">
      <div className="report__header">
        <h2 className="report__title">Báo cáo chấm công</h2>
      </div>
      <div style={{ display: 'flex', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
        <select value={filterType} onChange={e => setFilterType(e.target.value)}>
          <option value="day">Ngày</option>
          <option value="month">Tháng</option>
        </select>
        {filterType === 'day' ? (
          <input
            type="date"
            value={filterDate}
            onChange={e => setFilterDate(e.target.value)}
            style={{ padding: '4px 10px', borderRadius: 6, border: '1px solid #ccc', minWidth: 120 }}
            max={getToday()}
          />
        ) : (
          <input
            type="month"
            value={filterDate}
            onChange={e => setFilterDate(e.target.value)}
            style={{ padding: '4px 10px', borderRadius: 6, border: '1px solid #ccc', minWidth: 120 }}
            max={getToday().slice(0, 7)}
          />
        )}
      </div>
      {loading ? (
        <div className="report__loading">Đang tải dữ liệu...</div>
      ) : filterType === 'month' ? (
        <div className="report__log-detail">
          <h3 className="report__log-title">Bảng chấm công tháng {filterDate.split('-').reverse().join('/')}</h3>
          <table className="report__log-table">
            <thead>
              <tr>
                <th>Nhân viên</th>
                <th>Số ngày đi làm</th>
                <th>Số ngày đi muộn</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {monthUserRows.map(row => (
                <tr key={row.user._id}>
                  <td>{row.user.name}</td>
                  <td>{row.daysWorked}</td>
                  <td>{row.daysLate}</td>
                  <td>
                    <button className="report__log-btn" onClick={() => { setDetailUser(row); setShowDetail(true); }}>Chi tiết</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {showDetail && detailUser && renderMonthUserDetail()}
        </div>
      ) : (
        <div className="report__cards">
          <div className="report__card report__card--user">
            <div className="report__card-title">Nhân viên đi làm {filterDate === getToday() ? 'hôm nay' : `ngày ${filterDate.split('-').reverse().join('/')}`}</div>
            <div className="report__card-value">{workingUsersCount}</div>
          </div>
          <div className="report__card report__card--in">
            <div className="report__card-title">Nhân viên đi làm muộn</div>
            <div className="report__card-value">{lateUsersCount}</div>
          </div>
        </div>
      )}
      {/* Bảng chi tiết chấm công theo ngày */}
      {!loading && filterType === 'day' && (
        <div className="report__log-detail">
          <h3 className="report__log-title">Bảng chi tiết chấm công</h3>
          <table className="report__log-table">
            <thead>
              <tr>
                <th>Nhân viên</th>
                <th>Check in</th>
                <th>Check out</th>
                <th>Trạng thái</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {filteredAttendances.map(att => {
                const user = users.find(u => u._id === (att.user?._id || att.user));
                return (
                  <tr key={att._id}>
                    <td>{user ? user.name : 'Không xác định'}</td>
                    <td>{att.checkIns[0] ? new Date(att.checkIns[0]).toLocaleString() : '-'}</td>
                    <td>{att.checkInLast ? new Date(att.checkInLast).toLocaleString() : '-'}</td>
                    <td>{att.status ? att.status : '-'}</td>
                    <td>
                      <button className="report__log-btn" onClick={() => { setDetailData(att); setShowDetail(true); }}>Chi tiết</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {/* Popup chi tiết */}
          {showDetail && detailData && (
            <div className="report__popup-bg">
              <div className="report__popup">
                <h3 className="report__popup-title">Chi tiết chấm công</h3>
                <div className="report__popup-row"><b>Nhân viên:</b> {users.find(u => u._id === (detailData.user?._id || detailData.user))?.name || 'Không xác định'}</div>
                <div className="report__popup-row"><b>Ngày:</b> {detailData.date ? new Date(detailData.date).toLocaleDateString() : '-'}</div>
                <div className="report__popup-row"><b>Lượt vào:</b> {detailData.checkIns?.length || 0}</div>
                <div className="report__popup-row"><b>Check in đầu tiên:</b> {detailData.checkIns[0] ? new Date(detailData.checkIns[0]).toLocaleString() : '-'}</div>
                <div className="report__popup-row"><b>Check in cuối cùng:</b> {detailData.checkInLast ? new Date(detailData.checkInLast).toLocaleString() : '-'}</div>
                <div className="report__popup-row"><b>Trạng thái:</b> {detailData.status}</div>
                <div className="report__popup-row"><b>Danh sách các lần checkin:</b></div>
                <table className="report__popup-checkin-table">
                  <thead>
                    <tr>
                      <th>STT</th>
                      <th>Thời gian</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(detailData.checkIns || []).map((ci, idx) => (
                      <tr key={idx}>
                        <td>{idx + 1}</td>
                        <td>{ci ? new Date(ci).toLocaleString() : '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="report__popup-actions">
                  <button className="report__popup-btn" onClick={() => setShowDetail(false)}>Đóng</button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Report;
