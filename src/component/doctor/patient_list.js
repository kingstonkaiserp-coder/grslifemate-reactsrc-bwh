import React, { useEffect, useState } from "react";
import { AutoComplete, Input, Button, Modal, message, Row, Col, Spin, Tag, Radio } from "antd";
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
    const [searchOptions, setSearchOptions] = useState([]);
    const [dropdownLoading, setDropdownLoading] = useState(false);
    const [filteredPatients, setFilteredPatients] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize] = useState(15);
    const [selectedPatient, setSelectedPatient] = useState(null); // New state for showing patient details
    const [detailsModalVisible, setDetailsModalVisible] = useState(false); // New state for details modal

    const doctorId = localStorage.getItem("emp_id");
    const doctorName = localStorage.getItem("name");

    // const doctorId = 'SuperUser';
    // const doctorName = 'SuperUser';

    // Fetch assigned patients
    const fetchAssignedPatients = async () => {
        try {
            setLoading(true);
            const res = await axios.get(`${NODE_BASE_URL}/doctor/assigned_patients_all/${doctorName}`);
            setPatients(res.data.patients || []);
        } catch (error) {
            message.error("Failed to load assigned patients");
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

    const fetchPatientSearchOptions = async (query, setTableResults = false) => {
        const searchValue = query?.toString().trim();

        if (!searchValue) {
            setSearchOptions([]);
            if (!setTableResults) return;
            setFilteredPatients(patients);
            return;
        }

        setDropdownLoading(true);
        try {
            const res = await axios.post(`${NODE_BASE_URL}/doctor/search_patients_visit/search_patients_visit`, {
                doctor_id: doctorName,
                query: searchValue
            }, {
            });
            console.log("rows length =", res.length);

            const results = res.data.patients || [];
            const options = results.map((patient) => ({
                value: `${patient.patient_id}|${patient.visit_id}`,
                label: `${patient.patient_id} - ${patient.first_name || ""} ${patient.last_name || ""}`.trim(),
                patient,
            }));

            setSearchOptions(options);

            if (setTableResults) {
                setFilteredPatients(results);
                setCurrentPage(1);
            }
        } catch (error) {
            console.error("Search API error:", error);
            message.error("Unable to fetch patient suggestions");
        } finally {
            setDropdownLoading(false);
        }
    };

    const [ipOpFilter, setIpOpFilter] = useState("ALL");

    useEffect(() => {
        setFilteredPatients(patients);
    }, [patients]);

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
                ALL PATIENTS
            </h3>

            <Row gutter={[16, 16]} style={{ marginBottom: "20px", alignItems: "center" }}>
                <Col xs={24} sm={24} md={10} lg={10}>
                    <Input.Group compact>
                        <AutoComplete
                            style={{ width: "80%" }}
                            value={searchText}
                            options={searchOptions}
                            onSearch={(value) => {
                                setSearchText(value);
                                if (value) {
                                    fetchPatientSearchOptions(value);
                                } else {
                                    setSearchOptions([]);
                                }
                            }}
                            onSelect={(value) => {
                                const selected = searchOptions.find((option) => option.value === value);
                                if (selected) {
                                    setSearchText(selected.label);
                                    setFilteredPatients([selected.patient]);
                                    setCurrentPage(1);
                                    setSearchOptions([]);
                                }
                            }}
                            onChange={(value) => {
                                setSearchText(value);
                            }}
                            placeholder="Search by Patient ID, Mobile or Name"
                            notFoundContent={dropdownLoading ? <Spin size="small" /> : null}
                        />
                        <Button
                            type="primary"
                            onClick={() => fetchPatientSearchOptions(searchText, true)}
                        >
                            <IoSearchSharp /> Search
                        </Button>
                    </Input.Group>
                </Col>

                <Col xs={24} sm={24} md={9} lg={9} style={{ textAlign: "center" }}>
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

                <Col xs={24} sm={24} md={5} lg={5} style={{ textAlign: "right" }}>
                    <Button
                        type="primary"
                        onClick={() => {
                            setSearchText("");
                            setSearchOptions([]);
                            setIpOpFilter("ALL");
                            setFilteredPatients(patients);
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
                                    <div style={{ textAlign: "center", display: "flex", gap: "5px", justifyContent: "center" }}>
                                        <Button
                                            size="small"
                                            style={{ backgroundColor: "#1890ff", color: "white" }}
                                            onClick={() => {
                                                setSelectedPatient(record);
                                                setDetailsModalVisible(true);
                                            }}
                                            title="View Patient Details"
                                        >
                                            <UserOutlined />
                                            Details
                                        </Button>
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

            {/* Patient Details Modal */}
            <Modal
                title="Patient Details"
                visible={detailsModalVisible}
                onCancel={() => setDetailsModalVisible(false)}
                footer={[
                    <Button key="close" onClick={() => setDetailsModalVisible(false)}>
                        Close
                    </Button>,
                ]}
                width={600}
            >
                {selectedPatient && (
                    <div style={{ padding: "10px 0" }}>
                        <Row gutter={[16, 16]}>
                            <Col xs={24} sm={12}>
                                <p>
                                    <strong>Patient ID:</strong> {selectedPatient.patient_id}
                                </p>
                                <p>
                                    <strong>Name:</strong>{" "}
                                    {`${selectedPatient.title || ""} ${selectedPatient.first_name || ""} ${selectedPatient.last_name || ""
                                        }`.trim()}
                                </p>
                                <p>
                                    <strong>Age:</strong> {selectedPatient.age || "N/A"}
                                </p>
                                <p>
                                    <strong>Gender:</strong> {selectedPatient.gender || "N/A"}
                                </p>
                            </Col>
                            <Col xs={24} sm={12}>
                                <p>
                                    <strong>Mobile:</strong> {selectedPatient.mobile_number || "N/A"}
                                </p>
                                <p>
                                    <strong>Email:</strong> {selectedPatient.email_id || "N/A"}
                                </p>
                                <p>
                                    <strong>Visit ID:</strong> {selectedPatient.visit_id}
                                </p>
                                <p>
                                    <strong>Visit Date:</strong>{" "}
                                    {moment(selectedPatient.created_at).format("DD-MM-YYYY HH:mm")}
                                </p>
                            </Col>
                            <Col xs={24}>
                                <p>
                                    <strong>Status:</strong>{" "}
                                    {selectedPatient.prescription_status === "completed" ? (
                                        <Tag color="green">Completed</Tag>
                                    ) : (
                                        <Tag color="orange">Pending</Tag>
                                    )}
                                </p>
                            </Col>
                        </Row>
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default DoctorPatientList;
