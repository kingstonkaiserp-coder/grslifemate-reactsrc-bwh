import React, { useEffect, useState } from "react";
import { Input, Button, Modal, message, Row, Col, Spin, Tag, Checkbox, Radio } from "antd";
import Table from "react-bootstrap/Table";
import axios from "axios";
import moment from "moment";
import { BASE_URL, NODE_BASE_URL } from "../../App";
import { useNavigate } from "react-router-dom";
import { EyeOutlined, UserOutlined, HeartOutlined } from "@ant-design/icons";
import { IoSearchSharp } from "react-icons/io5";
import { RiResetRightLine } from "react-icons/ri";
import Swal from "sweetalert2";

const DoctorPatientList = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [patients, setPatients] = useState([]);
    const [searchText, setSearchText] = useState("");
    const [filteredPatients, setFilteredPatients] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize] = useState(15);
    const [showAllPatients, setShowAllPatients] = useState(false);

    const doctorId = localStorage.getItem("emp_id");
    // const doctorId = 'SuperUser';
    // const doctorName = 'SuperUser';
    const doctorName = localStorage.getItem("name");

    // Fetch assigned patients
    const fetchAssignedPatients = async (showAll = showAllPatients) => {
        try {
            setLoading(true);
            const endpoint = showAll
                ? `/doctor/assigned_patients_all/${doctorName}`
                : `/doctor/assigned_patients/${doctorName}`;
            const res = await axios.get(
                `${NODE_BASE_URL}${endpoint}`
            );
            setPatients(res.data.patients || []);
        } catch (error) {
            message.error(showAll ? "Failed to load all patients" : "Failed to load assigned patients");
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleCheckboxChange = (e) => {
        const checked = e.target.checked;
        setShowAllPatients(checked);
        fetchAssignedPatients(checked);
    };

    const handleSearch = async () => {
        try {
            setLoading(true);
            const endpoint = showAllPatients
                ? "/doctor/assigned_patients_all_search"
                : "/doctor/assigned_patients_search";
            const res = await axios.post(
                `${NODE_BASE_URL}${endpoint}`, { search_data: searchText, doctor_id: doctorId }
            );
            setPatients(res.data.patients || []);
        } catch (error) {
            message.error("Failed to search patients");
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!doctorName) {
            Swal.fire({
                icon: "error",
                title: "Access Denied",
                text: "Please login as a doctor to access this page",
            });
            navigate("/");
            return;
        }
        fetchAssignedPatients();
    }, []);

    useEffect(() => {
        let data = patients;
        if (searchText) {
            data = data.filter(
                (p) =>
                    p.patient_id?.toString().includes(searchText) ||
                    p.first_name?.toLowerCase().includes(searchText.toLowerCase()) ||
                    p.last_name?.toLowerCase().includes(searchText.toLowerCase())
            );
        }
        setFilteredPatients(data);
        setCurrentPage(1);
    }, [patients, searchText]);

    const [ipOpFilter, setIpOpFilter] = useState("ALL");

    const getFilteredRecords = () => {
        let list = filteredPatients;
        if (ipOpFilter === "OP") {
            list = list.filter(p => p.visit_id && p.visit_id.toUpperCase().startsWith("OP"));
        } else if (ipOpFilter === "IP") {
            list = list.filter(p => p.visit_id && p.visit_id.toUpperCase().startsWith("IP"));
        }
        return list;
    };

    const activeRecordsList = getFilteredRecords();
    const indexOfLastRecord = currentPage * pageSize;
    const indexOfFirstRecord = indexOfLastRecord - pageSize;
    const currentRecords = activeRecordsList.slice(
        indexOfFirstRecord,
        indexOfLastRecord
    );
    const totalPages = Math.ceil(activeRecordsList.length / pageSize) || 1;

    const handleIpOpFilterChange = (e) => {
        setIpOpFilter(e.target.value);
        setCurrentPage(1);
    };

    const handleOpenPrescription = (patientId, visitId) => {
        navigate(`/Doctor/prescription_entry/${patientId}/${visitId}`);
    };

    const handleOpenVitals = (patientId, visitId) => {
        navigate(`/Doctor/visit_vitals_entry/${patientId}/${visitId}`);
    };

    if (loading) {
        return (
            <div
                style={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    height: "100vh",
                }}
            >
                <Spin size="large" />
            </div>
        );
    }

    return (
        <div className="container">
            <h3
                style={{
                    textAlign: "center",
                    marginBottom: "10px",
                    color: "#1f1f1fff",
                    marginTop: "10px",
                }}
            >
                {showAllPatients ? "ALL PATIENTS" : `MY PATIENTS - ${doctorName}`}
            </h3>

            <Row gutter={[16, 16]} style={{ marginBottom: "20px", alignItems: "center" }}>
                <Col xs={24} sm={24} md={8} lg={8}>
                    <Input.Group compact>
                        <Input
                            style={{ width: "70%" }}
                            placeholder="Search by Patient ID/Name"
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            allowClear
                        />
                        <Button type="primary" onClick={handleSearch}>
                            <IoSearchSharp /> Search
                        </Button>
                    </Input.Group>
                </Col>

                <Col xs={24} sm={24} md={8} lg={8} style={{ textAlign: "center" }}>
                    <Radio.Group
                        value={ipOpFilter}
                        onChange={handleIpOpFilterChange}
                        optionType="button"
                        buttonStyle="solid"
                    >
                        <Radio.Button value="ALL" style={{ fontWeight: "600" }}>All Patients</Radio.Button>
                        <Radio.Button value="OP" style={{ fontWeight: "600" }}>OP Only</Radio.Button>
                        <Radio.Button value="IP" style={{ fontWeight: "600" }}>IP Only</Radio.Button>
                    </Radio.Group>
                </Col>

                <Col xs={24} sm={24} md={8} lg={8} style={{ textAlign: "right", display: "flex", justifyContent: "flex-end", alignItems: "center", gap: "15px" }}>
                    <Checkbox
                        checked={showAllPatients}
                        onChange={handleCheckboxChange}
                        style={{ fontWeight: "bold" }}
                    >
                        Show All
                    </Checkbox>
                    <Button
                        type="primary"
                        onClick={() => {
                            setSearchText("");
                            setIpOpFilter("ALL");
                            fetchAssignedPatients();
                        }}
                    >
                        <RiResetRightLine /> Refresh
                    </Button>
                </Col>
            </Row>

            <Table striped bordered hover responsive size="sm">
                <thead>
                    <tr
                        style={{
                            backgroundColor: "#2737439c",
                            color: "#F9F9F9",
                            fontWeight: "bold",
                        }}
                    >
                        <th
                            style={{
                                backgroundColor: "#2737439c",
                                color: "#F9F9F9",
                                fontWeight: "bold",
                            }}
                        >
                            Sl
                        </th>
                        <th
                            style={{
                                backgroundColor: "#2737439c",
                                color: "#F9F9F9",
                                fontWeight: "bold",
                            }}
                        >
                            Patient ID
                        </th>
                        <th
                            style={{
                                backgroundColor: "#2737439c",
                                color: "#F9F9F9",
                                fontWeight: "bold",
                            }}
                        >
                            Visit ID
                        </th>
                        <th
                            style={{
                                backgroundColor: "#2737439c",
                                color: "#F9F9F9",
                                fontWeight: "bold",
                            }}
                        >
                            Name
                        </th>
                        <th
                            style={{
                                backgroundColor: "#2737439c",
                                color: "#F9F9F9",
                                fontWeight: "bold",
                            }}
                        >
                            Age/Gender
                        </th>
                        <th
                            style={{
                                backgroundColor: "#2737439c",
                                color: "#F9F9F9",
                                fontWeight: "bold",
                            }}
                        >
                            Phone
                        </th>
                        <th
                            style={{
                                backgroundColor: "#2737439c",
                                color: "#F9F9F9",
                                fontWeight: "bold",
                            }}
                        >
                            Visit Date
                        </th>
                        <th
                            style={{
                                backgroundColor: "#2737439c",
                                color: "#F9F9F9",
                                fontWeight: "bold",
                            }}
                        >
                            Doctor Name
                        </th>
                        <th
                            style={{
                                backgroundColor: "#2737439c",
                                color: "#F9F9F9",
                                fontWeight: "bold",
                            }}
                        >
                            Status
                        </th>
                        <th
                            style={{
                                backgroundColor: "#2737439c",
                                color: "#F9F9F9",
                                fontWeight: "bold",
                            }}
                        >
                            Action
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {currentRecords.length === 0 ? (
                        <tr>
                            <td colSpan="9" style={{ textAlign: "center", padding: "20px" }}>
                                No patients assigned
                            </td>
                        </tr>
                    ) : (
                        currentRecords.map((record, index) => (
                            <tr key={record.visit_id}>
                                <td>{indexOfFirstRecord + index + 1}</td>
                                <td>{record.patient_id}</td>
                                <td>{record.visit_id}</td>
                                <td>
                                    {`${record.title || ""} ${record.first_name || ""} ${record.last_name || ""
                                        }`.trim()}
                                </td>
                                <td>
                                    {record.age || "N/A"} / {record.gender || "N/A"}
                                </td>
                                <td>{record.mobile_number}</td>
                                <td>{moment(record.created_at).format("DD-MM-YYYY")}</td>
                                <td>{record.doctor_name}</td>
                                <td>
                                    {record.prescription_status === "completed" ? (
                                        <Tag color="green">Completed</Tag>
                                    ) : (
                                        <Tag color="orange">Pending</Tag>
                                    )}
                                </td>
                                <td>
                                    <div style={{ textAlign: "center", display: "flex", justifyContent: "center", gap: "8px" }}>
                                        <Button
                                            size="small"
                                            style={{ backgroundColor: "#050098ff", color: "white" }}
                                            onClick={() =>
                                                handleOpenPrescription(record.patient_id, record.visit_id)
                                            }
                                        >
                                            <EyeOutlined />
                                            {record.prescription_status === "completed"
                                                ? "View"
                                                : "Enter"}
                                        </Button>
                                        {/* <Button
                                            size="small"
                                            style={{ backgroundColor: "#0d6e8a", color: "white" }}
                                            onClick={() =>
                                                handleOpenVitals(record.patient_id, record.visit_id)
                                            }
                                        >
                                            <HeartOutlined /> Vitals
                                        </Button> */}
                                    </div>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </Table>

            <div
                style={{
                    display: "flex",
                    justifyContent: "center",
                    marginTop: "10px",
                    float: "right",
                }}
            >
                <Button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((p) => p - 1)}
                >
                    Prev
                </Button>
                <span style={{ margin: "0 10px", alignSelf: "center" }}>
                    Page {currentPage} of {totalPages}
                </span>
                <Button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage((p) => p + 1)}
                >
                    Next
                </Button>
            </div>
        </div>
    );
};

export default DoctorPatientList;
