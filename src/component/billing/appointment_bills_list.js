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
import Swal from "sweetalert2";
import { set } from "react-hook-form";
import { useParams } from "react-router-dom";

const OpenVisit = () => {
  const navigate = useNavigate();
    const { patient_id, visit_id } = useParams();

  const [loading, setLoading] = useState(false);
  const [openPatients, setOpenPatients] = useState([]);
  const [openCount, setOpenCount] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [appointment, setAppointment] = useState(null);
  const [filteredPatients, setFilteredPatients] = useState([]);
  const [filterPlan, setFilterPlan] = useState("");

  const [selectedBills, setSelectedBills] = useState([]);

    const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(15);

  // Fetch patients
  const fetchOpenVisits = async () => {
    try {
      setLoading(true);

      const data = {
        patient_id: patient_id,
        visit_id: visit_id,
      }

      const res = await axios.post(NODE_BASE_URL + "/bill_patient/patientBillsListNew",data);
      setOpenPatients(res.data.open_patients || []);
      setOpenCount(res.data.open_ip_count || []);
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


  const searchvalue = () => {
setLoading(true);
    axios.post(NODE_BASE_URL + "/bill_patient/open_visit_ip_submit", {
      searchText: searchText,
    }).then((res) => {
      setOpenPatients(res.data.open_patient[0] || []);
    }).catch((err) => {
      message.error("Search failed");
    }).finally(() => {
      setLoading(false);
    });
  }

   let t_bill = 0;
    let t_paid = 0;
    let c_total = 0;
    let t_refund = 0;
    let discount = 0;

    currentRecords.forEach((record) => {
        t_bill += Number(record.total) || 0;
        t_paid += Number(record.paid) || 0;
        discount += Number(record.discount) || 0;
        c_total += Number(record.credit) || 0;
        t_refund += Number(record.refund) || 0;
    });

    const handleCheckboxChange = (billId, visitId) => {
    const key = `${billId}/${visitId}`;
        setSelectedBills((prev) =>
            prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key]
        );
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
      >
        2504879-JERINA (IP6158)
      </h3>

      <Row gutter={[16, 16]} style={{ marginBottom: "20px" }}>
        <Col xs={16} sm={18} md={10} lg={8} xl={8}>
            <Input.Group compact>
            <Input
                style={{ width: '70%' }}
                placeholder="Search by Patient ID/Name"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                onPressEnter={searchvalue}
                allowClear
            />
            <Button type="primary" onClick={searchvalue}>
                <IoSearchSharp /> Search
            </Button>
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

      <Table striped bordered hover responsive size="sm">
        <thead>
            <tr style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold" }}>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold" }}>Sl</th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold" }}>Bill Id</th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold" }}>Visit Id</th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold" }}>Patient Name</th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold" }}>Open Date</th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold" }}>Closed Date</th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold" }}>Status</th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold" }}>Created By</th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold" }} align="right">Bill Amount</th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold" }} align="right">Credit</th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold" }} align="right">Discount</th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold" }} align="right">Refund</th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold" }} align="right">Paid</th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold" }} align="right">Balance</th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold" }}>Action</th>
            </tr>
        </thead>
        <tbody>
            {currentRecords.length > 0 ? (
                currentRecords.map((record, index) => (
                <tr key={record.bill_id}>
                    <td>{index + 1}</td>
                    <td>
                    <a
                        href={`${PUBLIC_URL}/detail_bill_print/${record.patient_id}/${record.bill_id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: "red" }}
                    >
                        {record.bill_id}
                    </a>
                    </td>
                    <td>{record.visit_id}</td>
                    <td>{`${record.title || ""} ${record.first_name || ""}`}</td>
                    <td>{moment(record.consulting_date).format("DD-MM-YYYY")}</td>
                    <td>
                    {record.updated_at
                        ? moment(record.updated_at).format("DD-MM-YYYY")
                        : moment(record.consulting_date).format("DD-MM-YYYY")}
                    </td>
                    <td style={{ color: record.status === "pending" ? "green" : "red" }}>
                    {record.status}
                    </td>
                    <td>{record.created_by}</td>
                    <td align="right">{Number(record.total).toLocaleString()}</td>
                    <td align="right">{Number(record.credit).toLocaleString()}</td>
                    <td align="right">{Number(record.discount).toLocaleString()}</td>
                    <td align="right">{Number(record.refund).toLocaleString()}</td>
                    <td align="right">{Number(record.paid).toLocaleString()}</td>
                    <td align="right">{Number(record.total - record.paid).toLocaleString()}</td>
                    <td align="center">
                    <input
                        type="checkbox"
                        checked={selectedBills.includes(`${record.bill_id}/${record.visit_id}`)}
                        onChange={() =>
                           handleCheckboxChange(record.bill_id, record.visit_id)
                        }
                    />
                    </td>
                </tr>
                ))
            ) : (
                <tr>
                <td colSpan="15" align="center">
                    No Data Available
                </td>
                </tr>
            )}

            {/* Totals row */}
            {currentRecords.length > 0 && (
                <tr style={{ fontWeight: "bold", backgroundColor: "#f5f5f5" }}>
                <td colSpan="8" align="center">Total</td>
                <td align="right">{t_bill.toLocaleString()}</td>
                <td align="right">{c_total.toLocaleString()}</td>
                <td align="right">{discount.toLocaleString()}</td>
                <td align="right">{t_refund.toLocaleString()}</td>
                <td align="right">{t_paid.toLocaleString()}</td>
                <td align="right">{(t_bill - t_paid).toLocaleString()}</td>
                <td align="center">
                    <Button
                    //type="success"
                    target="_blank"
                    style={{ backgroundColor: "#28a745", color: "white" }}
                    onClick={() => {
                        if (selectedBills.length === 0) {
                            Swal.fire("Warning", "Please select at least one bill.", "warning");
                            return;
                        }

                        setLoading(true);

                        axios.post(BASE_URL + "/ip_visit_bills_print_new", {
                        patient_id: currentRecords[0].patient_id,
                        select_bills: selectedBills,
                        name: localStorage.getItem("name"),
                        })
                        .then((response) => {

                            if (response.data.success) {
                                const prependedUrl = response.data.url.startsWith('/grslmtrinity/public') || response.data.url.startsWith(PUBLIC_URL) ? response.data.url : PUBLIC_URL + response.data.url;
                                window.open(prependedUrl, "_blank");
                                setLoading(false);
                            } else {
                                message.error("Failed to generate PDF");
                                Swal.fire("Error", "Failed to generate PDF", "error");
                                setLoading(false);
                            }
                        })
                        .catch(() => {
                            message.error("Failed to submit bills");
                            Swal.fire("Error", "Failed to submit bills", "error");
                            setLoading(false);
                        });
                    }}
                    >
                    Submit
                    </Button>
                </td>
                </tr>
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
