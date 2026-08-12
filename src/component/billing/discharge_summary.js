import React, { useEffect, useState } from "react";
import { Input, Button, Modal, message, Row, Col, Badge, Spin  } from "antd"; // keeping AntD Input, Button, Modal, Badge
import Table from "react-bootstrap/Table"; // ✅ Bootstrap Table
import axios from "axios";
import moment from "moment"; // using moment for date formatting
import { BASE_URL, NODE_BASE_URL, PUBLIC_URL } from "../../App";
import { useNavigate } from "react-router-dom";
import { EyeOutlined } from "@ant-design/icons";
import { IoMdCloseCircle } from "react-icons/io";
import { IoSearchSharp } from "react-icons/io5";
import { RiResetRightLine } from "react-icons/ri";

const OpenVisit = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [openPatients, setOpenPatients] = useState([]);
  const [openCount, setOpenCount] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [appointment, setAppointment] = useState(null);
  const [filteredPatients, setFilteredPatients] = useState([]);
  const [filterPlan, setFilterPlan] = useState("");

    const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(15);

  // Fetch patients
  const fetchOpenVisits = async () => {
    try {
      setLoading(true);
      const res = await axios.get(NODE_BASE_URL + "/bill_patient/discharge_summary_new");
      setOpenPatients(res.data.closed_patient);
    } catch (error) {
      message.error("Failed to load open visits");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOpenVisits();
  }, []);

  useEffect(() => {
    let data = openPatients;

    if (searchText) {
      data = data.filter(
        (p) =>
          p.patient_id?.toString().includes(searchText) ||
          p.first_name?.toLowerCase().includes(searchText.toLowerCase())
      );
    }

    if (filterPlan) {
      data = data.filter((p) => p.plan === filterPlan);
    }
    setFilteredPatients(data);
    setCurrentPage(1);
  }, [openPatients, searchText, filterPlan]);


    const indexOfLastRecord = currentPage * pageSize;
  const indexOfFirstRecord = indexOfLastRecord - pageSize;
  const currentRecords = filteredPatients.slice(
    indexOfFirstRecord,
    indexOfLastRecord
  );
  const totalPages = Math.ceil(filteredPatients.length / pageSize);

  // Menu Time Restriction
  const handleMenuClick = (event) => {
    event.preventDefault();
    const now = new Date();
    const hour = now.getHours();
    const minute = now.getMinutes();

    const isNight = hour >= 21;
    const isMorning = hour < 9 || (hour === 9 && minute <= 30);

    if (isNight || isMorning) {
      axios
        .get(BASE_URL +"/menushow_data_get")
        .then((res) => {
          console.log("Menu unlocked", res.data);
        })
        .catch(() => {
          //message.warning("Day Billing Open and Close Entry Menu Unlocked");
          alert("Day Billing Open and Close Entry Menu Unlocked");
        });
    } else {
      //message.error("This menu is available only from 9:00 PM to 9:30 AM.");
        alert("This menu is available only from 9:00 PM to 9:30 AM.");
    }
  };

  
  const handleChange = (e) => {
    const value = e.target.value;
    if (value) {
      if (value === '/Billing/discharge_summary') {
        navigate(value);
      } else {
        const prependedValue = value.startsWith('/grslmtrinity/public') || value.startsWith(PUBLIC_URL) ? value : PUBLIC_URL + value;
        window.open(prependedValue, "_blank"); // open in new tab (like target="_blank")
      // OR use window.location.href = value; for same tab
      }
    }
  };

  if (loading) {
      return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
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
      >GENERATE DISCHARGE SUMMARY</h3>

      <Row gutter={[16, 16]} style={{ marginBottom: "20px" }}>
        <Col xs={16} sm={18} md={10} lg={8} xl={8}>
            <Input.Group compact>
            <Input
                style={{ width: '70%' }}
                placeholder="Search by Patient ID/Name"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                // onPressEnter={searchvalue}
                allowClear
            />
            {/* <Button type="primary" onClick={searchvalue}>
                <IoSearchSharp /> Search
            </Button> */}
            </Input.Group>
        </Col>

        <Col xs={8} sm={6} md={14} lg={16} xl={16} style={{ textAlign: "right" }}>
            <Button
            type="primary"
            onClick={() => {
                setSearchText("");
                fetchOpenVisits();
            }}
            >
            <RiResetRightLine /> Refresh
            </Button>
        </Col>
        </Row>


      {/* ✅ Bootstrap Table */}
      <Table striped bordered hover responsive size="sm">
        <thead>
          <tr style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold" }}>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold" }}>Sl</th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold" }}>Patient ID</th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold" }}>Visit ID</th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold" }}>Name</th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold" }}>Rate Plan</th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold" }}>Phone</th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold" }}>Admission</th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold" }}>Discharge</th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold" }}>Action</th>
          </tr>
        </thead>
        <tbody>
          {currentRecords.map((record, index) => (
            <tr key={record.visit_id}>
              <td>{index + 1}</td>
              <td>{record.patient_id}</td>
              <td>{record.visit_id}</td>
              <td>{`${record.title || ""} ${record.first_name || ""} ${record.last_name || ""}`.trim()}</td>
              <td>{record.plan}</td>
              <td>{record.mobile_number}</td>
              <td>{record.admission_date ? moment(record.admission_date).format("DD-MM-YYYY") : ''}</td>
              <td>{record.discharge_date ? moment(record.discharge_date).format("DD-MM-YYYY") : ''}</td>
              <td>
                <select className="form-select form-select-sm" onChange={handleChange}>
                    <option value="">SELECT</option>
                    <option value={`/Billing/discharge_summary`}>
                        Generate Summary
                    </option>
                    <option value={`/discharge_summary_form/${record.patient_id}/${record.visit_id}`}>
                        Discharge Summary
                    </option>
                    <option value={`/death_summary_form/${record.patient_id}/${record.visit_id}`}>
                        Death Summary
                    </option>
                </select>
              </td>
            </tr>
          ))}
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

      <Modal
        title="Appointment"
        open={showModal}
        footer={[
          <Button key="close" onClick={() => setShowModal(false)}>
            Close
          </Button>,
        ]}
        onCancel={() => setShowModal(false)}
      >
        {appointment && (
          <div>
            <p>
              <b>Appointment Date:</b> {appointment.appointment?.app_date}
            </p>
            <p>
              <b>Appointment SL:</b> {appointment.appointment?.app_sl}
            </p>
            <p>
              <b>Patient:</b> {appointment.patient?.out_p_name}
            </p>
            <p>
              <b>Phone:</b> {appointment.patient?.out_p_phone}
            </p>
            <p>
              <b>Age:</b> {appointment.patient?.out_p_age}
            </p>
            <p>
              <b>Doctor:</b> {appointment.doctor?.doc_name}
            </p>
            <p>
              <b>Doctor Phone:</b> {appointment.doctor?.doc_phone}
            </p>
            <p>
              <b>Status:</b> {appointment.appointment?.app_status}
            </p>
            <p>
              <b>Note:</b> {appointment.appointment?.app_message}
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default OpenVisit;
