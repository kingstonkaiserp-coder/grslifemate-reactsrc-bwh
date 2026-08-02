import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, Select, DatePicker, TimePicker, Button, Switch, message, Tag, Space, Spin, Row, Col } from 'antd';
import { Table, Badge } from 'react-bootstrap';
import { SearchOutlined, EyeOutlined, DeleteOutlined, ReloadOutlined, PlusOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import axios from 'axios';
import { BASE_URL, NODE_BASE_URL, PUBLIC_URL } from '../../App';
import { useNavigate } from 'react-router-dom';
import { SiLibreofficewriter } from "react-icons/si";
import { GiWallet, GiPartyPopper } from "react-icons/gi";
import { RiRefund2Fill } from "react-icons/ri";
import { FaPersonWalkingDashedLineArrowRight } from "react-icons/fa6";
import { BiSolidHomeHeart } from "react-icons/bi";
import { BsCashCoin } from "react-icons/bs";
import Swal from 'sweetalert2';
import { useParams } from 'react-router-dom';
import './Billing.css';

const PatientVisitDetail = () => {

  const { patient_id, visit_id } = useParams();

  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [refundForm] = Form.useForm();
  const [dischargeForm] = Form.useForm();
  const [billIdForm] = Form.useForm();

  const username = localStorage.getItem('name');
  //const username = 'Vinodhini';
  const access_group = localStorage.getItem('access_group');
  //const access_group = '';

  const [patientData, setPatientData] = useState({
    patient_id: '',
    visit_id: '',
    pat_info: [],
    visit_status: [],
    admission_date: [],
    open_patients: [],
    advance_amount2: 0,
    advance_balance2: 0,
    refund: 0,
    credit_amount: 0
  });

  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [showAdvanceModal, setShowAdvanceModal] = useState(false);
  const [showRefundModal, setShowRefundModal] = useState(false);
  const [showDischargeModal, setShowDischargeModal] = useState(false);
  const [showBillIdModal, setShowBillIdModal] = useState(false);
  const [paymentMode, setPaymentMode] = useState('Cash');
  const [isClaimPatient, setIsClaimPatient] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleClick = (e) => {
    if (e === 'ip') {
      navigate('/Billing/open_visit_list_ip');
      return;
    } else if (e === 'op') {
      navigate('/Billing/open_visit_list');
      return;
    } else if (e === 'close_op') {
      navigate('/Billing/close_visit_list');
      return;
    } else if (e === 'close_ip') {
      navigate('/Billing/close_visit_list_ip');
      return;
    }
  };

  useEffect(() => {


    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await axios.post(NODE_BASE_URL + `/appointment_display/patient_all_visit`, {
        patient_id: patient_id,
        visit_id: visit_id
      });

      const data = response.data;

      // Transform the API response to match our state structure
      const transformedData = {
        patient_id: data.patient_id || patient_id,
        visit_id: data.visit_id || visit_id || (Array.isArray(data.open_patients) && data.open_patients.length > 0 ? data.open_patients[0].visit_id : ''),
        pat_info: data.pat_info || [],
        visit_status: data.visit_status || [],
        admission_date: data.admission_date || [],
        open_patients: data.open_patients || [],
        advance_amount2: parseFloat(data.advance_amount2) || 0,
        advance_balance2: parseFloat(data.advance_balance2) || 0,
        refund: parseFloat(data.refund) || 0,
        credit_amount: parseFloat(data.credit_amount) || 0
      };

      setPatientData(transformedData);
      setIsClaimPatient(data.visit_status[0]?.is_claim === "1");
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      message.error('Failed to load patient data');
      setLoading(false);
    }
  };

  // Helper function to format currency values
  const formatCurrency = (value) => {
    return parseFloat(value || 0).toLocaleString('en-IN', {
      maximumFractionDigits: 2,
      minimumFractionDigits: 2
    });
  };

  const handleAdvancePayment = async (values) => {
    setIsSubmitting(true);
    try {
      const response = await axios.post(NODE_BASE_URL + '/advance_payment_update/advance_payment_update', {
        ...values,
        patient_id: patientData.patient_id,
        visit_id: patientData.visit_id,
        username: username,
        access_group: access_group,
      });

      if (response.data.success) {
        message.success(response.data.message || 'Advance payment successful!');
        setShowAdvanceModal(false);
        form.resetFields();
        fetchData(); // Refresh data
      } else {
        message.error(response.data.message || 'Error processing advance payment');
      }
      setIsSubmitting(false);
    } catch (error) {
      message.error(error.response?.data?.message || 'Error processing advance payment');
      console.error(error);
      setIsSubmitting(false);
    }
  };

  const handleRefund = async (values) => {
    setIsSubmitting(true);
    try {
      const response = await axios.post(NODE_BASE_URL + '/advance_refund_update/advance_refund_update', {
        ...values,
        patient_id: patientData.patient_id,
        visit_id: patientData.visit_id,
        username: username,
        access_group: access_group,
      });

      if (response.data.success) {
        message.success(response.data.message || 'Refund processed successfully!');
        setShowRefundModal(false);
        refundForm.resetFields();
        fetchData();
      } else {
        message.error(response.data.message || 'Error processing refund');
      }
      setIsSubmitting(false);
    } catch (error) {
      message.error(error.response?.data?.message || 'Error processing refund');
      console.error(error);
      setIsSubmitting(false);
    }
  };

  // const handleDischarge = async (values) => {

  //   const confirmed = window.confirm("Once discharged, you cannot reopen this visit. Are you sure you want to discharge?");

  //   if (!confirmed) return; // 🛑 Stop if user clicks Cancel
  //   setIsSubmitting(true);
  //   try {
  //     const response = await axios.post(BASE_URL + `/discharge_final_form_new`, {
  //       ...values,
  //       d_date: values.d_date.format("YYYY-MM-DD"),
  //       d_time: values.d_time.format("HH:mm"),
  //       patient_id: patientData.patient_id,
  //       visit_id: patientData.visit_id,
  //       username: username
  //     });

  //     if (response.data.message == 'Success') {
  //       message.success(response.data.message || 'Patient discharged successfully!');
  //       Swal.fire('Success', response.data.data || 'Patient discharged successfully!', 'success')
  //       setShowDischargeModal(false);
  //       fetchData();
  //     } else {
  //       // message.error(response.data.message);
  //       Swal.fire('Error', response.data.message, 'error');
  //     }
  //     setIsSubmitting(false);
  //   } catch (error) {
  //     message.error(error.response?.data?.message || 'Error discharging patient');
  //     console.error(error);
  //     setIsSubmitting(false);
  //   }
  // };

  const handleDischarge = async (values) => {
    const confirmed = window.confirm(
      "Once discharged, you cannot reopen this visit. Are you sure you want to discharge?"
    );

    if (!confirmed) return;

    setIsSubmitting(true);

    try {
      const response = await axios.post(`${BASE_URL}/discharge_final_form_new`, {
        ...values,
        d_date: values.d_date.format("YYYY-MM-DD"),
        d_time: values.d_time.format("HH:mm"),
        patient_id: patientData.patient_id,
        visit_id: patientData.visit_id,
        username: username,
      });

      // 🟢 HTTP 200 SUCCESS PATH
      if (response.data.success || response.data.message === "Success") {
        Swal.fire(
          "Success",
          response.data.message || "Patient discharged successfully!",
          "success"
        );
        setShowDischargeModal(false);
        fetchData();
      } else {
        // Fallback if HTTP is 200 but backend sent custom failure
        Swal.fire(
          "Error",
          response.data.message || "Failed to discharge patient",
          "error"
        );
      }
    } catch (error) {
      // 🔴 HTTP 400/500 ERROR PATH (This receives the 400 response)
      console.error("Discharge error:", error);

      // Extract message accurately from Axios error response
      const errorMessage =
        error.response?.data?.message ||
        "Error discharging patient";

      // Trigger SweetAlert for HTTP errors
      Swal.fire({
        icon: "error",
        title: "Error",
        text: errorMessage,
        confirmButtonText: "OK",
      });

    } finally {
      setIsSubmitting(false);
    }
  };
  const handleGenerateBillId = async (values) => {
    try {
      const response = await axios.post(
        `${NODE_BASE_URL}/custom_billid_genearte2/custom_billid_genearte2`,
        {
          ...values,
          patient_id: patientData.patient_id,
          username: username,
        }
      );

      // 🟢 HTTP 200 SUCCESS PATH
      if (response.data.success) {
        message.success(response.data.message || 'Bill ID generated successfully!');
        setShowBillIdModal(false);
        fetchData(); // Refresh data
      } else {
        // Fallback if HTTP 200 is sent with custom success: false
        Swal.fire({
          icon: "error",
          title: "Error",
          text: response.data.message || "Error generating bill ID",
          confirmButtonText: "OK",
        });
      }
    } catch (error) {
      // 🔴 HTTP 400/500 ERROR PATH (Catching "Visit is already closed")
      console.error("Bill Generation Error:", error);

      const errorMessage =
        error.response?.data?.message || 'Error generating bill ID';

      // Fire SweetAlert on API errors (400, 500, etc.)
      Swal.fire({
        icon: "error",
        title: "Error",
        text: errorMessage,
        confirmButtonText: "OK",
      });
    }
  };

  const handleClaimPatientChange = async (checked) => {
    try {
      const response = await axios.post(NODE_BASE_URL + `/patient_claim_function/patient_claim_function`, {
        checked: checked ? 1 : 0,
        patient_id: patientData.patient_id,
        visit_id: patientData.visit_id
      });

      if (response.data.success) {
        setIsClaimPatient(checked);
        message.success(response.data.message || `Claim status updated to ${checked ? 'Claim' : 'Non-Claim'}`);
      } else {
        message.error(response.data.message || 'Error updating claim status');
      }
    } catch (error) {
      message.error(error.response?.data?.message || 'Error updating claim status');
      console.error(error);
    }
  };

  // const filteredData = patientData.open_patients.filter(item =>
  //   Object.values(item).some(val =>
  //     String(val).toLowerCase().includes(searchText.toLowerCase())
  // ));

  const openPatientsArray = Array.isArray(patientData.open_patients)
    ? patientData.open_patients
    : Object.values(patientData.open_patients || {});

  const filteredData = openPatientsArray.filter(item =>
    Object.values(item).some(val =>
      String(val).toLowerCase().includes(searchText.toLowerCase())
    )
  );


  const openPatients = Array.isArray(patientData.open_patients)
    ? patientData.open_patients
    : Object.values(patientData.open_patients || {});

  // Calculate totals
  const totalBill = openPatients.reduce((sum, item) => sum + parseFloat(item.total || 0), 0);
  const totalPaid = openPatients.reduce((sum, item) => sum + parseFloat(item.paid || 0), 0);
  const totalCredit = openPatients.reduce((sum, item) => sum + parseFloat(item.credit || 0), 0);
  const totalRefund = openPatients.reduce((sum, item) => sum + parseFloat(item.refund || 0), 0);
  const totalDiscount = openPatients.reduce((sum, item) => sum + parseFloat(item.discount || 0), 0);


  const advanceBalance = (parseFloat(patientData.advance_amount2 || 0) -
    parseFloat(patientData.advance_balance2 || 0) -
    Math.abs(parseFloat(patientData.refund || 0)));

  const isIP = patientData.visit_id?.startsWith('IP');
  const isPending = patientData.visit_status?.[0]?.status === 'pending';




  const IPtotals = openPatients.reduce(
    (acc, item) => {
      if (item.visit_id?.startsWith("IP")) {
        acc.IP_totalBill += Number(item.total || 0);
        acc.IP_totalPaid += Number(item.paid || 0);
        acc.IP_totalCredit += Number(item.credit || 0);
        acc.IP_totalRefund += Number(item.refund || 0);
        acc.IP_totalDiscount += Number(item.discount || 0);
      }
      return acc;
    },
    {
      IP_totalBill: 0,
      IP_totalPaid: 0,
      IP_totalCredit: 0,
      IP_totalRefund: 0,
      IP_totalDiscount: 0,
    }
  );

  const {
    IP_totalBill,
    IP_totalPaid,
    IP_totalCredit,
    IP_totalRefund,
    IP_totalDiscount,
  } = IPtotals;

  const isDischargeDisabled = !(
    (IP_totalBill - IP_totalPaid - IP_totalCredit) === 0 &&
    isIP &&
    patientData.admission_date?.[0]?.status === 'pending'
  );


  const ipStatus = patientData.admission_date?.[0]?.status === 'closed' && isIP;

  const uniqueVisitIds = Array.isArray(patientData.open_patients)
    ? [...new Set([patientData.visit_id, ...patientData.open_patients.map(item => item.visit_id)].filter(Boolean))]
    : patientData.visit_id ? [patientData.visit_id] : [];


  const totalBalance = filteredData.reduce((sum, record) => {
    if (record.status === "cancelled") return sum;

    return (
      sum +
      ((Number(record.total) || 0) - (Number(record.paid) || 0))
    );
  }, 0);

  const handlecreditpaymentpage = () => {
    window.open(`${PUBLIC_URL}/billing_credit_outstanding2_list/${patient_id}`, '_blank');
  };


  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="right_col" role="main">
      <div className="d-flex justify-content-between align-items-center mb-3 w-100">
        {/* Centered Patient Info */}
        <div className="mx-auto text-center">
          <h4 className="text-uppercase mb-0 font-weight-bold" style={{ color: '#73879C' }}>
            <b>
              {`${patientData.patient_id}-${patientData.pat_info[0]?.first_name || ''} ${patientData.pat_info[0]?.last_name || ''}`.toUpperCase()}
            </b>
          </h4>
        </div>

        {/* Right-Aligned Toggle */}
        {isIP && (
          <div className="ml-auto">
            <Switch
              style={{ marginRight: '10px', size: '20px' }}
              checked={isClaimPatient}
              size="default"
              onChange={handleClaimPatientChange}
              checkedChildren="Claim patient"
              unCheckedChildren="Non-claim"
            />
          </div>
        )}
      </div>

      <div className="row">
        <div className="col-md-12 col-sm-12">
          <div className="x_panel">
            <div className="text-center mb-2">
              <Space>
                {/* {isIP ? (
                  isPending ? (
                    <Button type="primary" style={{  backgroundImage: 'linear-gradient(to right, #008027,rgb(7, 193, 57))', color: 'white' }}>
                      <a href="/open_visit_list_ip" style={{ color: 'white' }}><BiSolidHomeHeart />HOME</a>
                    </Button>
                  ) : (
                    <Button type="primary" style={{  backgroundImage: 'linear-gradient(to right, #008027,rgb(7, 193, 57))', color: 'white' }}>
                      <a href="/closed_patient_ip" style={{ color: 'white' }}><BiSolidHomeHeart />HOME</a>
                    </Button>
                  )
                ) : (
                  isPending ? (
                    <Button type="primary" style={{  backgroundImage: 'linear-gradient(to right, #008027, rgb(7, 193, 57))', color: 'white' }}>
                      <a href="/open_visit_list" style={{ color: 'white' }}><BiSolidHomeHeart />HOME</a>
                    </Button>
                  ) : (
                    <Button type="primary" style={{  backgroundImage: 'linear-gradient(to right, #008027, rgb(7, 193, 57))', color: 'white' }}>
                      <a href="/closed_patient" style={{ color: 'white' }}><BiSolidHomeHeart />HOME</a>
                    </Button>
                  )
                )} */}

                {isIP ? (
                  isPending ? (
                    // <Button type="primary" style={{  backgroundImage: 'linear-gradient(to right, #008027,rgb(7, 193, 57))', color: 'white' }}>
                    //   <a href="/open_visit_list_ip" style={{ color: 'white' }}><BiSolidHomeHeart />HOME</a>
                    // </Button>
                    <Button type="primary" onClick={() => { handleClick('ip') }} style={{ backgroundImage: 'linear-gradient(to right, #008027,rgb(7, 193, 57))', color: 'white' }}>
                      <BiSolidHomeHeart />HOME
                    </Button>

                  ) : (
                    // <Button type="primary" style={{  backgroundImage: 'linear-gradient(to right, #008027,rgb(7, 193, 57))', color: 'white' }}>
                    //   <a href="/closed_patient_ip" style={{ color: 'white' }}><BiSolidHomeHeart />HOME</a>
                    // </Button>

                    <Button type="primary" onClick={() => { handleClick('close_ip') }} style={{ backgroundImage: 'linear-gradient(to right, #008027,rgb(7, 193, 57))', color: 'white' }}>
                      <BiSolidHomeHeart />HOME
                    </Button>

                  )
                ) : (
                  isPending ? (
                    // <Button type="primary" style={{  backgroundImage: 'linear-gradient(to right, #008027, rgb(7, 193, 57))', color: 'white' }}>
                    //   <a href="/open_visit_list" style={{ color: 'white' }}><BiSolidHomeHeart />HOME</a>
                    // </Button>
                    <Button type="primary" onClick={() => { handleClick('op') }} style={{ backgroundImage: 'linear-gradient(to right, #008027, rgb(7, 193, 57))', color: 'white' }}><BiSolidHomeHeart />HOME</Button>
                  ) : (
                    // <Button type="primary" style={{  backgroundImage: 'linear-gradient(to right, #008027, rgb(7, 193, 57))', color: 'white' }}>
                    //   <a href="/closed_patient" style={{ color: 'white' }}><BiSolidHomeHeart />HOME</a>
                    // </Button>
                    <Button type="primary" onClick={() => { handleClick('close_op') }} style={{ backgroundImage: 'linear-gradient(to right, #008027, rgb(7, 193, 57))', color: 'white' }}><BiSolidHomeHeart />HOME</Button>
                  )
                )}

                <Button type="primary" disabled={ipStatus} onClick={() => setShowBillIdModal(true)}><SiLibreofficewriter />Generate Billing Id</Button>
                <Button type="primary" disabled={ipStatus} onClick={() => setShowAdvanceModal(true)}><GiWallet />Advance Payment</Button>
                <Button type="primary" onClick={() => setShowRefundModal(true)}><RiRefund2Fill />Advance Refund</Button>
                <Button type="primary" disabled={isDischargeDisabled} onClick={() => setShowDischargeModal(true)}><FaPersonWalkingDashedLineArrowRight />Discharge</Button>
                {!isPending && isIP && (
                  <Button type="primary">
                    <a
                      href={`${PUBLIC_URL}/discharge_summary_print/${patientData.patient_id}/${patientData.visit_id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: 'white' }}
                    >
                      Final Bill
                    </a>
                  </Button>
                )}
                {!isPending && !isIP && (
                  <Button type="primary">
                    <a
                      href={`${PUBLIC_URL}/discharge_summary_print/${patientData.patient_id}/${patientData.visit_id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: 'white' }}
                    >
                      Final Bill
                    </a>
                  </Button>
                )}
                <Button type="primary" icon={<ReloadOutlined />} onClick={() => fetchData()}>Refresh Page</Button>
              </Space>

              <div className="clearfix"></div>
            </div>

            <div className="x_content">
              <Input
                placeholder="Search"
                prefix={<SearchOutlined />}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                style={{ width: 200, marginBottom: 16 }}
              />

              <div className="row">
                <div className="col-sm-12">
                  <div className="card-box table-responsive">
                    <div className="metrics-row">
                      <div className="metrics-list">
                        <span className="metric-item">Advance Amount = <b style={{ color: 'green' }}>{formatCurrency(patientData.advance_amount2)} Rs</b></span>
                        <span className="metric-item">Used = <b style={{ color: 'blue' }}>{formatCurrency(patientData.advance_balance2)} Rs</b></span>
                        <span className="metric-item">Refund = <b style={{ color: 'red' }}>{formatCurrency(patientData.refund)} Rs</b></span>
                        <span className="metric-item">Balance = <b style={{ color: 'green' }}>{formatCurrency(advanceBalance)} Rs</b></span>
                        <span className="metric-item">Pending Balance = <b style={{ color: 'tomato' }}>{formatCurrency(totalBalance - totalCredit)} Rs</b></span>
                        <span style={{ cursor: 'pointer' }} onClick={handlecreditpaymentpage} className="metric-item">Credit Amount = <b style={{ color: 'red' }}>{formatCurrency(patientData.credit_amount)} Rs</b></span>
                      </div>
                      <Button
                        href={`${PUBLIC_URL}/advance_histroy/${patientData.patient_id}/${patientData.visit_id}`}
                        target="_blank"
                        className="history-btn"
                        style={{ color: 'white', backgroundColor: 'green', borderColor: 'green' }}
                      >
                        <BsCashCoin /> Advance History
                      </Button>
                    </div>

                    {loading ? (
                      <div>Loading...</div>
                    ) : (
                      <Table striped bordered hover responsive size="sm">
                        <thead style={{ backgroundColor: '#2737439c', color: '#F9F9F9', fontWeight: 'bold' }}>
                          <tr >
                            <th style={{ backgroundColor: '#2737439c', color: '#F9F9F9', fontWeight: 'bold' }}>Sl</th>
                            <th style={{ backgroundColor: '#2737439c', color: '#F9F9F9', fontWeight: 'bold' }}>Bill Id</th>
                            <th style={{ backgroundColor: '#2737439c', color: '#F9F9F9', fontWeight: 'bold' }}>Visit Id</th>
                            <th style={{ backgroundColor: '#2737439c', color: '#F9F9F9', fontWeight: 'bold' }}>Doctor</th>
                            <th style={{ backgroundColor: '#2737439c', color: '#F9F9F9', fontWeight: 'bold' }}>Patient Name</th>
                            <th style={{ backgroundColor: '#2737439c', color: '#F9F9F9', fontWeight: 'bold' }}>Open Date</th>
                            <th style={{ backgroundColor: '#2737439c', color: '#F9F9F9', fontWeight: 'bold' }}>Closed Date</th>
                            <th style={{ backgroundColor: '#2737439c', color: '#F9F9F9', fontWeight: 'bold' }}>Status</th>
                            <th style={{ backgroundColor: '#2737439c', color: '#F9F9F9', fontWeight: 'bold' }}>Created By</th>
                            <th style={{ backgroundColor: '#2737439c', color: '#F9F9F9', fontWeight: 'bold' }} className="text-end">Bill Amount</th>
                            <th style={{ backgroundColor: '#2737439c', color: '#F9F9F9', fontWeight: 'bold' }} className="text-end">Credit</th>
                            <th style={{ backgroundColor: '#2737439c', color: '#F9F9F9', fontWeight: 'bold' }} className="text-end">Discount</th>
                            <th style={{ backgroundColor: '#2737439c', color: '#F9F9F9', fontWeight: 'bold' }} className="text-end">Refund</th>
                            <th style={{ backgroundColor: '#2737439c', color: '#F9F9F9', fontWeight: 'bold' }} className="text-end">Paid</th>
                            <th style={{ backgroundColor: '#2737439c', color: '#F9F9F9', fontWeight: 'bold' }} className="text-end">Balance</th>
                            <th style={{ backgroundColor: '#2737439c', color: '#F9F9F9', fontWeight: 'bold' }}>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredData.map((record, index) => (
                            <tr key={index}>
                              <td>{index + 1}</td>
                              <td>
                                <a
                                  href={`${PUBLIC_URL}/detail_bill_print/${patientData.patient_id}/${record.bill_id}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  style={{ color: 'red' }}
                                >
                                  {record.bill_id}
                                </a>
                              </td>
                              <td>
                                {record.visit_id}

                              </td>
                              <td>
                                {record.doctor_name}
                              </td>
                              <td>{`${record.title || ''} ${record.first_name || ''} ${record.last_name || ''}`.trim()}</td>
                              <td>{record.consulting_date ? dayjs(record.consulting_date).format('DD-MM-YYYY') : '-'}</td>
                              <td>{record.updated_at ? dayjs(record.updated_at).format('DD-MM-YYYY') : dayjs(record.consulting_date).format('DD-MM-YYYY')}</td>
                              <td>
                                <Badge bg={record.status === 'pending' ? 'success' : 'danger'}>
                                  {record.status}
                                </Badge>
                              </td>
                              <td>{record.created_by}</td>
                              <td className="text-end">{formatCurrency(record.total)}</td>
                              <td className="text-end">{formatCurrency(record.credit)}</td>
                              <td className="text-end">{formatCurrency(record.discount)}</td>
                              <td className="text-end">{formatCurrency(record.refund)}</td>
                              <td className="text-end">{formatCurrency(record.paid)}</td>
                              {/* <td className="text-end">{formatCurrency(record.total - record.paid)}</td> */}
                              <td className="text-end">
                                {record.status === "cancelled"
                                  ? formatCurrency(0)
                                  : formatCurrency(
                                    (Number(record.total) || 0) -
                                    (Number(record.paid) || 0)
                                  )}
                              </td>
                              <td>
                                <Button type="primary" size="sm" onClick={() => navigate(`/Billing/Bill_items_new/${record.patient_id}/${record.bill_id}/${record.visit_id}`)}><EyeOutlined size={15} /></Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot>
                          <tr>
                            <td colSpan={9} className="text-center fw-bold">Total</td>
                            <td className="text-end fw-bold">{formatCurrency(totalBill)}</td>
                            <td className="text-end fw-bold">{formatCurrency(totalCredit)}</td>
                            <td className="text-end fw-bold">{formatCurrency(totalDiscount)}</td>
                            <td className="text-end fw-bold">{formatCurrency(totalRefund)}</td>
                            <td className="text-end fw-bold">{formatCurrency(totalPaid)}</td>
                            <td className="text-end fw-bold">{formatCurrency(totalBalance)}</td>
                            <td></td>
                          </tr>
                        </tfoot>
                      </Table>
                    )}

                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Generate Bill ID Modal */}
      <Modal
        title={<b>Generate Bill Id</b>}
        visible={showBillIdModal}
        onCancel={() => setShowBillIdModal(false)}
        footer={null}
        width={800}
      >
        <Form form={billIdForm} onFinish={handleGenerateBillId}>
          <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 0.5em' }}>
            <tbody>
              <tr>
                <td style={{ width: '15%', fontWeight: 'bold' }}>Patient id:</td>
                <td style={{ width: '35%' }}>
                  <Form.Item name="patient_id" initialValue={patientData.patient_id} rules={[{ required: true }]}>
                    <Select style={{ width: '100%' }} className='mt-4'>
                      <Select.Option value={patientData.patient_id}>{patientData.patient_id}</Select.Option>
                    </Select>
                  </Form.Item>
                </td>
                <td style={{ width: '15%', fontWeight: 'bold' }}>Visit ID:</td>
                <td style={{ width: '35%' }}>
                  <Form.Item name="patient_type" initialValue={patientData.visit_id} rules={[{ required: true }]}>
                    <Select style={{ width: '100%' }} className='mt-4'>
                      {uniqueVisitIds.map((vId) => (
                        <Select.Option key={vId} value={vId}>{vId}</Select.Option>
                      ))}
                    </Select>
                  </Form.Item>
                </td>
              </tr>
            </tbody>
          </table>
          <div style={{ textAlign: 'center', marginTop: 20 }}>
            <Button type="primary" htmlType="submit">Generate Billing Id</Button>
          </div>
        </Form>
      </Modal>

      {/* Advance Payment Modal */}
      <Modal
        title={<b>Advance Payment</b>}
        visible={showAdvanceModal}
        onCancel={() => setShowAdvanceModal(false)}
        footer={null}
        width={800}
      >
        <Form form={form} onFinish={handleAdvancePayment} layout="vertical">
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="Patient ID" style={{ fontWeight: 'bold' }} name="patient_id" initialValue={patientData.patient_id}>
                <Input readOnly />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Visit ID" style={{ fontWeight: 'bold' }} name="visit_id" initialValue={patientData.visit_id}>
                <Input readOnly />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Balance" style={{ fontWeight: 'bold' }} name="credit_amount" initialValue={advanceBalance}>
                <Input readOnly />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="Date" style={{ fontWeight: 'bold' }} name="payment_date" initialValue={dayjs().format('YYYY-MM-DD')}>
                <Input readOnly />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Time" style={{ fontWeight: 'bold' }} name="payment_time" initialValue={dayjs().format('HH:mm')}>
                <Input readOnly />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                label="Pay Amount"
                name="pay_amount"
                style={{ fontWeight: 'bold' }}
                rules={[
                  { required: true, message: 'Please enter amount' },
                  { pattern: /^\d+(\.\d{1,2})?$/, message: 'Please enter a valid amount' },
                ]}
              >
                <Input type="number" step="0.01" autoComplete="off" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="Payment Type" style={{ fontWeight: 'bold' }} name="payment_type" initialValue="Advance">
                <Select>
                  <Select.Option value="Advance">Advance</Select.Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Counter" style={{ fontWeight: 'bold' }} name="bill_counter" initialValue="BILLING COUNTER">
                <Input readOnly />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Payment Mode" style={{ fontWeight: 'bold' }} name="payment_mode" initialValue="Cash">
                <Select onChange={(value) => setPaymentMode(value)}>
                  <Select.Option value="Cash">Cash</Select.Option>
                  <Select.Option value="Cheque">Cheque</Select.Option>
                  <Select.Option value="Bank">Bank</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="EDC Machine" style={{ fontWeight: 'bold' }} name="edc_machine">
                <Select>
                  <Select.Option value="">Select</Select.Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={16}>
              <Form.Item label="Narration" style={{ fontWeight: 'bold' }} name="narration">
                <Input />
              </Form.Item>
            </Col>
          </Row>

          {paymentMode === 'Bank' && (
            <Row gutter={16}>
              <Col span={8}>
                <Form.Item
                  label="Account Number"
                  name="ac_number"
                  style={{ fontWeight: 'bold' }}
                  rules={[{ required: true, message: 'Please enter account number' }]}
                >
                  <Input />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  label="Account Name"
                  style={{ fontWeight: 'bold' }}
                  name="ac_name"
                  rules={[{ required: true, message: 'Please enter account name' }]}
                >
                  <Input />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  label="Reference No"
                  style={{ fontWeight: 'bold' }}
                  name="ac_ref"
                  rules={[{ required: true, message: 'Please enter reference number' }]}
                >
                  <Input />
                </Form.Item>
              </Col>
            </Row>
          )}

          {paymentMode === 'Cheque' && (
            <Row gutter={16}>
              <Col span={8}>
                <Form.Item
                  label="Cheque Number"
                  name="cheque_number"
                  style={{ fontWeight: 'bold' }}
                  rules={[{ required: true, message: 'Please enter cheque number' }]}
                >
                  <Input />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  label="Cheque Date"
                  name="cheque_date"
                  style={{ fontWeight: 'bold' }}
                  rules={[{ required: true, message: 'Please select cheque date' }]}
                >
                  <DatePicker style={{ width: '100%' }} />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  label="Reference No"
                  name="cheque_ref"
                  style={{ fontWeight: 'bold' }}
                  rules={[{ required: true, message: 'Please enter reference number' }]}
                >
                  <Input />
                </Form.Item>
              </Col>
            </Row>
          )}

          <div style={{ textAlign: 'center', marginTop: 20 }}>
            <Button type="primary" htmlType="submit" disabled={isSubmitting}>Pay</Button>
          </div>
        </Form>

        <div style={{ textAlign: 'center', marginTop: 20 }}>
          <Space>
            <Button
              href={`${PUBLIC_URL}/advance_receipt/${patientData.patient_id}/${patientData.visit_id}`}
              target="_blank"
              rel="noopener noreferrer"
              type="primary"
            >
              Print Receipt
            </Button>
            <Button
              href={`${PUBLIC_URL}/advance_receipt_dotmatrix/${patientData.patient_id}/${patientData.visit_id}`}
              target="_blank"
              rel="noopener noreferrer"
              type="primary"
            >
              EPSON Print
            </Button>
          </Space>
        </div>
      </Modal>


      {/* Advance Refund Modal */}
      <Modal
        title="Advance Refund"
        visible={showRefundModal}
        onCancel={() => setShowRefundModal(false)}
        footer={null}
        width={800}
      >
        <Form form={refundForm} onFinish={handleRefund} layout="vertical">
          <Row gutter={16}>
            <Col span={6}>
              <Form.Item label="Patient ID" name="patient_id" initialValue={patientData.patient_id}>
                <Input readOnly />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item label="Visit ID" name="visit_id" initialValue={patientData.visit_id}>
                <Input readOnly />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item label="Balance" name="credit_amount" initialValue={advanceBalance}>
                <Input readOnly />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item
                label="Refund Amount"
                name="pay_amount"
                rules={[
                  { required: true, message: 'Please enter refund amount' },
                  {
                    validator: (_, value) => {
                      if (parseFloat(value) > advanceBalance) {
                        return Promise.reject('Refund amount cannot exceed available balance');
                      }
                      return Promise.resolve();
                    },
                  },
                ]}
              >
                <Input type="number" step="0.01" autoComplete="off" />
              </Form.Item>
            </Col>
          </Row>

          <div style={{ textAlign: 'center', marginTop: 20 }}>
            <Button type="primary" danger htmlType="submit" disabled={isSubmitting}>
              Refund
            </Button>
          </div>
        </Form>
      </Modal>


      {/* Discharge Modal */}
      <Modal
        title="Discharge Patient"
        visible={showDischargeModal}
        onCancel={() => setShowDischargeModal(false)}
        footer={null}
        width={800}
      >
        <Form form={dischargeForm} onFinish={handleDischarge}>
          <table style={{ borderCollapse: 'separate', borderSpacing: '0 1em', width: '100%' }}>
            <tbody>
              <tr>
                <td style={{ width: '8%' }}>Patient id:</td>
                <td style={{ width: '10%' }}>
                  <Form.Item name="patient_id" initialValue={patientData.patient_id}>
                    <Input readOnly style={{ width: 175 }} />
                  </Form.Item>
                </td>
                <td style={{ width: '6%' }}>Visit Id:</td>
                <td style={{ width: '10%' }}>
                  <Form.Item name="visit_id" initialValue={patientData.visit_id}>
                    <Input readOnly />
                  </Form.Item>
                </td>
                <td style={{ width: '6%' }}>Admission Date:</td>
                <td style={{ width: '10%' }}>
                  <Form.Item name="a_date" initialValue={patientData.admission_date[0]?.admission_date}>
                    <Input readOnly />
                  </Form.Item>
                </td>
              </tr>

              <tr>
                <td style={{ width: '6%' }}>Admission Time:</td>
                <td style={{ width: '10%' }}>
                  <Form.Item name="a_time" initialValue={patientData.admission_date[0]?.admission_time}>
                    <Input readOnly />
                  </Form.Item>
                </td>
                <td style={{ width: '8%' }}>Discharge Date:</td>
                <td style={{ width: '10%' }}>
                  <Form.Item
                    name="d_date"
                    initialValue={dayjs()}
                    rules={[{ required: true, message: 'Please select discharge date' }]}
                  >
                    <DatePicker
                      style={{ width: '100%' }}
                      format="YYYY-MM-DD"
                      disabledDate={(current) => {
                        // Disable dates before admission date
                        const admissionDate = dayjs(patientData.admission_date[0]?.admission_date);
                        return current && current < admissionDate.startOf('day');
                      }}
                    />
                  </Form.Item>
                </td>
                <td style={{ width: '6%' }}>Discharge Time:</td>
                <td style={{ width: '10%' }}>
                  <Form.Item
                    name="d_time"
                    initialValue={dayjs()}
                    rules={[{ required: true, message: 'Please select discharge time' }]}
                  >
                    <TimePicker style={{ width: '100%' }} format="HH:mm" />
                  </Form.Item>
                </td>
              </tr>
            </tbody>
          </table>

          <div style={{ textAlign: 'center', marginTop: 20 }}>
            <Button type="primary" htmlType="submit" disabled={isSubmitting}>Discharge</Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default PatientVisitDetail;