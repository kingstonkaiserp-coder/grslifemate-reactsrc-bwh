import React, { useEffect, useState } from "react";
import axios from "axios";
import { Modal, Container, Row, Col, Table, Button } from "react-bootstrap";
import { BASE_URL } from "../../App";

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
      fetchBillData(data.invoice_no);
    }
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
            <Row className="text-center mb-2">
              <Col>
                <h5 style={{ fontWeight: "bold" }}>Bishop Walsh Memorial Hospital PHARMACY</h5>
                <div>Thanneerpandal, Thadagam, Coimbatore -641108</div>
                <div>PH No: 0422-2967607 | walshhospital@gmail.com</div>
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
            <Table bordered size="sm" className="mt-3">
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
          {/* <Button variant="primary" onClick={handleInvoiceMedicines(billDetails?.cust?.[0]?.invoice_no)}>Add</Button> */}
          <Button variant="primary" onClick={() => handleInvoiceMedicines(billDetails?.cust?.[0]?.invoice_no)}>Add</Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default PharmacyBillModal;
