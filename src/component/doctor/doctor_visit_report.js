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

    const doctorId = localStorage.getItem("emp_id");
    const doctorName = localStorage.getItem("name");

    // Fetch visit report
    const fetchVisitReport = async () => {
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

    useEffect(() => {
        fetchVisitReport();
    }, []);

    // Handle search
    useEffect(() => {
        if (searchText) {
            const filtered = visits.filter(visit =>
                visit.patient_id.toLowerCase().includes(searchText.toLowerCase()) ||
                `${visit.first_name} ${visit.last_name}`.toLowerCase().includes(searchText.toLowerCase())
            );
            setFilteredVisits(filtered);
        } else {
            setFilteredVisits(visits);
        }
    }, [searchText, visits]);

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
            `${visit.age}/${visit.gender}`,
            dayjs(visit.visit_date).format('DD-MM-YYYY'),
            visit.prescription_status,
        ]);

        doc.autoTable({
            startY: 45,
            head: [['Visit ID', 'Patient ID', 'Patient Name', 'Age/Gender', 'Visit Date', 'Status']],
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
            width: 100,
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
            <h3 style={{ textAlign: "center", marginBottom: "20px" }}>
                DOCTOR VISIT REPORT
            </h3>

            {/* Summary Cards */}
            <Row gutter={16} style={{ marginBottom: "20px" }}>
                <Col span={8}>
                    <Card>
                        <Statistic
                            title="Total Visits"
                            value={summary.total}
                            valueStyle={{ color: '#3f8600' }}
                        />
                    </Card>
                </Col>
                <Col span={8}>
                    <Card>
                        <Statistic
                            title="Completed"
                            value={summary.completed}
                            valueStyle={{ color: '#1890ff' }}
                        />
                    </Card>
                </Col>
                <Col span={8}>
                    <Card>
                        <Statistic
                            title="Pending"
                            value={summary.pending}
                            valueStyle={{ color: '#cf1322' }}
                        />
                    </Card>
                </Col>
            </Row>

            {/* Filters */}
            <Card style={{ marginBottom: "20px" }}>
                <Row gutter={16}>
                    <Col span={8}>
                        <label>Date Range:</label>
                        <RangePicker
                            style={{ width: "100%", marginTop: "5px" }}
                            value={dateRange}
                            onChange={setDateRange}
                            format="DD-MM-YYYY"
                        />
                    </Col>
                    <Col span={6}>
                        <label>Status:</label>
                        <Select
                            style={{ width: "100%", marginTop: "5px" }}
                            value={statusFilter}
                            onChange={setStatusFilter}
                        >
                            <Option value="all">All</Option>
                            <Option value="completed">Completed</Option>
                            <Option value="pending">Pending</Option>
                        </Select>
                    </Col>
                    <Col span={6}>
                        <label>Search:</label>
                        <Input
                            placeholder="Patient ID or Name"
                            prefix={<SearchOutlined />}
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            style={{ marginTop: "5px" }}
                        />
                    </Col>
                    <Col span={4}>
                        <label>&nbsp;</label>
                        <Space style={{ display: "block", marginTop: "5px" }}>
                            <Button
                                type="primary"
                                // icon={<ReloadOutlined />}
                                onClick={fetchVisitReport}
                            >
                                Submit
                            </Button>
                        </Space>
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
