import React, { useEffect, useState } from "react";
import { Input, Button, Modal, message, Row, Col, Spin } from "antd";
import Table from "react-bootstrap/Table";
import axios from "axios";
import moment from "moment";
import { BASE_URL, NODE_BASE_URL, PUBLIC_URL } from "../../App";
import { useNavigate } from "react-router-dom";
import { RiResetRightLine } from "react-icons/ri";

const OpenVisit = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [openPatients, setOpenPatients] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [filteredPatients, setFilteredPatients] = useState([]);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);

  // Fetch patients
  const fetchOpenVisits = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        NODE_BASE_URL + "/bill_patient/cancelled_patient_new"
      );
      setOpenPatients(res.data.closed_patient || []);
    } catch (error) {
      message.error("Failed to load closed visits");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOpenVisits();
  }, []);

  // Filter + Search
  useEffect(() => {
    let data = openPatients;

    if (searchText) {
      data = data.filter(
        (p) =>
          p.patient_id?.toString().includes(searchText) ||
          p.first_name?.toLowerCase().includes(searchText.toLowerCase())
      );
    }

    // Apply sorting
    if (sortConfig.key) {
      data.sort((a, b) => {
        let aVal = a[sortConfig.key] || "";
        let bVal = b[sortConfig.key] || "";

        // numeric comparison if possible
        if (!isNaN(aVal) && !isNaN(bVal)) {
          aVal = Number(aVal);
          bVal = Number(bVal);
        }

        if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === "asc" ? 1 : -1;
        return 0;
      });
    }

    setFilteredPatients(data);
    setCurrentPage(1);
  }, [openPatients, searchText, sortConfig]);

   const indexOfLastRecord = currentPage * pageSize;
  const indexOfFirstRecord = indexOfLastRecord - pageSize;
  const currentRecords = filteredPatients.slice(indexOfFirstRecord,indexOfLastRecord);
  const totalPages = Math.ceil(filteredPatients.length / pageSize);

  // Sorting
  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const sortArrow = (key) => {
    if (sortConfig.key !== key) return "⇅";
    return sortConfig.direction === "asc" ? "↑" : "↓";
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
      <h3 style={{ textAlign: "center", margin: "10px 0", color: "#1f1f1fff" }}>
        CANCELLED PATIENT
      </h3>

      {/* 🔍 Search + Refresh */}
      <Row gutter={[16, 16]} style={{ marginBottom: "20px" }}>
        <Col xs={16} sm={18} md={10} lg={8} xl={8}>
          <Input
            placeholder="Search by Patient ID/Name"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            allowClear
          />
        </Col>
        <Col
          xs={8}
          sm={6}
          md={14}
          lg={16}
          xl={16}
          style={{ textAlign: "right" }}
        >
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

      {/* ✅ Bootstrap Table with Sorting */}
      <Table striped bordered hover responsive size="sm">
        <thead>
          <tr
            style={{
              backgroundColor: "#2737439c",
              color: "#F9F9F9",
              fontWeight: "bold",
              cursor: "pointer",
            }}
          >
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold", cursor: "pointer",}} onClick={() => handleSort("sl")}>Sl {sortArrow("sl")}</th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold", cursor: "pointer",}} onClick={() => handleSort("patient_id")}>
              Patient ID {sortArrow("patient_id")}
            </th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold", cursor: "pointer",}} onClick={() => handleSort("visit_id")}>
              Visit ID {sortArrow("visit_id")}
            </th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold", cursor: "pointer",}} onClick={() => handleSort("first_name")}>
              Name {sortArrow("first_name")}
            </th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold", cursor: "pointer",}} onClick={() => handleSort("mobile_number")}>
              Phone {sortArrow("mobile_number")}
            </th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold", cursor: "pointer",}} onClick={() => handleSort("consulting_date")}>
              Date {sortArrow("consulting_date")}
            </th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold", cursor: "pointer",}} onClick={() => handleSort("bill_id")}>Bill Id {sortArrow("bill_id")}</th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold", cursor: "pointer",}} onClick={() => handleSort("total")}>
              bill {sortArrow("total")}
            </th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold", cursor: "pointer",}} onClick={() => handleSort("paid")}>Paid {sortArrow("paid")}</th>
            <th style={{ backgroundColor: "#2737439c", color: "#F9F9F9", fontWeight: "bold", cursor: "pointer",}}>Action</th>
          </tr>
        </thead>
        <tbody>
          {currentRecords.map((record, index) => (
            <tr key={record.visit_id}>
              <td>{indexOfFirstRecord + index + 1}</td>
              <td><span style={{ color: 'green' }}>{record.patient_id}</span></td>
              <td>{record.visit_id}</td>
              <td>{`${record.title || ""} ${record.first_name || ""} ${
                record.last_name || ""
              }`.trim()}</td>
              <td>{record.mobile_number}</td>
              <td>{ record.consulting_date ? moment(record.consulting_date).format("DD-MM-YYYY") : ""}</td>
              <td>
                {/* <a href="{{url('detail_bill_print/'.$open->patient_id.'/'.$open->bill_id)}}" target="_blank" style="color: red;" >{{record.bill_id }}</a> */}
                <a href={`${PUBLIC_URL}/detail_bill_print/${record.patient_id}/${record.bill_id}`} target="_blank" style={{ color: 'red' }} >
                {record.bill_id}</a>
              </td>
              <td>{record.total}</td>
              <td>{record.paid}</td>
              <td>
                <div style={{ textAlign: "center" }}>
                  {/* <button className="show btn btn-sm btn-primary">
                    <a
                      href={`bill_patient/${record.patient_id}/${record.bill_id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: "white", textDecoration: "none" }}
                      >
                       All Bill
                    </a>
                  </button> */}
                   <Button
                      type="primary"
                      style={{ marginLeft: "5px" }}
                      onClick={() =>
                        navigate(
                          `/Billing/Bill_items/${record.patient_id}/${record.bill_id}/${record.visit_id}`
                        )
                      }
                    >
                      All Bill
                    </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      {/* Pagination */}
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
