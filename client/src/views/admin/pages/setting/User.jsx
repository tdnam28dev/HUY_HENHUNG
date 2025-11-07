
import React, { useEffect, useState } from 'react';
import { getUsers, createUser, updateUser, deleteUser, restoreUser } from '../../../../api/user';
import './css/User.css';

function User({ token }) {
    // State danh sách người dùng
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    // State popup
    const [showUserDetail, setShowUserDetail] = useState(false);
    const [userDetail, setUserDetail] = useState(null);
    const [showAddUser, setShowAddUser] = useState(false);
    const [isEditUser, setIsEditUser] = useState(false);
    const [editUserDetail, setEditUserDetail] = useState(null);
    // Bộ lọc
    const [filterRole, setFilterRole] = useState('');
    const [filterEmployeeId, setFilterEmployeeId] = useState('');
    const [filterDepartment, setFilterDepartment] = useState('');
    const [filterCardNumber, setFilterCardNumber] = useState('');
    const [filterActive, setFilterActive] = useState('');

    // Lấy danh sách người dùng
    useEffect(() => {
        setLoading(true);
        getUsers(token).then(data => {
            // Đảm bảo users luôn là mảng
            if (Array.isArray(data)) {
                setUsers(data);
            } else if (data && Array.isArray(data.users)) {
                setUsers(data.users);
            } else {
                setUsers([]);
            }
            setLoading(false);
        });
    }, [token]);

    // Lọc user
    const filteredUsers = users.filter(u => {
        let matchRole = !filterRole || (u.role || '').toLowerCase() === filterRole.toLowerCase();
        let matchEmp = !filterEmployeeId || (u.employeeId || '').toLowerCase().includes(filterEmployeeId.toLowerCase());
        let matchDept = !filterDepartment || (u.department?.name || u.department || '').toLowerCase().includes(filterDepartment.toLowerCase());
        let matchCard = !filterCardNumber || (u.cardNumber || '').toLowerCase().includes(filterCardNumber.toLowerCase());
        let matchActive = !filterActive || (filterActive === 'active' ? u.isActive : !u.isActive);
        return matchRole && matchEmp && matchDept && matchCard && matchActive;
    });

    // Thêm user
    const [form, setForm] = useState({
        username: '',
        password: '',
        name: '',
        employeeId: '',
        role: '',
        isActive: true
    });
    const [err, setErr] = useState({});

    const handleChange = (field, value) => {
        setForm(f => ({ ...f, [field]: value }));
        setErr(e => ({ ...e, [field]: false }));
    };

    const handleCheckRole = (role) => {
        setForm(f => ({ ...f, role }));
        setErr(e => ({ ...e, role: false }));
    };

    const handleSubmitAddUser = async () => {
        let hasErr = false;
        let newErr = {};
        if (!form.username) { newErr.username = true; hasErr = true; }
        if (!form.password) { newErr.password = true; hasErr = true; }
        if (!form.name) { newErr.name = true; hasErr = true; }
        if (!form.role) { newErr.role = true; hasErr = true; }
        setErr(newErr);
        if (hasErr) return;
        setLoading(true);
        // Chỉ gửi đúng trường model
        const submitUser = {
            username: form.username,
            password: form.password,
            name: form.name,
            employeeId: form.employeeId,
            role: form.role,
            isActive: form.isActive
        };
        Object.keys(submitUser).forEach(key => {
            if (submitUser[key] === '' || submitUser[key] === null || submitUser[key] === undefined) {
                delete submitUser[key];
            }
        });
        const res = await createUser(submitUser, token);
        setLoading(false);
        if (res && res._id) {
            // reload
            getUsers(token).then(data => setUsers(data));
            alert('Đã thêm người dùng!');
            setShowAddUser(false);
            setForm({ username: '', password: '', name: '', employeeId: '', role: '', isActive: true });
            setErr({});
        } else {
            alert(res && res.error ? res.error : 'Lỗi khi thêm người dùng!');
        }
    };

    // Sửa user
    const handleUpdateUser = async () => {
        if (!editUserDetail) return;
        if (!editUserDetail.name || !editUserDetail.role) {
            alert('Vui lòng nhập đầy đủ thông tin!');
            return;
        }
        setLoading(true);
        const updateData = {
            name: editUserDetail.name,
            employeeId: editUserDetail.employeeId,
            role: editUserDetail.role,
            isActive: editUserDetail.isActive
        };
        Object.keys(updateData).forEach(key => {
            if (updateData[key] === '' || updateData[key] === null || updateData[key] === undefined) {
                delete updateData[key];
            }
        });
        const res = await updateUser(editUserDetail._id, updateData, token);
        setLoading(false);
        if (res && res._id) {
            setIsEditUser(false);
            setEditUserDetail(null);
            setShowUserDetail(false);
            getUsers(token).then(data => setUsers(data));
            alert('Đã lưu người dùng!');
        } else {
            alert(res && res.error ? res.error : 'Lỗi khi cập nhật!');
        }
    };

    // Đóng tài khoản
    const handleDeleteUser = async (userId) => {
        setLoading(true);
        const res = await deleteUser(userId, token);
        setLoading(false);
        if ((res && res.message && res.message.includes('đóng')) || (res && res.user && res.user.isActive === false)) {
            setShowUserDetail(false);
            getUsers(token).then(data => setUsers(data));
            alert('Đã đóng tài khoản!');
        } else {
            alert(res && res.error ? res.error : 'Lỗi khi đóng tài khoản!');
        }
    };

    // Mở tài khoản
    const handleRestoreUser = async (userId) => {
        setLoading(true);
        const res = await restoreUser(userId, token);
        setLoading(false);
        if ((res && res.message && res.message.includes('khôi phục')) || (res && res.user && res.user.isActive === true)) {
            setShowUserDetail(false);
            getUsers(token).then(data => setUsers(data));
            alert('Đã khôi phục tài khoản!');
        } else {
            alert(res && res.error ? res.error : 'Lỗi khi khôi phục tài khoản!');
        }
    };

    return (
        <div className="user-setting">
            {loading && <div className="user-setting__loading">Đang tải dữ liệu...</div>}
            <div className="user-setting__header">
                <div className="user-setting__add-btn">
                    <button className="user-setting__button" onClick={() => setShowAddUser(true)}>Thêm người dùng</button>
                </div>
                <div className="user-setting__filters" style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                    <select className="user-setting__filter user-setting__filter--role" value={filterRole} onChange={e => setFilterRole(e.target.value)}>
                        <option value="">Tất cả quyền</option>
                        <option value="admin">admin</option>
                        <option value="manager">manager</option>
                        <option value="staff">staff</option>
                    </select>
                    <input className="user-setting__filter" type="text" value={filterEmployeeId} onChange={e => setFilterEmployeeId(e.target.value)} placeholder="Mã nhân viên" />
                    <input className="user-setting__filter" type="text" value={filterCardNumber} onChange={e => setFilterCardNumber(e.target.value)} placeholder="Mã thẻ" />
                    <select className="user-setting__filter" value={filterActive} onChange={e => setFilterActive(e.target.value)}>
                        <option value="">Tất cả trạng thái</option>
                        <option value="active">Đang hoạt động</option>
                        <option value="locked">Đã khóa</option>
                    </select>
                </div>
            </div>
            <table className="user-setting__table">
                <thead className="user-setting__table-head">
                    <tr>
                        <th className="user-setting__table-th">Tên đăng nhập</th>
                        <th className="user-setting__table-th">Họ tên</th>
                        <th className="user-setting__table-th">Mã nhân viên</th>
                        <th className="user-setting__table-th">Mã thẻ</th>
                        <th className="user-setting__table-th">Chức vụ</th>
                        <th className="user-setting__table-th">Trạng thái</th>
                        <th className="user-setting__table-th">Ngày tạo</th>
                        <th className="user-setting__table-th">Hành động</th>
                    </tr>
                </thead>
                <tbody className="user-setting__table-body">
                    {filteredUsers.map(user => (
                        <tr className="user-setting__table-row" key={user._id}>
                            <td className="user-setting__table-td">{user.username}</td>
                            <td className="user-setting__table-td">{user.name || '-'}</td>
                            <td className="user-setting__table-td">{user.employeeId || '-'}</td>
                            <td className="user-setting__table-td">{user.cardNumber || '-'}</td>
                            <td className="user-setting__table-td">{user.role || '-'}</td>
                            <td className="user-setting__table-td">
                                <div className={user.isActive ? 'user-status user-status--active' : 'user-status user-status--locked'}>
                                    <span>{user.isActive ? 'Active' : 'Locked'}</span>
                                </div>
                            </td>
                            <td className="user-setting__table-td">{user.createdAt ? new Date(user.createdAt).toLocaleDateString('vi-VN') : '-'}</td>
                            <td className="user-setting__table-td">
                                <button className="user-setting__button user-setting__button--detail" onClick={() => { setUserDetail(user); setShowUserDetail(true); }}>Chi tiết</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {/* Popup chi tiết/sửa user */}
            {showUserDetail && userDetail && (
                <div className="user-setting__popup-bg">
                    <div className="user-setting__popup">
                        <h3 className="user-setting__popup-title">Chi tiết người dùng</h3>
                        <div className="user-setting__popup-row"><b>Tên đăng nhập:</b> {userDetail.username}</div>
                        <div className="user-setting__popup-row"><b>Họ tên:</b> {isEditUser ? (
                            <input className="user-setting__popup-input" value={editUserDetail?.name || ''} onChange={e => setEditUserDetail({ ...editUserDetail, name: e.target.value })} placeholder="Nhập họ tên" />
                        ) : (userDetail.name || '-')}
                        </div>
                        <div className="user-setting__popup-row"><b>Mã nhân viên:</b> {userDetail.employeeId || '-'}</div>
                        <div className="user-setting__popup-row"><b>Mã thẻ:</b> {userDetail.cardNumber || '-'}</div>
                        <div className="user-setting__popup-row"><b>Chức vụ:</b> {isEditUser ? (
                            <div className="user-setting__popup-group">
                                {['admin', 'manager', 'employee'].map(role => (
                                    <label className="user-setting__popup-label" key={role}>
                                        <input type="checkbox" checked={editUserDetail?.role === role} onChange={() => setEditUserDetail({ ...editUserDetail, role })} /> {role}
                                    </label>
                                ))}
                            </div>
                        ) : (userDetail.role || '-')}
                        </div>
                        <div className="user-setting__popup-row"><b>Trạng thái:</b> {userDetail.isActive ? 'Đang hoạt động' : 'Đã khóa'}</div>
                        <div className="user-setting__popup-row"><b>Ngày tạo:</b> {userDetail.createdAt ? new Date(userDetail.createdAt).toLocaleString('vi-VN') : '-'}</div>
                        <div className="user-setting__popup-row"><b>Ngày cập nhật:</b> {userDetail.updatedAt ? new Date(userDetail.updatedAt).toLocaleString('vi-VN') : '-'}</div>
                        <div className="user-setting__popup-actions">
                            {!isEditUser && (
                                <button className="user-setting__button" onClick={() => {
                                    setIsEditUser(true);
                                    setEditUserDetail({ ...userDetail });
                                }}>Sửa</button>
                            )}
                            {isEditUser && (
                                <button className="user-setting__button" onClick={handleUpdateUser}>Lưu</button>
                            )}
                            {isEditUser && (
                                <button className="user-setting__button" onClick={() => {
                                    setIsEditUser(false);
                                    setEditUserDetail(null);
                                }}>Hủy</button>
                            )}
                            {!isEditUser && (
                                userDetail.isActive ? (
                                    <button className="user-setting__button" onClick={() => handleDeleteUser(userDetail._id)}>Đóng tài khoản</button>
                                ) : (
                                    <button className="user-setting__button" onClick={() => handleRestoreUser(userDetail._id)}>Mở tài khoản</button>
                                )
                            )}
                            {!isEditUser && (
                                <button className="user-setting__button" onClick={() => setShowUserDetail(false)}>Đóng</button>
                            )}
                        </div>
                    </div>
                </div>
            )}
            {/* Popup thêm user */}
            {showAddUser && (
                <div className="user-setting__popup-bg">
                    <div className="user-setting__popup">
                        <h3 className="user-setting__popup-title">Thêm người dùng</h3>
                        <div className="user-setting__popup-row">
                            <b>Tên đăng nhập:</b><br />
                            <input className="user-setting__popup-input" value={form.username} onChange={e => handleChange('username', e.target.value)} placeholder="Nhập tên đăng nhập" />
                            {err.username && <span className="user-popup__error">Bắt buộc!</span>}
                        </div>
                        <div className="user-setting__popup-row">
                            <b>Mật khẩu:</b><br />
                            <input className="user-setting__popup-input" type="password" value={form.password} onChange={e => handleChange('password', e.target.value)} placeholder="Nhập mật khẩu" />
                            {err.password && <span className="user-popup__error">Bắt buộc!</span>}
                        </div>
                        <div className="user-setting__popup-row">
                            <b>Họ tên:</b><br />
                            <input className="user-setting__popup-input" value={form.name} onChange={e => handleChange('name', e.target.value)} placeholder="Nhập họ tên" />
                            {err.name && <span className="user-popup__error">Bắt buộc!</span>}
                        </div>
                        <div className="user-setting__popup-row">
                            <b>Mã nhân viên:</b><br />
                            <input className="user-setting__popup-input" value={form.employeeId || ''} onChange={e => handleChange('employeeId', e.target.value)} placeholder="Nhập mã nhân viên" />
                        </div>
                        <div className="user-setting__popup-row">
                            <b>Chức vụ:</b><br />
                            <div className="user-setting__popup-group">
                                {['admin', 'manager', 'employee'].map(role => (
                                    <label className="user-setting__popup-label" key={role}>
                                        <input type="checkbox" checked={form.role === role} onChange={() => handleCheckRole(role)} /> {role}
                                    </label>
                                ))}
                                {err.role && <span className="user-popup__error">Bắt buộc!</span>}
                            </div>
                        </div>
                        <div className="user-setting__popup-row">
                            <b>Trạng thái:</b>
                            <label className="user-setting__popup-label" style={{ marginLeft: 8 }}>
                                <input type="checkbox" checked={form.isActive} onChange={e => handleChange('isActive', e.target.checked)} /> Đang hoạt động
                            </label>
                        </div>
                        <div className="user-setting__popup-actions">
                            <button className="user-setting__button" onClick={handleSubmitAddUser}>Lưu</button>
                            <button className="user-setting__button" style={{ marginLeft: 8 }} onClick={() => { setShowAddUser(false); setForm({ username: '', password: '', name: '', employeeId: '', department: '', cardNumber: '', role: '', actions: [], isActive: true }); setErr({}); }}>Hủy</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default User;
