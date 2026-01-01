import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Alert } from 'react-bootstrap';
import API from '../../services/api';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await API.get('/users');
      setUsers(res.data.users);
    } catch (err) {
      setError('Failed to fetch users');
    }
  };

  const handleUpdateUser = async () => {
    try {
      await API.put(`/users/${selectedUser._id}`, { role: selectedUser.role, status: selectedUser.status });
      setShowModal(false);
      fetchUsers();
    } catch (err) {
      setError('Failed to update user');
    }
  };

  return (
    <div>
      <h2>Users Management</h2>
      {error && <Alert variant="danger">{error}</Alert>}
      <Table responsive>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map(user => (
            <tr key={user._id}>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>{user.role}</td>
              <td>{user.status}</td>
              <td>
                <Button size="sm" onClick={() => { setSelectedUser(user); setShowModal(true); }}>
                  Edit
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      {/* Modal for Editing User */}
      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Edit User</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Select
            value={selectedUser?.role || ''}
            onChange={(e) => setSelectedUser({ ...selectedUser, role: e.target.value })}
            className="mb-3"
          >
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </Form.Select>

          <Form.Select
            value={selectedUser?.status || ''}
            onChange={(e) => setSelectedUser({ ...selectedUser, status: e.target.value })}
          >
            <option value="active">Active</option>
            <option value="blocked">Blocked</option>
          </Form.Select>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
          <Button variant="primary" onClick={handleUpdateUser}>Update</Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default AdminUsers;
