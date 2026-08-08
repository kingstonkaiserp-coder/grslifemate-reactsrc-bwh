import React, { useEffect, useState } from "react";
import axios from "axios";
import { Modal, Container, Row, Col, Table, Button } from "react-bootstrap";
import { BASE_URL, PUBLIC_URL } from "../../App";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import bishopLogo from "../../images/bishop_logo.png";
import doctorLogo from "../../images/doctor.png";

const PharmacyBillModal = ({ show, onHide, data, handleInvoiceMedicines }) => {

  const [billDetails, setBillDetails] = useState(null);
  const [loading, setLoading] = useState(false);

  // useEffect(() => {

  //     axios.post(BASE_URL +'/invoice_normal_only_view',{ id: billData })
  //     .then((response) => {
  //         console.log("Invoice Data:", response.data);
  //     }
  //     ).catch((error) => {
  //         console.error("Error fetching invoice data:", error);
  //     });

  // }, [billData]);

  useEffect(() => {
    if (data?.invoice_no && show) {
      if (data.type == 1) {
        fetchBillData(data.invoice_no);
      } else {
        fetchEstimationBillData(data.invoice_no);
      }
    }

    console.log("Data:", data);

  }, [data, show]);

  const fetchBillData = async (invoice_no) => {
    try {
      setLoading(true);
      const response = await axios.post(BASE_URL + '/invoice_normal_only_view', {
        invoice_no,
      });
      console.log("Bill Data:", response.data);
      setBillDetails(response.data);
    } catch (error) {
      console.error("Error fetching bill data:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchEstimationBillData = async (invoice_no) => {
    try {
      setLoading(true);
      const response = await axios.post(BASE_URL + '/invoice_estimation_only_view', {
        invoice_no,
      });
      console.log("Estimation Bill Data:", response.data);
      setBillDetails(response.data);
    } catch (error) {
      console.error("Error fetching bill data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    if (!billDetails) return;

    const doc = new jsPDF();
    const cust = billDetails.cust?.[0] || {};
    const order = billDetails.order || {};
    const details = billDetails.details || [];
    const totalTax = billDetails.total_tax || [];
    const paymentMode = billDetails.payment_mode || [];

    // Left Logo (BWMH circle logo)
    const bishopImg = document.getElementById("pdf-bishop-logo") || bishopLogo;
    try {
      doc.addImage(bishopImg, "PNG", 18, 11, 14, 14);
    } catch (e) {
      console.error("Error adding bishop logo:", e);
    }

    // Right Logo (Caduceus medical logo)
    const doctorImg = document.getElementById("pdf-doctor-logo") || doctorLogo;
    try {
      doc.addImage(doctorImg, "PNG", 178, 11, 14, 14);
    } catch (e) {
      console.error("Error adding doctor logo:", e);
    }

    // Title / Header
    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);
    doc.text("BISHOP WALSH MEMORIAL HOSPITAL", 105, 17, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text("Thadagam, Coimbatore - 641108   Phone: 0422-2967607", 105, 22, { align: "center" });

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("PHARMACY", 105, 28, { align: "center" });

    doc.setLineWidth(0.5);
    doc.line(10, 33, 200, 33);

    // GSTIN & DL No
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text("GSTIN: unregistered", 10, 39);
    doc.text("DL No: TN/CBN/21/02715", 140, 39);

    doc.setLineWidth(0.2);
    doc.line(10, 43, 200, 43);

    // Patient & Bill Info Box
    doc.setFont("helvetica", "bold");
    doc.text(`Patient:`, 10, 49);
    doc.setFont("helvetica", "normal");
    doc.text(`${cust.name || ""}`, 30, 49);

    doc.setFont("helvetica", "bold");
    doc.text(`Bill No:`, 10, 55);
    doc.setFont("helvetica", "normal");
    doc.text(`${cust.invoice_no || ""}`, 30, 55);

    doc.setFont("helvetica", "bold");
    doc.text(`Patient No:`, 10, 61);
    doc.setFont("helvetica", "normal");
    doc.text(`${cust.customer_id || ""}`, 30, 61);

    doc.setFont("helvetica", "bold");
    doc.text(`Doctor:`, 110, 49);
    doc.setFont("helvetica", "normal");
    doc.text(`${cust.doctor_name || ""}`, 130, 49);

    doc.setFont("helvetica", "bold");
    doc.text(`Date:`, 110, 55);
    doc.setFont("helvetica", "normal");
    doc.text(`${cust.created_at || ""}`, 130, 55);

    doc.setFont("helvetica", "bold");
    doc.text(`Visit ID:`, 110, 61);
    doc.setFont("helvetica", "normal");
    doc.text(`${cust.patient_visit_id || ""}`, 130, 61);

    doc.line(10, 65, 200, 65);

    // Table of details
    const tableHeaders = [["#", "Particulars", "Mft", "Qty", "Batch", "Expiry", "Rate", "Amount"]];
    const tableBody = details.map((item, index) => [
      index + 1,
      item.name || "",
      item.mft || "-",
      item.quantity || "0",
      item.batch_details || "-",
      item.expiry || "-",
      parseFloat(item.medicine_rate || 0).toFixed(2),
      parseFloat(item.total_cost || 0).toFixed(2),
    ]);

    // Add totals to table body
    tableBody.push([
      { content: "Total", colSpan: 7, styles: { halign: "right", fontStyle: "bold" } },
      { content: parseFloat(order.total_cost || 0).toFixed(2), styles: { fontStyle: "bold" } }
    ]);
    tableBody.push([
      { content: "Round Off", colSpan: 7, styles: { halign: "right" } },
      { content: parseFloat(order.roundoff || 0).toFixed(2) }
    ]);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("Internal Billing Reference", 105, 73, { align: "center" });

    let yPos = 78;
    autoTable(doc, {
      startY: yPos,
      head: tableHeaders,
      body: tableBody,
      theme: "grid",
      headStyles: { fillColor: [176, 28, 1], textColor: [255, 255, 255] },
      columnStyles: {
        0: { cellWidth: 10 },
        1: { cellWidth: "auto" },
        2: { cellWidth: 20 },
        3: { cellWidth: 15, halign: "center" },
        4: { cellWidth: 25 },
        5: { cellWidth: 20 },
        6: { cellWidth: 20, halign: "right" },
        7: { cellWidth: 20, halign: "right" }
      },
      margin: { left: 10, right: 10 },
      styles: { fontSize: 9 }
    });

    yPos = doc.lastAutoTable.finalY + 10;

    // Check page overflow
    const checkPageBreak = (currentYPos, addAmount = 0) => {
      if (currentYPos + addAmount > 280) {
        doc.addPage();
        return 20;
      }
      return currentYPos;
    };

    // Payment Mode Info
    yPos = checkPageBreak(yPos, 15);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("Payment Info:", 10, yPos);
    yPos += 5;
    doc.setFont("helvetica", "normal");
    paymentMode.forEach(p => {
      yPos = checkPageBreak(yPos, 5);
      doc.text(`${p.payment_type} : ${parseFloat(p.amount).toFixed(2)} RS`, 10, yPos);
      yPos += 5;
    });

    yPos += 5;

    // Tax Info
    yPos = checkPageBreak(yPos, 15);
    doc.setFont("helvetica", "bold");
    doc.text("Tax Info:", 10, yPos);
    yPos += 5;
    doc.setFont("helvetica", "normal");
    totalTax.forEach(tax => {
      yPos = checkPageBreak(yPos, 5);
      const text = `GST @ ${tax.tax1}% : ${parseFloat(tax.t).toFixed(2)} RS  |  CGST @ ${(tax.tax1 / 2).toFixed(2)}% : ${(parseFloat(tax.t) / 2).toFixed(2)} RS  |  SGST @ ${(tax.tax1 / 2).toFixed(2)}% : ${(parseFloat(tax.t) / 2).toFixed(2)} RS`;
      doc.text(text, 10, yPos);
      yPos += 5;
    });

    // Save/Download PDF
    const filename = `Pharmacy_Bill_${cust.invoice_no || "Details"}.pdf`;
    doc.save(filename);
  };


  const medicines = [
    { id: 1, name: "AVIL INJ", mft: "AVENT", qty: 1, batch: "112125003", expiry: "Jun-2028", rate: 6.26, amount: 6.26 },
    { id: 2, name: "DISPOVAN 3ML", mft: "DISCO", qty: 1, batch: "521035N", expiry: "Apr-2030", rate: 9.50, amount: 9.50 },
    { id: 3, name: "NEEDLES 24G", mft: "BD", qty: 1, batch: "19533S", expiry: "Apr-2030", rate: 2.60, amount: 2.60 },
    { id: 4, name: "SCABOMA LOTION", mft: "GLAXO", qty: 1, batch: "46240055", expiry: "Jul-2026", rate: 79.50, amount: 79.50 },
    { id: 5, name: "ATARAX 25 15'S", mft: "TTK", qty: 5, batch: "E2500625", expiry: "Feb-2027", rate: 6.88, amount: 34.40 },
    { id: 6, name: "ALLEGRA -120", mft: "AVENT", qty: 5, batch: "5NG012", expiry: "Mar-2027", rate: 26.47, amount: 132.35 },
  ];

  const total = 264.61;
  const roundOff = 0.39;
  const bankTotal = 265.00;
  const cgst = 14.195;
  const sgst = 14.195;
  const gstTotal = 28.39;

  const css = `
  
  .info-box {
  
  font-size: 13px;
  line-height: 1.5;
}
.info-box strong {
  color: #333;
}

  `;

  return (
    <>
      <style>{css}</style>
      <Modal show={show} onHide={onHide} size="xl" centered>
        <Modal.Header closeButton>
          <Modal.Title>Pharmacy Bill</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Container style={{ fontFamily: "Arial, sans-serif", fontSize: "13px" }}>
            {/* Header */}
            <Row className="align-items-center mb-2">
              <Col xs={2} className="text-start">
                <img id="pdf-bishop-logo" src={bishopLogo} alt="Bishop Walsh Logo" style={{ width: "65px", height: "65px", objectFit: "contain" }} />
              </Col>
              <Col xs={8} className="text-center">
                <h4 style={{ fontWeight: "bold", margin: 0, textTransform: "uppercase", fontSize: "20px" }}>Bishop Walsh Memorial Hospital</h4>
                <div style={{ fontSize: "12px", marginTop: "2px", fontWeight: "normal" }}>
                  Thanneerpandal, Thadagam, Coimbatore - 641108
                </div>
                <div style={{ fontSize: "12px", fontWeight: "normal" }}>
                  PH No: 0422-2967607 | walshhospital@gmail.com
                </div>
                <h5 style={{ fontWeight: "bold", margin: "4px 0 0 0", fontSize: "15px", letterSpacing: "1px" }}>PHARMACY</h5>
              </Col>
              <Col xs={2} className="text-end">
                <img id="pdf-doctor-logo" src={doctorLogo} alt="Doctor Logo" style={{ width: "65px", height: "65px", objectFit: "contain" }} />
              </Col>
            </Row>

            <Row className="mb-1">
              <Col md={6}>
                {/* <div className="info-box p-2 border rounded"> */}
                <Row className="mb-1">
                  <Col xs={5}><strong>GSTIN</strong></Col>
                  <Col xs={7}>unregistered</Col>
                </Row>
                {/* </div> */}
              </Col>
              <Col md={6}>
                {/* <div className="info-box p-2 border rounded"> */}
                <Row className="mb-1">
                  <Col xs={5}><strong>DL No</strong></Col>
                  <Col xs={7}>TN/CBN/21/02715</Col>
                </Row>
                {/* </div> */}
              </Col>
            </Row>
            <hr />

            <Row className="mb-2">
              <Col md={6}>
                <div className="info-box p-1 border rounded">

                  <Row className="mb-1">
                    <Col xs={5}><strong>Patient</strong></Col>
                    <Col xs={7}>{billDetails?.cust?.[0]?.name}</Col>
                  </Row>
                  <Row className="mb-1">
                    <Col xs={5}><strong>Bill No</strong></Col>
                    <Col xs={7}>{billDetails?.cust?.[0]?.invoice_no}</Col>
                  </Row>
                  <Row>
                    <Col xs={5}><strong>Patient No</strong></Col>
                    <Col xs={7}>{billDetails?.cust?.[0]?.customer_id}</Col>
                  </Row>
                </div>
              </Col>

              <Col md={6}>
                <div className="info-box p-1 border rounded">
                  <Row className="mb-1">
                    <Col xs={5}><strong>Doctor</strong></Col>
                    <Col xs={7}>{billDetails?.cust?.[0]?.doctor_name}</Col>
                  </Row>
                  <Row className="mb-1">
                    <Col xs={5}><strong>Date</strong></Col>
                    <Col xs={7}>{billDetails?.cust?.[0]?.created_at}</Col>
                  </Row>
                  <Row>
                    <Col xs={5}><strong>Visit ID</strong></Col>
                    <Col xs={7}>{billDetails?.cust?.[0]?.patient_visit_id}</Col>
                  </Row>
                </div>
              </Col>
            </Row>


            {/* Table */}
            <div className="mt-3 fw-bold text-secondary text-center" style={{ fontSize: "18px" }}>Internal Billing Reference</div>
            <Table bordered size="sm" className="mt-1">
              <thead>
                <tr className="text-center">
                  <th>#</th>
                  <th>Particulars</th>
                  <th>Mft</th>
                  <th>Qty</th>
                  <th>Batch</th>
                  <th>Expiry</th>
                  <th>Rate</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {billDetails?.details?.map((item, index) => (
                  <tr key={item.id}>
                    <td className="text-center">{index + 1}</td>
                    <td>{item.name}</td>
                    <td>{item.mft || "-"}</td> {/* mft may not exist in API */}
                    <td className="text-center">{item.quantity}</td>
                    <td>{item.batch_details}</td>
                    <td>{item.expiry || "-"}</td> {/* expiry may not exist */}
                    <td className="text-end">{parseFloat(item.medicine_rate).toFixed(2)}</td>
                    <td className="text-end">{parseFloat(item.total_cost).toFixed(2)}</td>
                  </tr>
                ))}
                <tr>
                  <td colSpan={7} className="text-end fw-bold">Total</td>
                  <td className="text-end fw-bold">{parseFloat(billDetails?.order?.total_cost).toFixed(2)}</td>
                </tr>
                <tr>
                  <td colSpan={7} className="text-end">Round Off</td>
                  <td className="text-end">{parseFloat(billDetails?.order?.roundoff || 0).toFixed(2)}</td>
                </tr>
              </tbody>

            </Table>

            {/* Payment Info */}
            <Row className="mt-3">
              <Col md={6}>
                {billDetails?.payment_mode?.map(p => (
                  <div key={p.id}>{p.payment_type} &nbsp; <strong>{parseFloat(p.amount).toFixed(2)} RS</strong></div>
                ))}
              </Col>
            </Row>

            {/* Tax Info */}
            <Row className="mt-3">
              {billDetails?.total_tax?.map((tax, idx) => (
                <div key={idx}>
                  GST @ {tax.tax1}% &nbsp; {parseFloat(tax.t).toFixed(2)} RS
                  &nbsp; &nbsp; &nbsp; | &nbsp; &nbsp; &nbsp;
                  CGST @ {(tax.tax1 / 2).toFixed(2)}% &nbsp; {(parseFloat(tax.t) / 2).toFixed(2)} RS
                  &nbsp; &nbsp; &nbsp; | &nbsp; &nbsp; &nbsp;
                  SGST @ {(tax.tax1 / 2).toFixed(2)}% &nbsp; {(parseFloat(tax.t) / 2).toFixed(2)} RS
                </div>
              ))}
            </Row>
          </Container>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={onHide}>Close</Button>
          <Button variant="success" onClick={handlePrint} disabled={!billDetails}>Print</Button>
          {/* <Button variant="primary" onClick={handleInvoiceMedicines(billDetails?.cust?.[0]?.invoice_no)}>Add</Button> */}
          <Button variant="primary" onClick={() => handleInvoiceMedicines(billDetails?.cust?.[0]?.invoice_no, billDetails?.type)}>Add</Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default PharmacyBillModal;
