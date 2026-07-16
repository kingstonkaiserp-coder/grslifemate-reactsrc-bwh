import React, { useEffect, useState } from "react";
import {
    Card,
    Table,
    Button,
    DatePicker,
    Select,
    Row,
    Col,
    Statistic,
    message,
    Input,
    Tag,
    Space,
    Segmented,
} from "antd";
import {
    DownloadOutlined,
    SearchOutlined,
    ReloadOutlined,
} from "@ant-design/icons";
import axios from "axios";
import dayjs from "dayjs";
import { NODE_BASE_URL } from "../../App";
import jsPDF from "jspdf";
import "jspdf-autotable";

const { RangePicker } = DatePicker;
const { Option } = Select;

const DoctorVisitReport = () => {
    const [loading, setLoading] = useState(false);
    const [visits, setVisits] = useState([]);
    const [filteredVisits, setFilteredVisits] = useState([]);
    const [summary, setSummary] = useState({ total: 0, completed: 0, pending: 0 });
    const [dateRange, setDateRange] = useState([dayjs().startOf('month'), dayjs()]);
    const [statusFilter, setStatusFilter] = useState('all');
    const [searchText, setSearchText] = useState('');
    const [visitTypeFilter, setVisitTypeFilter] = useState('ALL');

    const doctorId = localStorage.getItem("emp_id");
    // const doctorId = 'DOC0011';
    const doctorName = localStorage.getItem("name");

    // Fetch visit report
    const fetchVisitReport = async () => {
        if (!dateRange || !dateRange[0] || !dateRange[1]) return;
        try {
            setLoading(true);
            const params = {
                start_date: dateRange[0].format('YYYY-MM-DD'),
                end_date: dateRange[1].format('YYYY-MM-DD'),
                status: statusFilter,
                doctor_name: doctorName
            };

            const res = await axios.get(
                `${NODE_BASE_URL}/doctor/visit_report/${doctorId}`,
                { params }
            );

            setVisits(res.data.visits || []);
            setFilteredVisits(res.data.visits || []);
            setSummary(res.data.summary || { total: 0, completed: 0, pending: 0 });
        } catch (error) {
            message.error("Failed to load visit report");
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    // Auto fetch when filters change
    useEffect(() => {
        fetchVisitReport();
    }, [dateRange, statusFilter]);

    // Handle search and visit type filters locally
    useEffect(() => {
        let filtered = visits;

        // Apply Status Filter (local check for double safety)
        if (statusFilter !== 'all') {
            filtered = filtered.filter(visit => {
                const status = visit.prescription_status ? visit.prescription_status.toLowerCase() : '';
                return status === statusFilter.toLowerCase();
            });
        }

        // Apply Visit Type (OP/IP) Filter
        if (visitTypeFilter === 'OP') {
            filtered = filtered.filter(visit => visit.visit_id && visit.visit_id.toUpperCase().startsWith('OP'));
        } else if (visitTypeFilter === 'IP') {
            filtered = filtered.filter(visit => visit.visit_id && visit.visit_id.toUpperCase().startsWith('IP'));
        }

        // Apply Search Text Filter
        if (searchText) {
            const query = searchText.toLowerCase();
            filtered = filtered.filter(visit =>
                (visit.patient_id && visit.patient_id.toLowerCase().includes(query)) ||
                (visit.visit_id && visit.visit_id.toLowerCase().includes(query)) ||
                (`${visit.title || ''} ${visit.first_name || ''} ${visit.last_name || ''}`).toLowerCase().includes(query)
            );
        }

        setFilteredVisits(filtered);
    }, [searchText, visits, visitTypeFilter, statusFilter]);

    // Export to PDF
    const exportToPDF = () => {
        const doc = new jsPDF();

        // Header
        doc.setFontSize(16);
        doc.setFont("helvetica", "bold");
        doc.text("Doctor Visit Report", 105, 15, { align: "center" });

        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.text(`Doctor: Dr. ${doctorName}`, 105, 22, { align: "center" });
        doc.text(
            `Period: ${dateRange[0].format('DD-MM-YYYY')} to ${dateRange[1].format('DD-MM-YYYY')}`,
            105,
            28,
            { align: "center" }
        );

        // Summary
        doc.setFontSize(10);
        doc.text(`Total Visits: ${summary.total}`, 10, 38);
        doc.text(`Completed: ${summary.completed}`, 70, 38);
        doc.text(`Pending: ${summary.pending}`, 130, 38);

        // Table
        const tableData = filteredVisits.map(visit => [
            visit.visit_id,
            visit.patient_id,
            `${visit.title || ''} ${visit.first_name} ${visit.last_name || ''}`,
            visit.doctor_name || '',
            `${visit.age}/${visit.gender}`,
            dayjs(visit.visit_date).format('DD-MM-YYYY'),
            visit.prescription_status,
        ]);

        doc.autoTable({
            startY: 45,
            head: [['Visit ID', 'Patient ID', 'Patient Name', 'Doctor Name', 'Age/Gender', 'Visit Date', 'Status']],
            body: tableData,
            styles: { fontSize: 8 },
            headStyles: { fillColor: [41, 128, 185] },
        });

        doc.save(`Visit_Report_${dayjs().format('YYYY-MM-DD')}.pdf`);
        message.success("Report exported successfully!");
    };

    const columns = [
        {
            title: 'Visit ID',
            dataIndex: 'visit_id',
            key: 'visit_id',
            width: 130,
            render: (visitId) => {
                const isIP = visitId && visitId.toUpperCase().startsWith('IP');
                const isOP = visitId && visitId.toUpperCase().startsWith('OP');
                return (
                    <Space>
                        <span style={{ fontWeight: 'bold' }}>{visitId}</span>
                        {isIP && <Tag color="purple">IP</Tag>}
                        {isOP && <Tag color="blue">OP</Tag>}
                        {!isIP && !isOP && visitId && <Tag color="default">Other</Tag>}
                    </Space>
                );
            }
        },
        {
            title: 'Patient ID',
            dataIndex: 'patient_id',
            key: 'patient_id',
            width: 100,
        },
        {
            title: 'Patient Name',
            key: 'patient_name',
            render: (_, record) => (
                `${record.title || ''} ${record.first_name} ${record.last_name || ''}`
            ),
        },
        {
            title: 'Doctor Name',
            dataIndex: 'doctor_name',
            key: 'doctor_name',
            width: 150,
        },
        {
            title: 'Age/Gender',
            key: 'age_gender',
            width: 120,
            render: (_, record) => `${record.age}/${record.gender}`,
        },
        {
            title: 'Mobile',
            dataIndex: 'mobile_number',
            key: 'mobile_number',
            width: 120,
        },
        {
            title: 'Visit Date',
            dataIndex: 'visit_date',
            key: 'visit_date',
            width: 120,
            render: (date) => dayjs(date).format('DD-MM-YYYY HH:mm'),
        },
        {
            title: 'Status',
            dataIndex: 'prescription_status',
            key: 'prescription_status',
            width: 100,
            render: (status) => (
                <Tag color={status === 'Completed' ? 'green' : 'orange'}>
                    {status}
                </Tag>
            ),
        },
        {
            title: 'Diagnosis',
            dataIndex: 'diagnosis',
            key: 'diagnosis',
            ellipsis: true,
        },
    ];

    return (
        <div className="container" style={{ marginTop: "20px" }}>
            <style>{`
                .hover-scale-card {
                    transition: transform 0.2s ease, box-shadow 0.2s ease !important;
                }
                .hover-scale-card:hover {
                    transform: translateY(-4px);
                    box-shadow: 0 6px 20px rgba(0,0,0,0.12) !important;
                    cursor: default;
                }
            `}</style>

            <div style={{
                background: "linear-gradient(135deg, #1890ff 0%, #096dd9 100%)",
                padding: "24px 30px",
                borderRadius: "12px",
                marginBottom: "24px",
                color: "#fff",
                boxShadow: "0 4px 12px rgba(24, 144, 255, 0.15)"
            }}>
                <h2 style={{ color: "#fff", margin: 0, fontWeight: "700", letterSpacing: "0.5px" }}>
                    DOCTOR VISIT REPORT
                </h2>
                <div style={{ opacity: 0.95, marginTop: "6px", fontSize: "15px" }}>
                    Consulting Doctor: <span style={{ fontWeight: "bold" }}>{doctorName}</span>
                </div>
            </div>

            {/* Summary Cards */}
            <Row gutter={[16, 16]} style={{ marginBottom: "24px" }}>
                <Col xs={24} sm={8}>
                    <Card
                        bordered={false}
                        style={{
                            background: "linear-gradient(135deg, #e0f7fa 0%, #b2ebf2 100%)",
                            borderRadius: "12px",
                            boxShadow: "0 4px 15px rgba(0, 188, 212, 0.1)",
                        }}
                        bodyStyle={{ padding: "20px" }}
                        className="hover-scale-card"
                    >
                        <Statistic
                            title={<span style={{ color: '#006064', fontWeight: '600', fontSize: '14px' }}>Total Visits</span>}
                            value={summary.total}
                            valueStyle={{ color: '#00838f', fontWeight: 'bold', fontSize: '28px' }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={8}>
                    <Card
                        bordered={false}
                        style={{
                            background: "linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%)",
                            borderRadius: "12px",
                            boxShadow: "0 4px 15px rgba(76, 175, 80, 0.1)",
                        }}
                        bodyStyle={{ padding: "20px" }}
                        className="hover-scale-card"
                    >
                        <Statistic
                            title={<span style={{ color: '#1b5e20', fontWeight: '600', fontSize: '14px' }}>Completed</span>}
                            value={summary.completed}
                            valueStyle={{ color: '#2e7d32', fontWeight: 'bold', fontSize: '28px' }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={8}>
                    <Card
                        bordered={false}
                        style={{
                            background: "linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%)",
                            borderRadius: "12px",
                            boxShadow: "0 4px 15px rgba(255, 152, 0, 0.1)",
                        }}
                        bodyStyle={{ padding: "20px" }}
                        className="hover-scale-card"
                    >
                        <Statistic
                            title={<span style={{ color: '#e65100', fontWeight: '600', fontSize: '14px' }}>Pending</span>}
                            value={summary.pending}
                            valueStyle={{ color: '#ef6c00', fontWeight: 'bold', fontSize: '28px' }}
                        />
                    </Card>
                </Col>
            </Row>

            {/* Filters */}
            <Card
                style={{
                    marginBottom: "24px",
                    borderRadius: "12px",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.04)"
                }}
            >
                <Row gutter={[16, 16]} align="bottom">
                    <Col xs={24} sm={24} md={7}>
                        <div style={{ fontWeight: "600", marginBottom: "6px", color: "#555" }}>Date Range</div>
                        <RangePicker
                            style={{ width: "100%" }}
                            value={dateRange}
                            onChange={(dates) => setDateRange(dates)}
                            format="DD-MM-YYYY"
                            allowClear={false}
                        />
                    </Col>
                    <Col xs={24} sm={12} md={5}>
                        <div style={{ fontWeight: "600", marginBottom: "6px", color: "#555" }}>Prescription Status</div>
                        <Segmented
                            block
                            value={statusFilter}
                            onChange={setStatusFilter}
                            options={[
                                { label: 'All', value: 'all' },
                                { label: 'Completed', value: 'completed' },
                                { label: 'Pending', value: 'pending' },
                            ]}
                        />
                    </Col>
                    <Col xs={24} sm={12} md={5}>
                        <div style={{ fontWeight: "600", marginBottom: "6px", color: "#555" }}>Visit Type</div>
                        <Segmented
                            block
                            value={visitTypeFilter}
                            onChange={setVisitTypeFilter}
                            options={[
                                { label: 'All', value: 'ALL' },
                                { label: 'OP', value: 'OP' },
                                { label: 'IP', value: 'IP' },
                            ]}
                        />
                    </Col>
                    <Col xs={24} sm={18} md={5}>
                        <div style={{ fontWeight: "600", marginBottom: "6px", color: "#555" }}>Search Patient</div>
                        <Input
                            placeholder="Patient ID, Visit ID, Name..."
                            prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            allowClear
                        />
                    </Col>
                    <Col xs={24} sm={6} md={2} style={{ textAlign: "right" }}>
                        <Button
                            type="default"
                            icon={<ReloadOutlined />}
                            onClick={fetchVisitReport}
                            style={{ width: "100%" }}
                        >
                            Reload
                        </Button>
                    </Col>
                </Row>
            </Card>

            {/* Table */}
            <Card
                title={`Visit List (${filteredVisits.length} records)`}
                extra={
                    <Button
                        type="primary"
                        icon={<DownloadOutlined />}
                        onClick={exportToPDF}
                    >
                        Export PDF
                    </Button>
                }
            >
                <Table
                    columns={columns}
                    dataSource={filteredVisits}
                    rowKey="visit_id"
                    loading={loading}
                    pagination={{
                        pageSize: 20,
                        showSizeChanger: true,
                        showTotal: (total) => `Total ${total} visits`,
                    }}
                    scroll={{ x: 1200 }}
                />
            </Card>
        </div>
    );
};

export default DoctorVisitReport;
