import React, { useState, useEffect } from 'react';
import { Divider, message, Button, Modal, Table, Badge } from 'antd';
import { HistoryOutlined } from '@ant-design/icons';
import { Backdrop, CircularProgress } from '@mui/material';
import axios from 'axios';
import { BASE_URL } from "../../App.js";

// Local Laravel API fallback, otherwise import from App.js dynamically if needed
//axios.get(BASE_URL +'/branches')

export default function BranchCreate() {
    const [spinning, setSpinning] = useState(false);
    const [messageApi, contextHolder] = message.useMessage();

    // Form fields state
    const [formData, setFormData] = useState({
        name: '',
        address: '',
        phone: '+91 ',
        email: '',
        gst_no: ''
    });

    const [branches, setBranches] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [errors, setErrors] = useState({});

    // Action history states
    const [isHistoryModalVisible, setIsHistoryModalVisible] = useState(false);
    const [historyData, setHistoryData] = useState([]);
    const [historyLoading, setHistoryLoading] = useState(false);

    // Fetch action history logs
    const fetchHistory = async () => {
        setHistoryLoading(true);
        try {
            const response = await axios.get(`${BASE_URL}/history`);
            setHistoryData(response.data);
        } catch (error) {
            console.error('Error fetching branch history:', error);
            alertMsg('error', 'Failed to load branch history logs.');
        } finally {
            setHistoryLoading(false);
        }
    };

    // Alert feedback handler
    const alertMsg = (type, msg, duration = 2) => {
        messageApi.open({
            type: type,
            content: msg,
            duration: duration,
        });
    };

    // Load branches from database
    const fetchBranches = async () => {
        setSpinning(true);
        try {
            const response = await axios.get(`${BASE_URL}/branches`);
            setBranches(response.data);
        } catch (error) {
            console.error('Error fetching branches:', error);
            alertMsg('error', 'Failed to load branch directory.');
        } finally {
            setSpinning(false);
        }
    };

    useEffect(() => {
        fetchBranches();
    }, []);

    // Form inputs validation
    const validateForm = () => {
        const tempErrors = {};
        if (!formData.name.trim()) tempErrors.name = 'Branch name is required.';
        if (!formData.address.trim()) tempErrors.address = 'Branch address is required.';
        if (!formData.phone.trim() || formData.phone.trim() === '+91') {
            tempErrors.phone = 'Phone number is required.';
        }
        if (!formData.email.trim()) {
            tempErrors.email = 'Email address is required.';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            tempErrors.email = 'Invalid email address format.';
        }
        if (!formData.gst_no.trim()) {
            tempErrors.gst_no = 'GSTIN is required.';
        } else if (formData.gst_no.trim().length !== 15) {
            tempErrors.gst_no = 'GSTIN must be exactly 15 alphanumeric characters.';
        }

        setErrors(tempErrors);
        return Object.keys(tempErrors).length === 0;
    };

    // Input change handler
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: name === 'gst_no' ? value.toUpperCase().trim() : value
        });
        if (errors[name]) {
            setErrors({
                ...errors,
                [name]: ''
            });
        }
    };

    // Submit branch handler
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        setSpinning(true);
        try {
            if (editingId) {
                // Update branch
                await axios.put(`${BASE_URL}/branches/${editingId}`, formData);
                alertMsg('success', 'Branch details updated successfully.');
                setEditingId(null);
            } else {
                // Create branch
                await axios.post(`${BASE_URL}/branches`, formData);
                alertMsg('success', 'New branch registered successfully.');
            }
            resetForm();
            fetchBranches();
        } catch (error) {
            console.error('Error submitting branch details:', error);
            const errorMsg = error?.response?.data?.message || 'Failed to submit branch details.';
            alertMsg('error', errorMsg);
        } finally {
            setSpinning(false);
        }
    };

    // Activate/deactivate branch handler
    const handleToggleStatus = async (branch) => {
        const newStatus = branch.status === 'active' ? 'inactive' : 'active';
        setSpinning(true);
        try {
            await axios.put(`${BASE_URL}/branches/${branch.id}`, {
                status: newStatus
            });
            alertMsg('success', `Branch successfully ${newStatus === 'active' ? 'activated' : 'deactivated'}.`);
            fetchBranches();
        } catch (error) {
            console.error('Error updating branch status:', error);
            alertMsg('error', 'Failed to update branch status.');
        } finally {
            setSpinning(false);
        }
    };

    // Edit branch handler
    const handleEditClick = (branch) => {
        setEditingId(branch.id);
        setFormData({
            name: branch.name,
            address: branch.address,
            phone: branch.phone,
            email: branch.email,
            gst_no: branch.gst_no
        });
        setErrors({});
    };

    // Reset Form fields
    const resetForm = () => {
        setEditingId(null);
        setFormData({
            name: '',
            address: '',
            phone: '+91 ',
            email: '',
            gst_no: ''
        });
        setErrors({});
    };

    return (
        <>
            {contextHolder}
            <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={spinning}>
                <CircularProgress color="inherit" />
            </Backdrop>

            <div className="container-fluid p-4">
                {/* Title Section */}
                <div style={{ position: 'relative' }}>
                    <Divider style={{ borderColor: '#1677ff' }}>
                        <b style={{ fontSize: '14px' }}>
                            <h5><b>Branch Management</b></h5>
                        </b>
                    </Divider>
                    <Button
                        type="primary"
                        shape="round"
                        icon={<HistoryOutlined />}
                        onClick={() => {
                            fetchHistory();
                            setIsHistoryModalVisible(true);
                        }}
                        style={{
                            position: 'absolute',
                            right: '10px',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            backgroundColor: '#722ed1',
                            borderColor: '#722ed1',
                            boxShadow: '0 4px 8px rgba(114, 46, 209, 0.3)',
                            zIndex: 10
                        }}
                    >
                        Branch History
                    </Button>
                </div>

                <div className="row mt-4">
                    {/* LEFT COLUMN: Add/Edit Branch Form */}
                    <div className="col-lg-4 col-md-12 mb-4">
                        <div className="card shadow-sm border-0 rounded-3">
                            <div className="card-header bg-primary text-white py-3 rounded-top">
                                <h6 className="card-title mb-0 text-white" style={{ display: 'inline' }}>
                                    <b>{editingId ? 'Edit Branch Details' : 'Register New Branch'}</b>
                                </h6>
                            </div>
                            <div className="card-body p-4 bg-light">
                                <form onSubmit={handleSubmit} noValidate>
                                    {/* Branch Name */}
                                    <div className="mb-3">
                                        <label className="form-label fw-bold small">Branch Name <span className="text-danger">*</span></label>
                                        <input
                                            type="text"
                                            name="name"
                                            placeholder="e.g. Corporate Headquarters"
                                            className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                                            value={formData.name}
                                            onChange={handleInputChange}
                                            required
                                        />
                                        {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                                    </div>

                                    {/* Address */}
                                    <div className="mb-3">
                                        <label className="form-label fw-bold small">Branch Address <span className="text-danger">*</span></label>
                                        <textarea
                                            name="address"
                                            placeholder="e.g. 404 Nebula Suites, Outer Ring Road, Bangalore"
                                            rows="3"
                                            className={`form-control ${errors.address ? 'is-invalid' : ''}`}
                                            value={formData.address}
                                            onChange={handleInputChange}
                                            required
                                        />
                                        {errors.address && <div className="invalid-feedback">{errors.address}</div>}
                                    </div>

                                    {/* Phone Number */}
                                    <div className="mb-3">
                                        <label className="form-label fw-bold small">Phone Number <span className="text-danger">*</span></label>
                                        <input
                                            type="tel"
                                            name="phone"
                                            placeholder="+91 9876543210"
                                            className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
                                            value={formData.phone}
                                            onChange={handleInputChange}
                                            required
                                        />
                                        {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
                                    </div>

                                    {/* Email */}
                                    <div className="mb-3">
                                        <label className="form-label fw-bold small">Email Address <span className="text-danger">*</span></label>
                                        <input
                                            type="email"
                                            name="email"
                                            placeholder="contact@company.com"
                                            className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                                            value={formData.email}
                                            onChange={handleInputChange}
                                            required
                                        />
                                        {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                                    </div>

                                    {/* GST Number */}
                                    <div className="mb-4">
                                        <label className="form-label fw-bold small">GSTIN Identification Number <span className="text-danger">*</span></label>
                                        <input
                                            type="text"
                                            name="gst_no"
                                            placeholder="e.g. 29AAAAA1111A1Z1"
                                            maxLength={15}
                                            className={`form-control ${errors.gst_no ? 'is-invalid' : ''}`}
                                            value={formData.gst_no}
                                            onChange={handleInputChange}
                                            required
                                        />
                                        {errors.gst_no && <div className="invalid-feedback">{errors.gst_no}</div>}
                                    </div>

                                    {/* Actions buttons */}
                                    <div className="row g-2">
                                        <div className="col-12">
                                            <button type="submit" className="btn btn-primary w-100 fw-bold">
                                                {editingId ? 'Update Branch Details' : 'Register Branch'}
                                            </button>
                                        </div>
                                        {editingId && (
                                            <div className="col-12">
                                                <button type="button" className="btn btn-secondary w-100 fw-bold" onClick={resetForm}>
                                                    Cancel Edit
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT COLUMN: All Branches List Table */}
                    <div className="col-lg-8 col-md-12 mb-4">
                        <div className="card shadow-sm border-0 rounded-3">
                            <div className="card-header bg-dark text-white py-3 rounded-top">
                                <h6 className="card-title mb-0 text-white" style={{ display: 'inline' }}>
                                    <b>Branch List ({branches.length})</b>
                                </h6>
                            </div>
                            <div className="card-body p-0">
                                <div className="table-responsive">
                                    <table className="table table-striped table-hover align-middle mb-0">
                                        <thead className="table-dark">
                                            <tr>
                                                <th>Branch Name</th>
                                                <th>Address</th>
                                                <th>Contact Details</th>
                                                <th>GSTIN</th>
                                                <th>Status</th>
                                                <th className="text-center">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {branches.length === 0 ? (
                                                <tr>
                                                    <td colSpan="6" className="text-center py-4 text-muted">
                                                        No branch records registered yet.
                                                    </td>
                                                </tr>
                                            ) : (
                                                branches.map((branch) => (
                                                    <tr key={branch.id}>
                                                        <td className="fw-bold text-dark">{branch.name}</td>
                                                        <td style={{ maxWidth: '200px', fontSize: '0.85rem' }}>{branch.address}</td>
                                                        <td>
                                                            <div className="small fw-semibold">{branch.phone}</div>
                                                            <div className="small text-muted">{branch.email}</div>
                                                        </td>
                                                        <td className="font-monospace fw-bold text-secondary small">{branch.gst_no}</td>
                                                        <td>
                                                            <span className={`badge px-2 py-1 ${branch.status === 'active' ? 'bg-success' : 'bg-danger'}`}>
                                                                {branch.status}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            <div className="d-flex justify-content-center gap-2">
                                                                <button
                                                                    onClick={() => handleEditClick(branch)}
                                                                    className="btn btn-sm btn-outline-primary fw-bold"
                                                                    title="Edit Details"
                                                                >
                                                                    Edit
                                                                </button>
                                                                <button
                                                                    onClick={() => handleToggleStatus(branch)}
                                                                    className={`btn btn-sm fw-bold ${branch.status === 'active' ? 'btn-outline-danger' : 'btn-outline-success'}`}
                                                                    title={branch.status === 'active' ? 'Deactivate Branch' : 'Activate Branch'}
                                                                >
                                                                    {branch.status === 'active' ? 'Deactivate' : 'Activate'}
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <Modal
                title={<b>Branch Action History Logs</b>}
                open={isHistoryModalVisible}
                onCancel={() => setIsHistoryModalVisible(false)}
                footer={[
                    <Button key="close" onClick={() => setIsHistoryModalVisible(false)}>
                        Close
                    </Button>
                ]}
                width={900}
            >
                <Table
                    dataSource={historyData}
                    columns={[
                        {
                            title: 'Date & Time',
                            dataIndex: 'created_at',
                            key: 'created_at',
                            render: (text) => new Date(text).toLocaleString(),
                            width: '180px'
                        },
                        {
                            title: 'Branch Name',
                            dataIndex: 'branch_name',
                            key: 'branch_name',
                            width: '150px'
                        },
                        {
                            title: 'Action',
                            dataIndex: 'action',
                            key: 'action',
                            render: (action) => {
                                let color = 'blue';
                                if (action === 'Created') color = 'green';
                                if (action === 'Deactivated') color = 'red';
                                if (action === 'Activated') color = 'cyan';
                                return <Badge status={color === 'red' ? 'error' : color === 'green' ? 'success' : 'processing'} text={action} />;
                            },
                            width: '120px'
                        },
                        {
                            title: 'Details',
                            dataIndex: 'details',
                            key: 'details',
                        },
                        {
                            title: 'Updated By',
                            dataIndex: 'updated_by',
                            key: 'updated_by',
                            width: '120px'
                        }
                    ]}
                    rowKey="id"
                    loading={historyLoading}
                    pagination={{ pageSize: 8 }}
                    size="small"
                />
            </Modal>
        </>
    );
}
