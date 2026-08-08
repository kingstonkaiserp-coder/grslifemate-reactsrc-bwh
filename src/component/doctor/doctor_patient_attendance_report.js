import React, { useEffect, useState } from "react";
import {
    Card,
    Table,
    Button,
    DatePicker,
    Row,
    Col,
    Statistic,
    message,
    Input,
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

const DoctorPatientAttendanceReport = () => {
    const [loading, setLoading] = useState(false);
    const [patients, setPatients] = useState([]);
    const [filteredPatients, setFilteredPatients] = useState([]);
    const [summary, setSummary] = useState({
        totalPatients: 0,
        totalVisits: 0,
        avgVisitsPerPatient: 0
    });
    const [dateRange, setDateRange] = useState([dayjs().startOf('month'), dayjs()]);
    const [searchText, setSearchText] = useState('');

    const doctorId = localStorage.getItem("emp_id");
    const doctorName = localStorage.getItem("name");

    // Fetch attendance report
    const fetchAttendanceReport = async () => {
        try {
            setLoading(true);
            const params = {
                start_date: dateRange[0].format('YYYY-MM-DD'),
                end_date: dateRange[1].format('YYYY-MM-DD'),
                doctor_name: doctorName
            };

            const res = await axios.get(
                `${NODE_BASE_URL}/doctor/attendance_report/${doctorId}`,
                { params }
            );

            setPatients(res.data.patients || []);
            setFilteredPatients(res.data.patients || []);
            setSummary(res.data.summary || {
                totalPatients: 0,
                totalVisits: 0,
                avgVisitsPerPatient: 0
            });
        } catch (error) {
            message.error("Failed to load attendance report");
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAttendanceReport();
    }, []);

    // Handle search
    useEffect(() => {
        if (searchText) {
            const filtered = patients.filter(patient =>
                patient.patient_id.toLowerCase().includes(searchText.toLowerCase()) ||
                `${patient.first_name} ${patient.last_name}`.toLowerCase().includes(searchText.toLowerCase())
            );
            setFilteredPatients(filtered);
        } else {
            setFilteredPatients(patients);
        }
    }, [searchText, patients]);

    // Export to PDF
    const exportToPDF = () => {
        const doc = new jsPDF();

        // Header
        doc.setFontSize(16);
        doc.setFont("helvetica", "bold");
        doc.text("Patient Attendance Report", 105, 15, { align: "center" });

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
        doc.text(`Total Patients: ${summary.totalPatients}`, 10, 38);
        doc.text(`Total Visits: ${summary.totalVisits}`, 70, 38);
        doc.text(`Avg Visits/Patient: ${summary.avgVisitsPerPatient}`, 130, 38);

        // Table
        const tableData = filteredPatients.map(patient => [
            patient.patient_id,
            `${patient.title || ''} ${patient.first_name} ${patient.last_name || ''}`,
            `${patient.age}/${patient.gender}`,
            patient.mobile_number,
            patient.total_visits,
            patient.prescription_count,
            dayjs(patient.last_visit_date).format('DD-MM-YYYY'),
        ]);

        doc.autoTable({
            startY: 45,
            head: [['Patient ID', 'Name', 'Age/Gender', 'Mobile', 'Total Visits', 'Prescriptions', 'Last Visit']],
            body: tableData,
            styles: { fontSize: 8 },
            headStyles: { fillColor: [41, 128, 185] },
        });

        doc.save(`Attendance_Report_${dayjs().format('YYYY-MM-DD')}.pdf`);
        message.success("Report exported successfully!");
    };

    const columns = [
        {
            title: 'Patient ID',
            dataIndex: 'patient_id',
            key: 'patient_id',
            width: 100,
            fixed: 'left',
        },
        {
            title: 'Patient Name',
            key: 'patient_name',
            width: 200,
            render: (_, record) => (
                `${record.title || ''} ${record.first_name} ${record.last_name || ''}`
            ),
        },
        {
            title: 'Age/Gender',
            key: 'age_gender',
            width: 100,
            render: (_, record) => `${record.age}/${record.gender}`,
        },
        {
            title: 'Mobile',
            dataIndex: 'mobile_number',
            key: 'mobile_number',
            width: 120,
        },
        {
            title: 'Total Visits',
            dataIndex: 'total_visits',
            key: 'total_visits',
            width: 100,
            sorter: (a, b) => a.total_visits - b.total_visits,
            render: (visits) => (
                <span style={{ fontWeight: 'bold', color: '#1890ff' }}>{visits}</span>
            ),
        },
        {
            title: 'Prescriptions',
            dataIndex: 'prescription_count',
            key: 'prescription_count',
            width: 120,
            sorter: (a, b) => a.prescription_count - b.prescription_count,
        },
        {
            title: 'Last Visit Date',
            dataIndex: 'last_visit_date',
            key: 'last_visit_date',
            width: 150,
            render: (date) => dayjs(date).format('DD-MM-YYYY HH:mm'),
            sorter: (a, b) => dayjs(a.last_visit_date).unix() - dayjs(b.last_visit_date).unix(),
        },
    ];

    return (
        <div className="container" style={{ marginTop: "20px" }}>
            <h3 style={{ textAlign: "center", marginBottom: "20px" }}>
                PATIENT ATTENDANCE REPORT - {doctorName}
            </h3>

            {/* Summary Cards */}
            <Row gutter={16} style={{ marginBottom: "20px" }}>
                <Col span={8}>
                    <Card>
                        <Statistic
                            title="Total Patients"
                            value={summary.totalPatients}
                            valueStyle={{ color: '#3f8600' }}
                        />
                    </Card>
                </Col>
                <Col span={8}>
                    <Card>
                        <Statistic
                            title="Total Visits"
                            value={summary.totalVisits}
                            valueStyle={{ color: '#1890ff' }}
                        />
                    </Card>
                </Col>
                <Col span={8}>
                    <Card>
                        <Statistic
                            title="Avg Visits per Patient"
                            value={summary.avgVisitsPerPatient}
                            precision={2}
                            valueStyle={{ color: '#cf1322' }}
                        />
                    </Card>
                </Col>
            </Row>

            {/* Filters */}
            <Card style={{ marginBottom: "20px" }}>
                <Row gutter={16}>
                    <Col span={10}>
                        <label>Date Range:</label>
                        <RangePicker
                            style={{ width: "100%", marginTop: "5px" }}
                            value={dateRange}
                            onChange={setDateRange}
                            format="DD-MM-YYYY"
                        />
                    </Col>
                    <Col span={8}>
                        <label>Search:</label>
                        <Input
                            placeholder="Patient ID or Name"
                            prefix={<SearchOutlined />}
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            style={{ marginTop: "5px" }}
                        />
                    </Col>
                    <Col span={6}>
                        <label>&nbsp;</label>
                        <Space style={{ display: "block", marginTop: "5px" }}>
                            <Button
                                type="primary"
                                icon={<ReloadOutlined />}
                                onClick={fetchAttendanceReport}
                            >
                                Refresh
                            </Button>
                        </Space>
                    </Col>
                </Row>
            </Card>

            {/* Table */}
            <Card
                title={`Patient List (${filteredPatients.length} patients)`}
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
                    dataSource={filteredPatients}
                    rowKey="patient_id"
                    loading={loading}
                    pagination={{
                        pageSize: 20,
                        showSizeChanger: true,
                        showTotal: (total) => `Total ${total} patients`,
                    }}
                    scroll={{ x: 1000 }}
                />
            </Card>
        </div>
    );
};

export default DoctorPatientAttendanceReport;
