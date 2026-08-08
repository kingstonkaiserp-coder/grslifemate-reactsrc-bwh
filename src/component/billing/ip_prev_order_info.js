import React, { useEffect, useState } from "react";
import { Input, Button, Modal, message, Row, Col, Badge, Spin  } from "antd"; // keeping AntD Input, Button, Modal, Badge
import Table from "react-bootstrap/Table"; // ✅ Bootstrap Table
import axios from "axios";
import moment from "moment"; // using moment for date formatting
import { BASE_URL, NODE_BASE_URL } from "../../App";
import { useNavigate } from "react-router-dom";
import { EyeOutlined } from "@ant-design/icons";
import { IoMdCloseCircle } from "react-icons/io";
import { IoSearchSharp } from "react-icons/io5";
import { RiResetRightLine } from "react-icons/ri";

import { useParams } from "react-router-dom";


const OpenVisit = () => {

  const navigate = useNavigate();
  const { patient_id } = useParams();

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

  

  useEffect(() => {
    fetchOpenVisits();
  }, []);

  // Fetch patients
  const fetchOpenVisits = async () => {
    try {
      setOpenPatients([]);  
      setLoading(true);
      const res = await axios.post(NODE_BASE_URL + "/bill_patient/ipPrevOrderInfo",{
         patient_id: patient_id
      });
      setOpenPatients(res.data.data || []);
      setOpenCount(res.data.open_ip_count || []);
    } catch (error) {
      message.error("Failed to load open visits");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let data = openPatients;

    if (searchText) {
      data = data.filter(
        (p) =>
          p.service_group_name?.toString().includes(searchText) ||
          p.act_description?.toLowerCase().includes(searchText.toLowerCase())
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
      >
        PREVIOUS OP ORDER FOR PATIENT ID: {patient_id}
      </h3>

      <Row gutter={[16, 16]} style={{ marginBottom: "20px" }}>
        <Col xs={16} sm={18} md={10} lg={8} xl={8}>
            <Input.Group compact>
            <Input
                style={{ width: '70%' }}
                placeholder="Search by Patient ID/Name"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                //onPressEnter={searchvalue}
                allowClear
            />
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
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold" }}>Sl No</th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold" }}>Charge Id</th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold" }}>Visit Id</th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold" }}>Bill Id</th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold" }}>Service Group</th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold" }}>Act Description</th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold" }}>Order Date/Time</th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold" }}>Status</th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold" }}>Created By</th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold" }}>Rate</th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold" }}>Qty</th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold" }}>Total</th>
          </tr>
        </thead>
        <tbody>
          {currentRecords.map((record, index) => (
            <tr key={record.visit_id}>
              <td>{index + 1}</td>
              <td>{record.charge_id}</td>
              <td>{record.visit_id}</td>
              <td>{record.bill_no}</td>
              <td>{record.service_group_name}</td>
              <td>{record.act_description}</td>
              <td>{`${record.order_date} / ${record.order_time}`}</td>
              <td>{record.status}</td>
              <td>{record.created_by}</td>
              <td>{record.act_rate}</td>
              <td>{record.act_quantity}</td>
              <td>{record.amount}</td>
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
    </div>
  );
};

export default OpenVisit;
