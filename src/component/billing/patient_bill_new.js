import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
//import Select from 'react-select';
import { Form, Input, Select, Modal, Button, Row, Col, Descriptions, message } from 'antd';
import { BASE_URL, NODE_BASE_URL, PUBLIC_URL } from '../../App';
import dayjs from 'dayjs';
import { MdDeleteForever } from "react-icons/md";
import { DatePicker } from 'antd';
import Swal from 'sweetalert2';
import './Billing.css';

const { Option } = Select;

const Billing = () => {
  const { patient_id, bill_id, visit_id } = useParams();
  const navigate = useNavigate();

  const username = localStorage.getItem('name');
  const access_group = localStorage.getItem('access_group');

  // State variables
  const [activeTab, setActiveTab] = useState('Paris');
  const [patientData, setPatientData] = useState(null);
  const [billData, setBillData] = useState([]);
  const [orders, setOrders] = useState([]);
  const [billedAmount, setBilledAmount] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [tax, setTax] = useState(0);
  const [paidAmount, setPaidAmount] = useState(0);
  const [credit, setCredit] = useState(0);
  const [advanceAmount, setAdvanceAmount] = useState(0);
  const [dueAmount, setDueAmount] = useState(0);
  const [netAmount, setNetAmount] = useState(0);
  const [paymentData, setPaymentData] = useState({
    payment_date: '',
    payment_time: '',
    pay_amount: 0,
    payment_type: 'Settlement',
    payment_mode: 'Cash',
    narration: '',
    ac_number: '',
    ac_name: '',
    ac_ref: '',
    cheque_number: '',
    cheque_date: '',
    cheque_ref: '',
    pay_and_close: '',
    pay: '',
  });
  const [serviceItems, setServiceItems] = useState([]);
  const [selectedService, setSelectedService] = useState('');
  const [selectedCustomService, setSelectedCustomService] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [normalremarks, setNormalRemarks] = useState('');
  const [normalOrderDate, setNormalOrderDate] = useState(dayjs());
  const [orderDateDoctor, setOrderDateDoctor] = useState(dayjs());
  const [orderDate, setOrderDate] = useState(new Date().toISOString().split('T')[0]);
  const [orderDateBad, setOrderDateBad] = useState(new Date().toISOString().split('T')[0]);
  const [customeorderDate, setCustomeorderDate] = useState(new Date().toISOString().split('T')[0]);
  const [bedCategories, setBedCategories] = useState([]);
  const [customQuantity, setCustomQuantity] = useState(1);
  const [selectedBedCategory, setSelectedBedCategory] = useState('');
  const [selectedBedCategoryAssign, setSelectedBedCategoryAssign] = useState([]);
  const [wards, setWards] = useState([]);
  const [selectedWard, setSelectedWard] = useState('');
  const [beds, setBeds] = useState([]);
  const [badbadno, setBadbadno] = useState('');
  const [baddayas, setBaddayas] = useState(1);
  const [selectedBed, setSelectedBed] = useState('');
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [consultationTypes, setConsultationTypes] = useState([]);
  const [selectedConsultationType, setSelectedConsultationType] = useState('');
  const [doctorAmount, setDoctorAmount] = useState('');
  const [serviceGroups, setServiceGroups] = useState([]);
  const [selectedServiceGroup, setSelectedServiceGroup] = useState('');
  const [serviceSubGroups, setServiceSubGroups] = useState([]);
  const [selectedServiceSubGroup, setSelectedServiceSubGroup] = useState('');
  const [customDescription, setCustomDescription] = useState('');
  const [customAmount, setCustomAmount] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isremove, setIsremove] = useState(false);
  const [isClaim, setIsClaim] = useState(0);
  //const [advanceBalance, setAdvanceBalance] = useState(0);
  const [advanceamount2, setAdvanceamount2] = useState(0);
  const [advancebalance2, setAdvancebalance2] = useState(0);
  const [advancereefund2, setAdvancereefund2] = useState(0);
  const [advancebalanceamount2, setAdvancebalanceamount2] = useState(0);
  const [creditBalanceamount, serCreditBalanceamount] = useState(0);
  const [pendingAmount, setPendingAmount] = useState(0);


  const [allclosedbill, setAllclosedbill] = useState([]);
  const [selectbillData, setSelectBillData] = useState('');
  const [selectedBillId, setSelectedBillId] = useState('');
  const [categoryname, setCategoryname] = useState('');
  const [orgname, setOrgname] = useState('');
  const [ssgroup, setSsgroup] = useState([]);

  const [selectedDoctorChange, setSelectedDoctorChange] = useState('');


  const [badaddbutton, setBadaddbutton] = useState(false);
  const [disableNormalButton, setDisableNormalButton] = useState(false);
  const [disableDoctoraddButton, setDisableDoctoraddButton] = useState(false);
  const [disableCustomButton, setDisableCustomButton] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [reason, setReason] = useState('');
  const [cancelDate] = useState(dayjs().format('YYYY-MM-DD'));
  const [cancelTime] = useState(dayjs().format('HH:mm'));
  const [show, setShow] = useState(false);

  const [dateTime, setDateTime] = useState("");


  const [doctorPrescription, setDoctorPrescription] = useState([]);
  const [isPrescriptionModalVisible, setIsPrescriptionModalVisible] = useState(false);
  const [selectedVisitId, setSelectedVisitId] = useState(null);


  const normal_items = useRef(null);
  const normal_date = useRef(null);
  const normal_qty = useRef(null);
  const normal_click = useRef(null);
  const remarks_ref = useRef(null);

  const docter_docter = useRef(null);
  const docter_consultation = useRef(null);
  const docter_amount = useRef(null);
  const docter_date = useRef(null);
  const docter_qty = useRef(null);
  const docter_add = useRef(null);


  const bad_bedCategoryRef = useRef(null);
  const bad_bedNoRef = useRef(null);
  const bad_orderDateRef = useRef(null);
  const bad_daysRef = useRef(null);
  const bad_submitBtnRef = useRef(null);

  const custom_deptRef = useRef(null);
  const custom_serviceSubGroupRef = useRef(null);
  const custom_descRef = useRef(null);
  const custom_amountRef = useRef(null);
  const custom_dateRef = useRef(null);
  const custom_qtyRef = useRef(null);
  const custom_submitBtnRef = useRef(null);
  const custom_normal_items = useRef(null);


  // Fetch initial data

  useEffect(() => {
    Promise.all([fetchData(), fetchOrderInfo(), fetchDoctorPrescription()]);
  }, [patient_id, visit_id]);

  useEffect(() => {

    const fetchTime = () => {
      axios
        .get(NODE_BASE_URL + "/get_datetime/get_datetime")
        .then((res) => setDateTime(res.data))
        .catch((err) => console.error(err));
    };
    fetchTime();

    const interval = setInterval(fetchTime, 60000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (dateTime.date && dateTime.time) {
      setPaymentData((prev) => ({
        ...prev,
        payment_date: dateTime.date,
        payment_time: dateTime.time,
      }));
    }
  }, [dateTime]);


  const fetchData = async () => {
    try {
      const bill_patient = await axios.get(NODE_BASE_URL + '/bill_patient/bill_patient/' + patient_id + '/' + bill_id + '/' + visit_id);
      const data = bill_patient.data;
      console.log('data', data);

      setPatientData(data.open_patient[0]);
      setBillData(data.bill_select_start[0]);
      setAllclosedbill(data.all_closed_bill || []);

      console.log('select data', data.all_closed_bill?.[0]?.bill_id);
      console.log('select data', data.bill_select_start?.[0]?.bill_id);

      setSelectBillData(data.bill_select_start?.[0]?.bill_id || '');
      setSelectedBillId(data.all_closed_bill?.[0]?.bill_id || '');

      setCategoryname(data.category_name);
      setOrgname(data.org_name);
      setAdvanceamount2(data.advance_amount2);
      setAdvancebalance2(data.advance_balance2);
      setAdvancebalanceamount2(data.advance_balance_amount2);
      serCreditBalanceamount(data.credit_balance_amount2);
      setPendingAmount(data.pending_amount_data2);
      setAdvancereefund2(data.advance_reefund2);
      setIsClaim(data.is_claim);
      setServiceItems(data.services);
      setBedCategories(data.bed_types_select);
      setDoctors(data.doctor_select);
      setConsultationTypes(data.consultation_types);
      setServiceSubGroups(data.ss_group);
      if (data.current_doctor) {
        setSelectedDoctorChange(data.current_doctor.doctor_id || '');
      } else {
        setSelectedDoctorChange('');
      }

      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setIsLoading(false);
    }
  };

  const fetchDoctorPrescription = async () => {
    try {
      const data = {
        "patient_id": patient_id,
      }
      const doctorPrescription = await axios.post(NODE_BASE_URL + '/doctor/get_patient_prescription', data);
      console.log('doctorPrescription', doctorPrescription.data.prescription);
      setDoctorPrescription(doctorPrescription.data.prescription);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  }

  const handleUpdateDoctor = async () => {
    if (!selectedDoctorChange) {
      message.warning('Please select a doctor');
      return;
    }
    const selectedDoc = doctors.find(doc => doc.doc_id === selectedDoctorChange);
    const doctorName = selectedDoc ? selectedDoc.doc_name : '';

    Swal.fire({
      title: 'Are you sure?',
      text: 'Do you want to update the doctor for this visit?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, update it!',
      cancelButtonText: 'Cancel'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const res = await axios.post(`${NODE_BASE_URL}/bill_patient/update_visit_doctor/update_visit_doctor`, {
            visit_id,
            patient_id,
            bill_id,
            doctor_id: selectedDoctorChange,
            doctor_name: doctorName,
            username: username
          });
          if (res.data.success) {
            Swal.fire('Updated!', 'Doctor updated successfully.', 'success');
            fetchData();
          } else {
            Swal.fire('Failed!', 'Failed to update doctor: ' + res.data.message, 'error');
          }
        } catch (err) {
          console.error('Error updating doctor:', err);
          Swal.fire('Error!', 'Error updating doctor.', 'error');
        }
      }
    });
  };

  const fetchOrderInfo = async () => {
    try {

      const data = {
        "bill_id": bill_id,
        "patient_id": patient_id,
      }

      const orderInfo = await axios.post(NODE_BASE_URL + '/bill_patient/order_info/order_info', data);
      console.log('orderInfo', orderInfo.data);
      setOrders(orderInfo.data);
      calculateTotals(orderInfo.data)


    } catch (error) {
      console.error('Error fetching data:', error);
    }
  }

  useEffect(() => {


    const handleKeyDown = (e) => {
      const isStatus = (billData?.status === 'closed' || billData?.status === 'cancelled');
      if (isStatus) return;

      if (activeTab === 'order') {
        switch (e.key) {
          case 'F9':
            e.preventDefault();
            console.log(1);
            handleAddNormalCharge();
            break;
          case 'F10':
            e.preventDefault();
            console.log(2);
            handleAddDoctorCharge();
            break;
          case 'F11':
            e.preventDefault();
            console.log(3);
            handleAddBedCharge();
            break;
          case 'F12':
            e.preventDefault();
            console.log(4);
            handleAddCustomCharge();
            break;
          default:
            break;
        }
      } else if (activeTab == 'Paris') {
        switch (e.key) {
          case 'F7':
            //e.preventDefault();
            console.log(1);
            handlepayandclose();
            break;
          case 'F8':
            //e.preventDefault();
            console.log(4);
            handlepay();
          default:
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    // Clean up the event on unmount
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeTab, billData]);


  const handlepayandclose = async (e) => {
    setPaymentData({ ...paymentData, pay_and_close: e.target.value });
  }


  const handlepay = async (e) => {
    setPaymentData({ ...paymentData, pay: e.target.value });
  }



  // Calculate totals from orders
  const calculateTotals = (orders) => {
    console.log('amount calculate', orders);
    const sum = orders.reduce((acc, order) => acc + parseFloat(order.amount), 0);
    const discount = orders.reduce((acc, order) => acc + (parseFloat(order.discount) || 0), 0);
    const tax = orders.reduce((acc, order) => acc + (parseFloat(order.tax) || 0), 0);
    const paid = orders.length > 0 ? parseFloat(orders[0].paid ?? 0) : 0;
    const credit = orders.length > 0 ? parseFloat(orders[0].credit ?? 0) : 0;
    const advance = orders.length > 0 ? parseFloat(orders[0].advance ?? 0) : 0;

    const due = sum - discount - paid - credit;
    const net = sum - discount - paid - credit;

    setBilledAmount(sum);
    setDiscount(discount);
    setTax(tax);
    setPaidAmount(paid);
    setCredit(credit);
    setAdvanceAmount(advance);
    setDueAmount(due);
    setNetAmount(net);
    setPaymentData(prev => ({ ...prev, pay_amount: due }));
  };

  // Handle tab change
  const handleTabChange = (tabName) => {
    if (tabName == 'order') {
      //console.log(tabName);
      normal_items.current.focus();
    }
    setActiveTab(tabName);


  };



  // Validate payment
  const validatePayment = async () => {
    const advanceBalance = parseFloat(advancebalanceamount2);
    const paymentType = paymentData.payment_type;
    const payAmount = parseFloat(paymentData.pay_amount);

    // 1. Check Settlement warnings if there is a credit or advance balance
    if (paymentType === 'Settlement' && (creditBalanceamount > 0 || advanceBalance > 0)) {
      if (payAmount > netAmount) {
        await Swal.fire('Error', 'Pay Amount Is Greater than Bill Amount', 'error');
        return false;
      }

      let messageText = '';
      if (creditBalanceamount > 0 && advanceBalance > 0) {
        messageText = `Advance Amount Available RS${advanceBalance} and Credit Amount Available RS${creditBalanceamount}. Are You Sure Process with cash?`;
      } else if (creditBalanceamount > 0) {
        messageText = `Credit Amount Available RS${creditBalanceamount}. Are You Sure Process with cash?`;
      } else {
        messageText = `Advance Amount Available RS${advanceBalance}. Are You Sure Process with cash?`;
      }

      const result = await Swal.fire({
        title: 'Confirm Payment',
        text: messageText,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, process!',
        cancelButtonText: 'Cancel'
      });
      return result.isConfirmed;
    }

    // 2. Standard validation check fallbacks
    if (netAmount === payAmount && advanceBalance <= 0) {
      return true;
    } else if (advanceBalance <= 0 && payAmount <= netAmount) {
      return true;
    } else if (['Credit', 'Concession', 'Advance', 'TDS', 'insurance_Cheque'].includes(paymentType)) {
      return true;
    } else {
      await Swal.fire('Error', 'Pay Amount Is Greater than Bill Amount', 'error');
      return false;
    }
  };

  const handlecreditpaymentpage = () => {
    window.open(`${PUBLIC_URL}/billing_credit_outstanding2_list/${patient_id}`, '_blank');
  };


  // Handle add normal charge
  const handleAddNormalCharge = async (e) => {

    if (!selectedService) {
      alert("Please select a service item.");
      return;
    }
    setDisableNormalButton(true);
    setQuantity(1);
    normal_items.current.focus();
    try {

      const now = dayjs();

      const response = await axios.post(NODE_BASE_URL + '/bill_patient/add_order/add_order', {
        service_items: selectedService,
        order_date: normalOrderDate.format("YYYY-MM-DD"),
        order_time: now.format("HH:mm"),
        p_doctor: '',
        con_doctor: '',
        qty: quantity,
        bill_id: billData.bill_id,
        patient_id,
        visit_id,
        rate_plan: billData.rate_plan,
        username: username,
        access_group: access_group,
        normalremarks: normalremarks,
      });



      setOrders(response.data);
      calculateTotals(response.data);

      // Reset form
      setSelectedService('');
      setQuantity(1);
      normal_items.current.focus();
      setDisableNormalButton(false);
    } catch (error) {
      setDisableNormalButton(false);
      console.error('Error adding order:', error);
    }

  };

  const handleAddPrescribedTest = async (test) => {
    // Attempt to match the prescribed test with a service item in billing master
    const service = serviceItems.find(s =>
      s.name.toLowerCase().trim() === test.test_name.toLowerCase().trim()
    );

    if (!service) {
      Swal.fire('Match Not Found', `Could not find a billing service item matching "${test.test_name}". Please add it manually.`, 'warning');
      return;
    }

    try {
      const now = dayjs();
      const response = await axios.post(NODE_BASE_URL + '/bill_patient/add_order/add_order', {
        service_items: service.id,
        order_date: now.format("YYYY-MM-DD"),
        order_time: now.format("HH:mm"),
        p_doctor: '',
        con_doctor: '',
        qty: 1,
        bill_id: billData.bill_id,
        patient_id,
        visit_id,
        rate_plan: billData.rate_plan,
        username: username,
        access_group: access_group,
        normalremarks: test.remarks,
      });

      setOrders(response.data);
      calculateTotals(response.data);
      message.success(`Added ${test.test_name} to bill`);
    } catch (error) {
      console.error('Error adding prescribed test:', error);
      Swal.fire('Error', 'Failed to add the prescribed test to the bill.', 'error');
    }
  };

  const handleAddAllTests = async (labTests) => {
    setIsLoading(true);
    let successCount = 0;
    let failCount = 0;

    for (const test of labTests) {
      const service = serviceItems.find(s =>
        s.name.toLowerCase().trim() === test.test_name.toLowerCase().trim()
      );

      if (!service) {
        failCount++;
        continue;
      }

      try {
        const now = dayjs();
        const response = await axios.post(NODE_BASE_URL + '/bill_patient/add_order/add_order', {
          service_items: service.id,
          order_date: now.format("YYYY-MM-DD"),
          order_time: now.format("HH:mm"),
          p_doctor: '',
          con_doctor: '',
          qty: 1,
          bill_id: billData.bill_id,
          patient_id,
          visit_id,
          rate_plan: billData.rate_plan,
          username: username,
          access_group: access_group,
          normalremarks: test.remarks,
        });
        setOrders(response.data);
        calculateTotals(response.data);
        successCount++;
      } catch (error) {
        console.error(`Error adding test ${test.test_name}:`, error);
        failCount++;
      }
    }

    setIsLoading(false);
    if (successCount > 0) {
      message.success(`Successfully added ${successCount} tests to bill.`);
    }
    if (failCount > 0) {
      Swal.fire('Partial Success', `Added ${successCount} tests, but ${failCount} tests could not be matched or failed.`, 'warning');
    }
  };

  // Handle bed category selection
  const handleBedCategorySelect = async (selectedOption) => {
    setSelectedBedCategoryAssign(selectedOption);
    setSelectedWard('');
    setSelectedBed('');
    try {
      const response = await axios.get(BASE_URL + `/bed_ajax_category_new/${selectedOption}`);
      setWards(response.data);
    } catch (error) {
      console.error('Error fetching wards:', error);
    }
  };

  // Handle ward selection
  const handleWardSelect = async (selectedOption) => {
    setSelectedWard(selectedOption);
    setSelectedBed('');
    try {
      const response = await axios.get(BASE_URL + `/bed_ajax_wardno_new/${selectedOption}`);
      setBeds(response.data);
    } catch (error) {
      console.error('Error fetching beds:', error);
    }
  };

  // Handle bed assignment
  const handleBedAssign = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post(BASE_URL + '/bill_patient/assign_bed_new', {
        bed_category: selectedBedCategoryAssign,
        ward_no: selectedWard,
        bed_no: selectedBed,
        order_date: new Date().toISOString().split('T')[0],
        order_time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
        rate_plan: billData.rate_plan,
        bill_id: billData.bill_id,
        username: username
      });

      Swal.fire('Success', response.data.data, 'success');

      setSelectedWard('');
      setSelectedBed('');

    } catch (error) {
      console.error('Error assigning bed:', error);
    }
  };

  // Handle doctor charge
  const handleAddDoctorCharge = async (e) => {
    // e.preventDefault();

    // setSelectedDoctor('');
    // setSelectedConsultationType('');
    setDoctorAmount('');
    // setQuantity(1);
    setDisableDoctoraddButton(true);
    docter_docter.current.focus();

    try {
      const response = await axios.post(NODE_BASE_URL + '/bill_patient/doctor_custom_charge/doctor_custom_charge', {
        doctor_name: selectedDoctor,
        c_type: selectedConsultationType,
        amount: doctorAmount,
        qty: quantity,
        order_date: orderDateDoctor.format("YYYY-MM-DD"),
        rate_plan: billData.rate_plan,
        bill_id: billData.bill_id,
        patient_id,
        username: username,
        access_group: access_group,
      });

      // Refresh orders

      setOrders(response.data);
      calculateTotals(response.data);
      setDisableDoctoraddButton(false);

      // Reset form
      // setSelectedDoctor('');
      // setSelectedConsultationType('');
      // setDoctorAmount(0);
      // setQuantity(1);
      // docter_docter.current.focus();
    } catch (error) {
      setDisableDoctoraddButton(false);
      console.error('Error adding doctor charge:', error);
    }
  };

  const handleAddBedCharge = async (e) => {
    //e.preventDefault();
    //  setSelectedBedCategory('');
    //   setBadbadno('')
    //   setOrderDateBad('');
    //   setSelectedBed('');
    bad_bedCategoryRef.current.focus();
    setBadaddbutton(true);

    try {
      const response = await axios.post(NODE_BASE_URL + '/bill_patient/add_bed_charge/add_bed_charge', {
        bed_category: selectedBedCategory,

        bed_no: badbadno,
        qty: baddayas,
        order_date: orderDateBad,
        rate_plan: billData.rate_plan,
        bill_id: billData.bill_id,
        patient_id,
        username: username
      });
      // Refresh orders
      // const response = await axios.get(`/api/orders/${billData.bill_id}`);
      setOrders(response.data);
      calculateTotals(response.data);
      setBadaddbutton(false);
      // Reset form
      // setSelectedBedCategory('');

      // setBadbadno('')
      // setOrderDateBad('');
      // setSelectedBed('');
    } catch (error) {
      setBadaddbutton(false);
      console.error('Error adding bed charge:', error);
    }
  };


  // Handle custom charge
  const handleAddCustomCharge = async (e) => {
    //e.preventDefault();
    setDisableCustomButton(true);
    custom_deptRef.current.focus();

    try {
      const response = await axios.post(NODE_BASE_URL + '/bill_patient/add_custom_charge/add_custom_charge', {
        service_group: selectedServiceGroup,
        service_sub_group: selectedServiceSubGroup,
        service_name: selectedCustomService,
        descr: customDescription,
        amount: customAmount,
        qty: customQuantity,
        order_date: customeorderDate,
        rate_plan: billData.rate_plan,
        bill_id: billData.bill_id,
        patient_id,
        visit_id,
        username: username
      });

      if (response.data?.error) {
        Swal.fire('Error', response.data.error, 'error');
        setDisableCustomButton(false);
        return;
      }

      // Refresh orders
      // const ordersRes = await axios.get(`/api/orders/${billData.bill_id}`);
      setOrders(response.data);
      calculateTotals(response.data);
      setDisableCustomButton(false);

      // Reset form
      // setSelectedServiceGroup('');
      // setSelectedServiceSubGroup('');
      // setCustomDescription('');
      setCustomQuantity(1)
      setCustomAmount('');
      //setQuantity(1);
    } catch (error) {
      setDisableCustomButton(false);
      console.error('Error adding custom charge:', error);
    }
  };

  // Handle payment mode change
  const handlePaymentModeChange = (value) => {
    const mode = value;
    setPaymentData(prev => ({
      ...prev,
      payment_mode: mode,
      payment_date: mode === 'Cheque' || mode === 'insurance_Cheque' ?
        new Date().toISOString().split('T')[0] :
        new Date().toISOString().split('T')[0]
    }));
  };


  const handleRemove = async (id) => {
    const confirmed = window.confirm("Are you sure you want to delete this charge?");
    if (!confirmed) return;

    setIsremove(true);

    try {
      const data = {
        id: id,
        bill_id,
        patient_id,
        username: username
      }

      const response = await axios.post(NODE_BASE_URL + `/bill_patient/charge_delete/charge_delete`, data);
      setOrders(response.data);
      calculateTotals(response.data);
      // Reset form
      setSelectedServiceGroup('');
      setSelectedServiceSubGroup('');
      setCustomDescription('');
      setCustomAmount('');
      setQuantity(1);
      setIsremove(false);
    } catch (error) {
      console.log('data', error);
      setIsremove(false);
    }
  };


  // Handle payment form submit
  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const isValidPayment = await validatePayment();
    if (!isValidPayment) {
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await axios.post(BASE_URL + '/payment_order_new_final', {
        ...paymentData,
        bill_id: billData.bill_id,
        patient_id,
        visit_id,
        username: username,
        access_group: access_group
      });


      console.log('data response', response);
      console.log('data response 545', response.data.message);
      setPaymentData({
        ...paymentData,
        pay_and_close: '',
        pay: '',
        payment_type: 'Settlement',
        payment_mode: 'Cash'
      });

      if (response.data.message == 'Success') {
        // alert(1);
        await fetchData();
        await fetchOrderInfo();
      }


      // setOrders(response.data);
      // calculateTotals(response.data);

      //alert('Payment successful!');
      Swal.fire('Success', response.data.data, 'success');
      setIsSubmitting(false);
    } catch (error) {
      console.error('Payment error:', error);
      setIsSubmitting(false);
      //alert('Payment failed!');
      Swal.fire('Error', error?.response?.data?.message || "Error fetching data", 'error');
    }
  };


  const handleselectservice = (value, option) => {
    setSelectedService(value);

    // Optional: Wait for state to set before submitting
    setTimeout(() => {
      normal_click.current?.focus();
    }, 100);
  };

  const handleSelectedCustomService = (value, option) => {
    setSelectedCustomService(value);
  };


  const handleDocterSelect = (value, option) => {
    setSelectedDoctor(value);
  }

  const handleKeydownNormal = (e, nextRef, prevRef) => {
    if (e.key === 'Enter' || e.key === 'Tab') {
      e.preventDefault();
      nextRef.current?.focus();
    } else if (e.ctrlKey && e.key === 'ArrowRight') {
      nextRef.current?.focus();
    } else if (e.ctrlKey && e.key === 'ArrowLeft') {
      prevRef.current?.focus();
    }
  };

  const handleKeydown = (e, nextRef, prevRef) => {
    if (e.key === 'Enter' || e.key === 'Tab') {
      e.preventDefault();
      nextRef.current?.focus();
    } else if (e.ctrlKey && e.key === 'ArrowRight') {
      nextRef.current?.focus();
    } else if (e.ctrlKey && e.key === 'ArrowLeft') {
      prevRef.current?.focus();
    }
  };

  const handleKeydownBadCharge = (e, nextRef, prevRef) => {
    if (e.key === 'Enter' || e.key === 'Tab') {
      e.preventDefault();
      nextRef?.current?.focus();
    } else if (e.ctrlKey && e.key === 'ArrowRight') {
      nextRef.current?.focus();
    } else if (e.ctrlKey && e.key === 'ArrowLeft') {
      prevRef.current?.focus();
    }
  };

  const handleKeydownCustome = (e, nextRef, prevRef) => {
    if (e.key === 'Enter' || e.key === 'Tab') {
      e.preventDefault();
      nextRef?.current?.focus();
    } else if (e.ctrlKey && e.key === 'ArrowRight') {
      nextRef.current?.focus();
    } else if (e.ctrlKey && e.key === 'ArrowLeft') {
      prevRef.current?.focus();
    }
  };

  const handelCancelclick = (e) => {
    e.preventDefault();
    if (!reason.trim()) return;

    const data = {
      patient_id: patient_id,
      bill_id: bill_id,
      c_time: cancelDate,
      c_date: cancelTime,
      c_reason: reason,
      username: username,
    }

    const response = axios.post(BASE_URL + '/bill_patient/cancel_bill_form_new', data).then((res) => {

      const respo = res.data;

      if (respo.message == 'Success') {
        fetchData();
        fetchOrderInfo();
        setShow(false);
      }

    }).catch((error) => {

    }).finally(() => {

    });


  };


  const handleSubmit = () => {

  }

  const isStatus = (billData?.status == 'closed' || billData?.status == 'cancelled');



  // Render functions
  const renderPatientInfo = () => (
    <div className="tabcontent" style={{ display: activeTab === 'London' ? 'block' : 'none' }}>
      <table className="table table-bordered">
        <thead>
          <tr className="table-primary">
            <th>Patient id</th>
            <th>Patient Name</th>
            <th>Patient Age</th>
            <th>Patient Gender</th>
            <th>Visit Type</th>
            <th>Patient Phone</th>
            <th>Doctor Name</th>
            <th>Open Date</th>
            <th>Bill Type</th>
            <th>Bill Id</th>
            <th>Bill Amount</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>{patientData?.patient_id}</td>
            <td>{`${patientData?.title} ${patientData?.first_name}`}</td>
            <td>{patientData?.age}</td>
            <td>{patientData?.gender}</td>
            <td>{patientData?.visit_type}</td>
            <td>{patientData?.mobile_number}</td>
            <td>{patientData?.cosulting_doctor}</td>
            <td>{patientData?.consulting_date}</td>
            <td>{patientData?.bill_type}</td>
            <td>{patientData?.bill_id}</td>
            <td>{patientData?.total}</td>
            <td>{patientData?.status}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );

  const renderBilling = () => (
    <div className="tabcontent" style={{ display: activeTab === 'Paris' ? 'block' : 'none' }}>
      {/* Billing content */}
      <div className="d-flex flex-wrap align-items-center gap-3 mt-2 mb-2 w-100" style={{ borderBottom: '1px solid #e0e0eb', paddingBottom: '15px' }}>
        <div className="d-flex align-items-center">
          <Form.Item label="Open Bills" style={{ marginBottom: 0 }}>
            <Select
              style={{ width: 150 }}
              value={selectbillData}
              onChange={(value) => { setSelectBillData(value) }}
            >
              <Option value={billData?.bill_id}>
                {billData?.bill_id}
              </Option>
            </Select>
          </Form.Item>
        </div>

        <div className="d-flex align-items-center">
          <Form.Item label="Closed/Finalized/Cancelled Bills:" style={{ marginBottom: 0 }}>
            <Select
              style={{ width: 150 }}
              value={selectedBillId}
              onChange={(value) => { setSelectedBillId(value) }}
            >
              <Option value="">Select</Option>
              {
                allclosedbill.map((item, index) => (
                  <Option key={item.bill_id} value={item.bill_id}>
                    {item.bill_id}
                  </Option>
                ))
              }
            </Select>
          </Form.Item>
        </div>

        <div className="d-flex align-items-center gap-2">
          <Form.Item label="Doctor:" style={{ marginBottom: 0 }}>
            <Select
              style={{ width: 200 }}
              value={selectedDoctorChange}
              onChange={(value) => { setSelectedDoctorChange(value) }}
            >
              {
                doctors.map((item, index) => (
                  <Option key={item.doc_id} value={item.doc_id}>
                    {item.doc_name}
                  </Option>
                ))
              }
            </Select>
          </Form.Item>
          <Button
            type="primary"
            onClick={handleUpdateDoctor}
            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', height: '32px' }}
          >
            Update
          </Button>
        </div>

        <div className="ms-auto d-flex gap-3 align-items-center">
          <a
            href={`${PUBLIC_URL}/order_delete_histroy/${patient_id}/${billData?.bill_id}`}
            className="btn btn-sm btn-outline btn-outline-success"
            target="_blank"
          >
            Patient Order History
          </a>

          <span style={{ display: isStatus ? 'none' : 'inline-block' }} id="total_cancel">
            <button className="btn btn-sm btn-danger" name="cancel" onClick={() => setShow(true)} value="cancel" data-toggle="modal" data-target="#cancel_form">
              Cancel Total Bill
            </button>
          </span>
          <span style={{ display: isStatus ? 'inline-block' : 'none' }} id="refund2">
            <a
              href={`${PUBLIC_URL}/cancel_bill_refund/${billData?.bill_id}/${billData?.patient_id}`}
              className="btn btn-sm btn-danger"
              style={{ color: 'white' }}
              target="_blank"
              rel="noopener noreferrer"
              id="refund"
            >
              Cancel Order & Refund
            </a>
          </span>
        </div>
      </div>

      {/* Bill Details */}
      <center>
        <h6 style={{ marginTop: '10px', fontWeight: 'bold', fontSize: '20px' }}>
          Bill Details
        </h6>
      </center>

      <Descriptions bordered column={3} size="small">
        <Descriptions.Item label={<b>Bill Id (type)</b>}>{billData?.bill_id}</Descriptions.Item>
        <Descriptions.Item label={<b>Open Date</b>}>{billData?.created_at ? dayjs(billData.created_at).format('YYYY-MM-DD hh:mm A') : ''}</Descriptions.Item>
        <Descriptions.Item label={<b>Patient Id</b>}>{patient_id}</Descriptions.Item>
        <Descriptions.Item label={<b>Consultation Type</b>}>{categoryname}</Descriptions.Item>
        <Descriptions.Item label={<b>Rate Plan</b>}>{orgname}</Descriptions.Item>
        <Descriptions.Item label={<b>Billed Bed Type</b>}>{/* Add value here */}</Descriptions.Item>
        <Descriptions.Item label={<b>Bill Status</b>}>{billData?.status}</Descriptions.Item>
        <Descriptions.Item label={<b>Payment Status</b>}>{billData?.payment_status}</Descriptions.Item>
        <Descriptions.Item label={<b>Visit Id</b>}>{visit_id}</Descriptions.Item>
      </Descriptions>


      {/* Total Order */}
      <center><h6 style={{ marginTop: '10px', fontWeight: 'bold', fontSize: '20px' }}>Total Order</h6></center>
      <div id="bill_order">
        <table className="table table-striped">
          <thead>
            <tr style={{ backgroundColor: 'rgb(78 213 87 / 92%)' }}>
              <th style={{ backgroundColor: '#217226eb', color: '#F9F9F9', fontWeight: 'bold' }}>SL</th>
              <th style={{ backgroundColor: '#217226eb', color: '#F9F9F9', fontWeight: 'bold' }}>Date</th>
              <th style={{ backgroundColor: '#217226eb', color: '#F9F9F9', fontWeight: 'bold' }}>Order Id</th>
              <th style={{ backgroundColor: '#217226eb', color: '#F9F9F9', fontWeight: 'bold' }}>Head</th>
              <th style={{ backgroundColor: '#217226eb', color: '#F9F9F9', fontWeight: 'bold' }}>Code</th>
              <th style={{ backgroundColor: '#217226eb', color: '#F9F9F9', fontWeight: 'bold' }}>Description</th>
              <th style={{ backgroundColor: '#217226eb', color: '#F9F9F9', fontWeight: 'bold' }}>Details</th>
              <th style={{ backgroundColor: '#217226eb', color: '#F9F9F9', fontWeight: 'bold' }}>Remarks</th>
              <th style={{ backgroundColor: '#217226eb', color: '#F9F9F9', fontWeight: 'bold' }}>Rate</th>
              <th style={{ backgroundColor: '#217226eb', color: '#F9F9F9', fontWeight: 'bold' }}>Qty</th>
              <th style={{ backgroundColor: '#217226eb', color: '#F9F9F9', fontWeight: 'bold' }}>Discount</th>
              <th style={{ backgroundColor: '#217226eb', color: '#F9F9F9', fontWeight: 'bold' }}>Tax</th>
              <th style={{ backgroundColor: '#217226eb', color: '#F9F9F9', fontWeight: 'bold' }}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order, index) => (
              <tr key={order.charge_id}>
                <td>{index + 1}</td>
                <td>{order.order_date}</td>
                <td>{order.charge_id}</td>
                <td>{order.service_group_name}</td>
                <td></td>
                <td>{order.act_description}</td>
                <td>{order.act_remarks}</td>
                <td>{order.remarks}</td>
                <td>{order.act_rate}</td>
                <td>{order.act_quantity}</td>
                <td></td>
                <td>{order.tax}</td>
                <td>{order.amount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Total Bill Amount */}
      <center><h6 style={{ marginTop: '20px', fontWeight: 'bold', fontSize: '20px' }}>Total Bill Amount</h6></center>
      <div className="row" style={{ borderBottom: '1px solid #e0e0eb' }}>
        <div className="col">
          <table className="table table-striped">
            <thead>
              <tr style={{ backgroundColor: '#2737439c' }}>
                <th style={{ backgroundColor: '#2737439c', color: '#F9F9F9', fontWeight: 'bold' }}>Billed Amount</th>
                <th style={{ backgroundColor: '#2737439c', color: '#F9F9F9', fontWeight: 'bold' }}>Discounts</th>
                <th style={{ backgroundColor: '#2737439c', color: '#F9F9F9', fontWeight: 'bold' }}>Tax Amount</th>
                <th style={{ backgroundColor: '#2737439c', color: '#F9F9F9', fontWeight: 'bold' }}>Credit</th>
                <th style={{ backgroundColor: '#2737439c', color: '#F9F9F9', fontWeight: 'bold' }}>Patient Advance Amount</th>
                <th style={{ backgroundColor: '#2737439c', color: '#F9F9F9', fontWeight: 'bold' }}>Patient Tax</th>
                <th style={{ backgroundColor: '#2737439c', color: '#F9F9F9', fontWeight: 'bold' }}>Patient Payments</th>
                <th style={{ backgroundColor: '#2737439c', color: '#F9F9F9', fontWeight: 'bold' }}>Patient Due</th>
                <th style={{ backgroundColor: '#2737439c', color: '#F9F9F9', fontWeight: 'bold' }}>Net Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>{billedAmount}</td>
                <td>{discount}</td>
                <td>{tax}</td>
                <td>{credit}</td>
                <td>{advanceAmount}</td>
                <td>0</td>
                <td>{paidAmount}</td>
                <td>{dueAmount}</td>
                <td>{netAmount}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>


      <center>
        <h6 style={{ marginTop: '20px', fontWeight: 'bold', fontSize: '16px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          Payments
          {advanceamount2 - advancebalance2 - Math.abs(advancereefund2) > 0 && (
            <span>
              (Advance:&nbsp;
              <span style={{ color: 'blue' }}>
                {advanceamount2 - advancebalance2 - Math.abs(advancereefund2)} Rs
              </span>
              )
            </span>
          )}
          {creditBalanceamount > 0 && (
            <span style={{ cursor: 'pointer' }} onClick={handlecreditpaymentpage}>
              (Credit:&nbsp;
              <span style={{ color: 'red', textDecoration: 'underline' }}>
                {creditBalanceamount} Rs
              </span>
              )
            </span>
          )}
          {pendingAmount > 0 && (
            <span>
              (Pending Balance:&nbsp;
              <span style={{ color: '#d62cda' }}>
                {pendingAmount} Rs
              </span>
              )
            </span>
          )}
        </h6>
      </center>

      <div style={{ borderBottom: '1px solid #e0e0eb', padding: '10px', marginBottom: '40px' }}>
        <form onSubmit={handlePaymentSubmit}>
          {/* Hidden Inputs */}
          <input type="hidden" value={billData?.bill_id} name="bill_id" />
          <input type="hidden" value={patient_id} name="patient_id" />
          <input type="hidden" value={visit_id} name="visit_id" />

          <Descriptions
            //title="Payment Entry"
            bordered
            column={3}
            size="small"
            style={{ marginBottom: '50px' }}
          >
            <Descriptions.Item label={<b>Date</b>}>
              <Input
                type="date"
                value={paymentData.payment_date}
                name="payment_date"
                onChange={(e) =>
                  setPaymentData({ ...paymentData, payment_date: e.target.value })
                }
                disabled={paymentData.payment_mode === 'Cash' || paymentData.payment_mode === 'Bank'}
              />
            </Descriptions.Item>

            <Descriptions.Item label={<b>Time</b>}>
              <Input
                type="text"
                name="payment_time"
                value={paymentData.payment_time}
                readOnly
              />
            </Descriptions.Item>

            <Descriptions.Item label={<b>Pay Amount</b>}>
              <Input
                type="number"
                name="pay_amount"
                value={paymentData.pay_amount}
                onChange={(e) =>
                  setPaymentData({ ...paymentData, pay_amount: e.target.value })
                }
                required
              />
            </Descriptions.Item>

            <Descriptions.Item label={<b>Payment Type</b>}>
              <Select
                value={paymentData.payment_type}
                onChange={(value) =>
                  setPaymentData({ ...paymentData, payment_type: value })
                }
                style={{ width: '100%' }}
              >
                <Option value="Settlement">Settlement</Option>
                <Option value="Credit">Credit</Option>
                <Option value="Concession">Concession</Option>
                <Option value="Advance">Advance</Option>
                {isClaim == 1 && <Option value="TDS">TDS</Option>}
              </Select>
            </Descriptions.Item>

            <Descriptions.Item label={<b>Counter</b>}>
              <Input type="text" readOnly value="BILLING COUNTER" name="bill_counter" />
            </Descriptions.Item>

            <Descriptions.Item label={<b>Payment Mode</b>}>
              <Select
                value={paymentData.payment_mode}
                onChange={handlePaymentModeChange}
                style={{ width: '100%' }}
              >
                <Option value="Cash">Cash</Option>
                <Option value="Cheque">Cheque</Option>
                <Option value="Bank">Bank</Option>
                {isClaim == 1 && <Option value="insurance_Cheque">Insurance Cheque</Option>}
                {isClaim == 1 && <Option value="TDS">TDS</Option>}
              </Select>
            </Descriptions.Item>

            {/* Cheque Fields */}
            {(paymentData.payment_mode === 'Cheque' ||
              paymentData.payment_mode === 'insurance_Cheque') && (
                <>
                  <Descriptions.Item label={<b>Cheque Number</b>}>
                    <Input
                      name="cheque_number"
                      value={paymentData.cheque_number}
                      onChange={(e) =>
                        setPaymentData({ ...paymentData, cheque_number: e.target.value })
                      }
                    />
                  </Descriptions.Item>

                  <Descriptions.Item label={<b>Cheque Date</b>}>
                    <Input
                      type="date"
                      name="cheque_date"
                      value={paymentData.cheque_date}
                      onChange={(e) =>
                        setPaymentData({ ...paymentData, cheque_date: e.target.value })
                      }
                    />
                  </Descriptions.Item>

                  <Descriptions.Item label={<b>Reference No</b>}>
                    <Input
                      name="cheque_ref"
                      value={paymentData.cheque_ref}
                      onChange={(e) =>
                        setPaymentData({ ...paymentData, cheque_ref: e.target.value })
                      }
                    />
                  </Descriptions.Item>
                </>
              )}

            {/* Bank Fields */}
            {paymentData.payment_mode === 'Bank' && (
              <>
                <Descriptions.Item label={<b>Account Number</b>}>
                  <Input
                    name="ac_number"
                    value={paymentData.ac_number}
                    onChange={(e) =>
                      setPaymentData({ ...paymentData, ac_number: e.target.value })
                    }
                  />
                </Descriptions.Item>

                <Descriptions.Item label={<b>Account Name</b>}>
                  <Input
                    name="ac_name"
                    value={paymentData.ac_name}
                    onChange={(e) =>
                      setPaymentData({ ...paymentData, ac_name: e.target.value })
                    }
                  />
                </Descriptions.Item>

                <Descriptions.Item label={<b>Reference No</b>}>
                  <Input
                    name="ac_ref"
                    value={paymentData.ac_ref}
                    onChange={(e) =>
                      setPaymentData({ ...paymentData, ac_ref: e.target.value })
                    }
                  />
                </Descriptions.Item>
              </>
            )}
          </Descriptions>


          {/* Buttons */}
          <div className="d-flex justify-content-center flex-wrap gap-4 mt-4">
            <button
              type="submit"
              style={{ width: '10%', borderRadius: '16px' }}
              className="btn btn-sm btn-success"
              name="pay_and_close"
              disabled={isStatus || isSubmitting}
              value="pay_and_close"
              onClick={handlepayandclose}
            >
              Pay and Close
            </button>
            {/* <Button htmlType='submit' style={{ width: '10%' }} className="btn btn-sm btn-success" disabled={isStatus} value="pay_and_close" name="pay_and_close" shape="round" size='middle' onClick={handlepayandclose}>
               Pay and Close
            </Button> */}
            <button
              type="submit"
              style={{ width: '10%', borderRadius: '16px' }}
              className="btn btn-sm btn-primary"
              name="pay"
              disabled={isStatus || isSubmitting}
              value="pay"
              onClick={handlepay}
            >
              Pay
            </button>
            <a
              href={`${PUBLIC_URL}/bill_print/${patient_id}/${billData?.bill_id}`}
              target="_blank"
              className="btn btn-sm btn-info"
              style={{ borderRadius: '10px' }}
            >
              Bill Print
            </a>
            <a
              href={`${PUBLIC_URL}/detail_bill_print/${patient_id}/${billData?.bill_id}`}
              target="_blank"
              className="btn btn-sm btn-info"
              style={{ borderRadius: '10px' }}
            >
              Detail Bill Print
            </a>
            <a
              href={`${PUBLIC_URL}/normal_bill_receipt/${patient_id}/${billData?.bill_id}`}
              target="_blank"
              className="btn btn-sm btn-info"
              style={{ borderRadius: '10px' }}
            >
              Print Receipt
            </a>
            <a
              href={`${PUBLIC_URL}/detail_bill_print_dotmatrix/${patient_id}/${billData?.bill_id}`}
              target="_blank"
              className="btn btn-sm btn-info"
              style={{ borderRadius: '10px' }}
            >
              EPSON Print
            </a>
          </div>
        </form>
      </div>

      <Modal
        title="Cancel Bill"
        open={show}
        onCancel={() => setShow(false)}
        footer={null}
        centered
      >
        <Form layout="vertical" onFinish={handleSubmit}>
          <div className="row">
            <div className="col-md-4">
              <Form.Item label="Patient ID">
                <Input value={patient_id} readOnly />
              </Form.Item>
            </div>
            <div className="col-md-4">
              <Form.Item label="Bill ID">
                <Input value={billData.bill_id} readOnly />
              </Form.Item>
            </div>
            <div className="col-md-4">
              <Form.Item label="Cancel Date">
                <Input value={cancelDate} readOnly />
              </Form.Item>
            </div>
          </div>

          <div className="row">
            <div className="col-md-4">
              <Form.Item label="Cancel Time">
                <Input value={cancelTime} readOnly />
              </Form.Item>
            </div>
            <div className="col-md-8">
              <Form.Item label="Cancel Reason" required>
                <Input
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  required
                />
              </Form.Item>
            </div>
          </div>

          <div style={{ textAlign: 'center' }}>
            <Button type="primary" onClick={handelCancelclick} htmlType="submit" size="middle">
              Cancel
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );

  const renderAddOrder = () => (
    <div className="tabcontent" style={{ display: activeTab === 'order' ? 'block' : 'none' }}>
      {
        doctorPrescription && doctorPrescription.length > 0 && (
          <div className='d-flex justify-content-end'>
            <button
              className="btn btn-sm btn-warning"
              style={{ borderRadius: '16px' }}
              onClick={() => setIsPrescriptionModalVisible(true)}
            >
              Doctor's Prescription
            </button>
          </div>
        )
      }

      <Modal
        title={selectedVisitId ? `Lab Tests for Visit: ${selectedVisitId}` : "Patient Prescription History"}
        open={isPrescriptionModalVisible}
        onCancel={() => {
          setIsPrescriptionModalVisible(false);
          setSelectedVisitId(null);
        }}
        footer={selectedVisitId ? [
          <Button key="back" onClick={() => setSelectedVisitId(null)}>
            Back to History
          </Button>,
          <Button
            key="addAll"
            type="primary"
            onClick={() => {
              const presc = doctorPrescription.find(p => p.doc_visit_id === selectedVisitId);
              if (presc) {
                try {
                  const tests = JSON.parse(presc.lab_tests || '[]');
                  handleAddAllTests(tests);
                } catch (e) {
                  message.error("Error parsing tests");
                }
              }
            }}
          >
            Add All to Bill
          </Button>
        ] : null}
        width={selectedVisitId ? 800 : 900}
      >
        {!selectedVisitId ? (
          <div className="table-responsive">
            <table className="table table-hover table-bordered">
              <thead className="table-light">
                <tr>
                  <th>Date</th>
                  <th>Doctor's Visit ID</th>
                  <th>Doctor</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {doctorPrescription && doctorPrescription.length > 0 ? (
                  doctorPrescription.map((presc, idx) => (
                    <tr key={idx}>
                      <td>{dayjs(presc.created_at).format('DD-MM-YYYY HH:mm')}</td>
                      <td>{presc.doc_visit_id}</td>
                      <td>{presc.doctor_name}</td>
                      <td>
                        <Button
                          type="link"
                          onClick={() => setSelectedVisitId(presc.doc_visit_id)}
                        >
                          View Tests
                        </Button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="text-center">No prescriptions found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-bordered">
              <thead className="table-light">
                <tr>
                  <th>Test Code</th>
                  <th>Test Name</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {(() => {
                  const presc = doctorPrescription.find(p => p.doc_visit_id === selectedVisitId);
                  if (presc) {
                    try {
                      const labTestsList = JSON.parse(presc.lab_tests || '[]');
                      if (labTestsList.length === 0) return <tr><td colSpan="3" className="text-center">No tests prescribed for this visit</td></tr>;
                      return labTestsList.map((test, index) => (
                        <tr key={index}>
                          <td>{test.test_code}</td>
                          <td>
                            {test.test_name}
                            {test.remarks && <span style={{ marginLeft: "8px", fontStyle: "italic", color: "#666" }}>({test.remarks})</span>}
                          </td>
                          <td>
                            <Button
                              type="primary"
                              size="small"
                              onClick={() => handleAddPrescribedTest(test)}
                            >
                              Add to Bill
                            </Button>
                          </td>
                        </tr>
                      ));
                    } catch (e) {
                      return <tr><td colSpan="3" className="text-center text-danger">Error parsing lab tests</td></tr>;
                    }
                  }
                  return <tr><td colSpan="3" className="text-center">Prescription not found</td></tr>;
                })()}
              </tbody>
            </table>
          </div>
        )}
      </Modal>
      <div id="order_test" style={{ marginBottom: '20px', marginTop: '20px' }}></div>
      <div id="bill_order">
        {!isStatus && (
          <div>
            <table className="table table-striped">
              <thead>
                <tr style={{ backgroundColor: 'rgb(78 213 87 / 92%)' }}>
                  <th style={{ backgroundColor: '#217226eb', color: '#F9F9F9', fontWeight: 'bold' }}>SL</th>
                  <th style={{ backgroundColor: '#217226eb', color: '#F9F9F9', fontWeight: 'bold' }}>Date</th>
                  <th style={{ backgroundColor: '#217226eb', color: '#F9F9F9', fontWeight: 'bold' }}>Order Id</th>
                  <th style={{ backgroundColor: '#217226eb', color: '#F9F9F9', fontWeight: 'bold' }}>Head</th>
                  <th style={{ backgroundColor: '#217226eb', color: '#F9F9F9', fontWeight: 'bold' }}>Code</th>
                  <th style={{ backgroundColor: '#217226eb', color: '#F9F9F9', fontWeight: 'bold' }}>Description</th>
                  <th style={{ backgroundColor: '#217226eb', color: '#F9F9F9', fontWeight: 'bold' }}>Details</th>
                  <th style={{ backgroundColor: '#217226eb', color: '#F9F9F9', fontWeight: 'bold' }}>Remarks</th>
                  <th style={{ backgroundColor: '#217226eb', color: '#F9F9F9', fontWeight: 'bold' }}>Rate</th>
                  <th style={{ backgroundColor: '#217226eb', color: '#F9F9F9', fontWeight: 'bold' }}>Qty</th>
                  <th style={{ backgroundColor: '#217226eb', color: '#F9F9F9', fontWeight: 'bold' }}>Discount</th>
                  <th style={{ backgroundColor: '#217226eb', color: '#F9F9F9', fontWeight: 'bold' }}>Tax</th>
                  <th style={{ backgroundColor: '#217226eb', color: '#F9F9F9', fontWeight: 'bold' }}>Amount</th>
                  <th style={{ backgroundColor: '#217226eb', color: '#F9F9F9', fontWeight: 'bold' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order, index) => (
                  <tr key={order.charge_id}>
                    <td>{index + 1}</td>
                    <td>{order.order_date}</td>
                    <td>{order.charge_id}</td>
                    <td>{order.service_group_name}</td>
                    <td></td>
                    <td>{order.act_description}</td>
                    <td>{order.act_remarks}</td>
                    <td>{order.remarks}</td>
                    <td>{order.act_rate}</td>
                    <td>{order.act_quantity}</td>
                    <td></td>
                    <td>{order.tax}</td>
                    <td>{order.amount}</td>
                    <td>
                      {/* <MdDeleteForever color='red' size={20} disabled={isremove} onClick={(e) =>handleRemove(order.charge_id)} /> */}
                      <button
                        onClick={() => handleRemove(order.charge_id)}
                        disabled={isremove}
                        style={{
                          background: 'none',
                          border: 'none',
                          padding: 0,
                          cursor: isremove ? 'not-allowed' : 'pointer',
                        }}
                      >
                        <MdDeleteForever color={isremove ? 'gray' : 'red'} size={20} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colspan={12}><b style={{ float: 'right' }}>Total Amount :</b></td>
                  <td colspan={2}>{orders.reduce((acc, curr) => acc + parseFloat(curr.amount || 0), 0).toFixed(2)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>

      {isLoading && (
        <center>
          <div className="loader">
            <div className="loader-inner">
              <div className="loader-line-wrap">
                <div className="loader-line"></div>
              </div>
              <div className="loader-line-wrap">
                <div className="loader-line"></div>
              </div>
              <div className="loader-line-wrap">
                <div className="loader-line"></div>
              </div>
              <div className="loader-line-wrap">
                <div className="loader-line"></div>
              </div>
              <div className="loader-line-wrap">
                <div className="loader-line"></div>
              </div>
            </div>
          </div>
        </center>
      )}

      <div className="row" style={{ borderBottom: '1px solid #e0e0eb' }}>
        <div className="col mt-3 mb-2">
          {/* Normal Charges Form */}
          <form id="order_form" style={{ borderBottom: '1px dashed black' }} onSubmit={(e) => {
            e.preventDefault();
            handleAddNormalCharge();
          }}>
            <center><h6 style={{ fontWeight: 'bold', fontSize: '19px' }}><b>Normal Charges</b></h6></center>

            <input type="hidden" value={billData?.rate_plan} id="rate_plan2" />
            <input type="hidden" value={billData?.bill_id} id="bill_id2" />
            <input type="hidden" value={patient_id} id="patient_id2" />
            <input type="hidden" value={visit_id} id="visit_id2" />

            <div className="row align-items-end mb-3">
              <div className="col-md-4">
                <label style={{ fontWeight: 'bold' }}>
                  Items <span style={{ color: 'red' }}>*</span>:
                </label>
                <Select
                  showSearch
                  placeholder="Select service"
                  className="custom-green-select"
                  optionFilterProp="children"
                  onChange={handleselectservice}
                  value={selectedService}
                  style={{ width: '100%' }}
                  filterOption={(input, option) =>
                    option.children.toLowerCase().includes(input.toLowerCase())
                  }
                  dropdownStyle={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #00a65a',
                  }}
                  ref={normal_items}
                  onKeyDown={(e) => handleKeydownNormal(e, normal_date, normal_items)}
                >
                  {serviceItems.map(item => (
                    <Option key={item.id} value={item.id}>
                      {item.name}
                    </Option>
                  ))}
                </Select>
              </div>

              <div className="col-md-4">
                <label style={{ fontWeight: 'bold' }}>
                  Order Date <span style={{ color: 'red' }}>*</span>:
                </label>
                <DatePicker
                  //showTime
                  format="YYYY-MM-DD"
                  value={normalOrderDate}
                  onChange={(value) => setNormalOrderDate(value)}
                  className="form-control"
                  ref={normal_date}
                  onKeyDown={(e) => handleKeydownNormal(e, normal_qty, normal_items)}
                />
              </div>

              <div className="col-md-4">
                <label style={{ fontWeight: 'bold' }}>Qty <span style={{ color: 'red' }}>*</span>:</label>
                <input
                  type="number"
                  className="form-control"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  step="0.1"
                  maxLength="5"
                  ref={normal_qty}
                  onKeyDown={(e) => handleKeydownNormal(e, remarks_ref, normal_date)}
                  required
                />
              </div>

              <div className="col-md-4">
                <label style={{ fontWeight: 'bold' }}>Remarks:</label>
                <input
                  type="text"
                  className="form-control"
                  value={normalremarks}
                  onChange={(e) => setNormalRemarks(e.target.value)}
                  maxLength={255}
                  ref={remarks_ref}
                  onKeyDown={(e) => handleKeydownNormal(e, normal_click, normal_qty)}
                />
              </div>

            </div>
            <center>
              <div className="col-md-3 mb-3">
                <button type="submit" style={{ width: '10%', borderRadius: '16px' }} disabled={isStatus || disableNormalButton} className="btn btn-sm btn-primary w-100" ref={normal_click}>
                  Add Order
                </button>
              </div>
            </center>
          </form>

          {/* Doctor Charges Form */}
          <form id="doctor_custom_form" onSubmit={(e) => {
            e.preventDefault();
            handleAddDoctorCharge();
          }
          }>
            <center className='mb-4 mt-4'><h6 style={{ fontWeight: 'bold', fontSize: '19px' }}><b>Doctor Charges</b></h6></center>

            <input type="hidden" value={billData?.rate_plan} id="rate_plan12" />
            <input type="hidden" value={billData?.bill_id} id="bill_id12" />

            <div className="row mb-4">
              <div className="col-md-3">
                <label style={{ fontWeight: 'bold' }}>Doctor <span style={{ color: 'red' }}>*</span></label>
                <Select
                  showSearch
                  options={doctors.map(doctor => ({
                    value: doctor.doc_name,
                    label: doctor.doc_name
                  }))}
                  style={{ width: '100%' }}
                  //onChange={(selected) => setSelectedDoctor(selected)}
                  onChange={handleDocterSelect}
                  filterOption={(input, option) =>
                    option.label.toLowerCase().includes(input.toLowerCase())
                  }
                  value={
                    selectedDoctor
                      ? { value: selectedDoctor, label: selectedDoctor }
                      : null
                  }
                  placeholder="Select doctor"
                  ref={docter_docter}
                  onKeyDown={(e) => handleKeydown(e, docter_consultation, null)}
                />
              </div>

              <div className="col-md-3">
                <label style={{ fontWeight: 'bold' }}>Consultation Type <span style={{ color: 'red' }}>*</span></label>
                <Select
                  showSearch
                  options={consultationTypes.map(type => ({
                    value: type.consultation_type,
                    label: type.consultation_type
                  }))}
                  style={{ width: '100%' }}
                  onChange={(selected) => setSelectedConsultationType(selected)}
                  filterOption={(input, option) =>
                    option.label.toLowerCase().includes(input.toLowerCase())
                  }
                  value={selectedConsultationType ? {
                    value: selectedConsultationType,
                    label: selectedConsultationType
                  } : null}
                  placeholder="Select type"
                  ref={docter_consultation}
                  onKeyDown={(e) => handleKeydown(e, docter_amount, docter_docter)}
                  required
                />
              </div>

              <div className="col-md-3">
                <label style={{ fontWeight: 'bold' }}>Amount <span style={{ color: 'red' }}>*</span></label>
                <input
                  type="number"
                  className="form-control"
                  value={doctorAmount}
                  onChange={(e) => setDoctorAmount(e.target.value)}
                  ref={docter_amount}
                  onKeyDown={(e) => handleKeydown(e, docter_date, docter_consultation)}
                  required
                />
              </div>
              {/* </div> */}

              {/* <div className="row mb-3"> */}
              <div className="col-md-3">
                <label style={{ fontWeight: 'bold' }}>Order Date <span style={{ color: 'red' }}>*</span></label>
                {/* <input
                  type="date"
                  className="form-control"
                  value={orderDateDoctor}
                  onChange={(e) => setOrderDateDoctor(e.target.value)}
                  ref={docter_date}
                  onKeyDown={(e) => handleKeydown(e, 'date')}
                  required
                /> */}
                <DatePicker
                  //showTime
                  format="YYYY-MM-DD"
                  value={orderDateDoctor}
                  onChange={(value) => setOrderDateDoctor(value)}
                  className="form-control"
                  ref={docter_date}
                  onKeyDown={(e) => handleKeydown(e, docter_qty, docter_amount)}
                  required
                />
              </div>

              <div className="col-md-3">
                <label style={{ fontWeight: 'bold' }}>Qty <span style={{ color: 'red' }}>*</span></label>
                <input
                  type="number"
                  className="form-control"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  ref={docter_qty}
                  onKeyDown={(e) => handleKeydown(e, docter_add, docter_date)}
                  required
                />
              </div>

            </div>
            <center>
              <div className="col-md-3">
                <button type="submit" style={{ width: '10%', borderRadius: '16px' }} disabled={isStatus || disableDoctoraddButton} className="btn btn-sm btn-primary w-100" ref={docter_add}>
                  Add Order
                </button>
              </div>
            </center>
          </form>

          {/* Bed Charges Form */}
          <form id="bed_category_form" onSubmit={(e) => {
            e.preventDefault();
            handleAddBedCharge();
          }}>
            <center><h6 className='mt-3' style={{ fontWeight: 'bold', fontSize: '19px' }}><b>Bed Charges</b></h6></center>

            <input type="hidden" value={billData?.rate_plan} id="rate_plan5" />
            <input type="hidden" value={billData?.bill_id} id="bill_id5" />

            <div className="row mb-3">
              <div className="col-md-3">
                <label style={{ fontWeight: 'bold' }}>Bed Category <span style={{ color: 'red' }}>*</span></label>
                <Select
                  showSearch
                  options={bedCategories.map(bed => ({
                    value: bed.bed_type_name,
                    label: bed.bed_type_name
                  }))}
                  onChange={(selected) => {
                    setSelectedBedCategory(selected);
                    setTimeout(() => bad_bedNoRef.current?.focus(), 100); // focus next input
                  }}
                  filterOption={(input, option) =>
                    option.label.toLowerCase().includes(input.toLowerCase())
                  }
                  value={selectedBedCategory ? {
                    value: selectedBedCategory,
                    label: selectedBedCategory
                  } : null}
                  style={{ width: '100%' }}
                  placeholder="Select bed category"
                  onKeyDown={(e) => handleKeydownBadCharge(e, bad_bedNoRef, null)}
                  ref={bad_bedCategoryRef}
                  required
                />
              </div>

              <div className="col-md-3">
                <label style={{ fontWeight: 'bold' }}>Bed No <span style={{ color: 'red' }}>*</span></label>
                <input
                  type="text"
                  value={badbadno}
                  className="form-control"
                  onChange={(e) => setBadbadno(e.target.value)}
                  required
                  ref={bad_bedNoRef}
                  onKeyDown={(e) => handleKeydownBadCharge(e, bad_orderDateRef, bad_bedCategoryRef)}
                />
              </div>

              <div className="col-md-3">
                <label style={{ fontWeight: 'bold' }}>Order Date <span style={{ color: 'red' }}>*</span></label>
                <input
                  type="date"
                  className="form-control"
                  value={orderDateBad}
                  onChange={(e) => setOrderDateBad(e.target.value)}
                  ref={bad_orderDateRef}
                  required
                  onKeyDown={(e) => handleKeydownBadCharge(e, bad_daysRef, bad_bedNoRef)}
                />
              </div>

              <div className="col-md-3">
                <label style={{ fontWeight: 'bold' }}>Days <span style={{ color: 'red' }}>*</span></label>
                <input
                  type="number"
                  className="form-control"
                  value={baddayas}
                  onChange={(e) => setBaddayas(e.target.value)}
                  ref={bad_daysRef}
                  step="0.1"
                  required
                  onKeyDown={(e) => handleKeydownBadCharge(e, bad_submitBtnRef, bad_orderDateRef)}
                />
              </div>
            </div>

            <center>
              <div className="col-md-3">
                <button type="submit" style={{ width: '10%', borderRadius: '16px' }} disabled={isStatus || badaddbutton} className="btn btn-sm btn-primary w-100" ref={bad_submitBtnRef}>
                  Add Order
                </button>
              </div>
            </center>
          </form>


          {/* Custom Charges Form */}
          <form id="custom_charge_form" onSubmit={(e) => {
            e.preventDefault();
            handleAddCustomCharge();
          }}>
            <center><h6 className='mt-3' style={{ fontWeight: 'bold', fontSize: '19px' }}><b>Custom Charges</b></h6></center>

            <input type="hidden" value={billData?.rate_plan} id="rate_plan6" />
            <input type="hidden" value={billData?.bill_id} id="bill_id6" />

            <div className="row mb-3">
              <div className="col-md-3">
                <label><b>Department <span style={{ color: 'red' }}>*</span></b></label>
                <Select
                  showSearch
                  style={{ width: '100%' }}
                  value={selectedServiceGroup}
                  onChange={(value) => setSelectedServiceGroup(value)}
                  ref={custom_deptRef}
                  onKeyDown={(e) => handleKeydownCustome(e, custom_serviceSubGroupRef, null)}
                  filterOption={(input, option) =>
                    option.children.toLowerCase().includes(input.toLowerCase())
                  }
                  required
                >
                  <Option value="">SELECT DEPARTMENT</Option>
                  <Option value="4">REGISTRATION</Option>
                  <Option value="5">LAB</Option>
                  <Option value="10">XRAY</Option>
                  <Option value="7">SCAN</Option>
                  <Option value="8">DIALYSIS</Option>
                  <Option value="9">OP</Option>
                  <Option value="11">IP</Option>
                </Select>
              </div>

              <div className="col-md-3">
                <label><b>Service Sub Group <span style={{ color: 'red' }}>*</span></b></label>
                <Select
                  showSearch
                  //className="form-control"
                  value={selectedServiceSubGroup}
                  ref={custom_serviceSubGroupRef}
                  onKeyDown={(e) => handleKeydownCustome(e, custom_normal_items, custom_deptRef)}
                  style={{ width: '100%' }}
                  filterOption={(input, option) =>
                    option.children.toLowerCase().includes(input.toLowerCase())
                  }
                  onChange={(value) => {
                    setSelectedServiceSubGroup(value);
                    const selected = serviceSubGroups.find(sg => sg.service_sub_group_id === value);
                    // setCustomDescription(selected?.service_sub_group_name || '');
                  }}
                  required
                >
                  <Option value="">SELECT</Option>
                  {serviceSubGroups.map(sg => (
                    <Option key={sg.service_sub_group_id} value={sg.service_sub_group_id}>
                      {sg.service_sub_group_name}
                    </Option>
                  ))}
                </Select>
              </div>

              <div className="col-md-3">
                <label style={{ fontWeight: 'bold' }}>
                  Items <span style={{ color: 'red' }}>*</span>:
                </label>
                <Select
                  showSearch
                  placeholder="Select service"
                  className="custom-green-select"
                  optionFilterProp="children"
                  onChange={(value) => {
                    handleSelectedCustomService(value);
                    const selected = serviceItems.find(item => item.id === value);
                    setCustomDescription(selected?.name || '');
                  }}
                  value={selectedCustomService}
                  style={{ width: '100%' }}
                  filterOption={(input, option) =>
                    option.children.toLowerCase().includes(input.toLowerCase())
                  }
                  dropdownStyle={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #00a65a',
                  }}
                  ref={custom_normal_items}
                  onKeyDown={(e) => handleKeydownNormal(e, custom_descRef, custom_serviceSubGroupRef)}
                >
                  {serviceItems.map(item => (
                    <Option key={item.id} value={item.id}>
                      {item.name}
                    </Option>
                  ))}
                </Select>
              </div>

              <div className="col-md-3">
                <label><b>Description <span style={{ color: 'red' }}>*</span></b></label>
                <input
                  type="text"
                  className="form-control"
                  value={customDescription}
                  onChange={(e) => setCustomDescription(e.target.value)}
                  ref={custom_descRef}
                  onKeyDown={(e) => handleKeydownCustome(e, custom_amountRef, custom_serviceSubGroupRef)}
                  required
                />
              </div>

              <div className="col-md-3">
                <label><b>Amount <span style={{ color: 'red' }}>*</span></b></label>
                <input
                  type="number"
                  className="form-control"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  ref={custom_amountRef}
                  onKeyDown={(e) => handleKeydownCustome(e, custom_dateRef, custom_descRef)}
                  required
                />
              </div>

              <div className="col-md-3">
                <label><b>Order Date <span style={{ color: 'red' }}>*</span></b></label>
                <input
                  type="date"
                  className="form-control"
                  value={customeorderDate}
                  onChange={(e) => setCustomeorderDate(e.target.value)}
                  ref={custom_dateRef}
                  onKeyDown={(e) => handleKeydownCustome(e, custom_qtyRef, custom_amountRef)}
                  required
                />
              </div>

              <div className="col-md-3">
                <label><b>Qty <span style={{ color: 'red' }}>*</span></b></label>
                <input
                  type="number"
                  className="form-control"
                  value={customQuantity}
                  onChange={(e) => setCustomQuantity(e.target.value)}
                  step="0.1"
                  ref={custom_qtyRef}
                  onKeyDown={(e) => handleKeydownCustome(e, custom_submitBtnRef, customeorderDate)}
                  required
                />
              </div>
            </div>

            <center>
              <div className="col-md-3">
                <button
                  disabled={isStatus || disableCustomButton}
                  type="submit"
                  className="btn btn-sm btn-primary w-100"
                  ref={custom_submitBtnRef}
                  style={{ width: '10%', borderRadius: '16px', color: 'white' }}
                >
                  Add
                </button>
              </div>
            </center>
          </form>

        </div>
      </div>
    </div>
  );

  const renderAssignBed = () => (
    <div className="tabcontent" style={{ display: activeTab === 'Tokyo' ? 'block' : 'none' }}>
      <div className="container-fluid">
        <div className="row">
          <div className="col">
            <form id="bed_assign_form" onSubmit={handleBedAssign}>
              <center><h6 style={{ fontWeight: 'bold', fontSize: '19px' }}>Assign Bed</h6></center>

              <input type="hidden" value={billData?.rate_plan} id="rate_plan9" />
              <input type="hidden" value={billData?.bill_id} id="bill_id9" />

              <table style={{ borderCollapse: 'separate', borderSpacing: '0 1em' }}>
                <tbody>
                  <tr>
                    <td style={{ width: '8%' }}>Bed Category<span style={{ color: 'red' }}>*</span></td>
                    <td style={{ width: '10%' }}>
                      <Select
                        options={bedCategories.map(bed => ({
                          value: bed.bed_type_name,
                          label: bed.bed_type_name
                        }))}
                        onChange={handleBedCategorySelect}
                        value={selectedBedCategoryAssign ? {
                          value: selectedBedCategoryAssign,
                          label: selectedBedCategoryAssign
                        } : null}
                        placeholder="Select bed category"
                        style={{ width: '100%' }}
                        required
                      />
                    </td>
                    <td style={{ width: '8%' }}>Ward No<span style={{ color: 'red' }}>*</span></td>
                    <td style={{ width: '10%' }}>
                      <Select
                        options={wards.map(ward => ({
                          value: ward.ward_no,
                          label: ward.ward_no
                        }))}
                        onChange={handleWardSelect}
                        value={selectedWard ? {
                          value: selectedWard,
                          label: selectedWard
                        } : null}
                        placeholder="Select ward"
                        style={{ width: '100%' }}
                        required
                      />
                    </td>
                    <td style={{ width: '8%' }}>Bed No<span style={{ color: 'red' }}>*</span></td>
                    <td style={{ width: '10%' }}>
                      <Select
                        options={beds.map(bed => ({
                          value: bed.bed_id,
                          label: bed.bed_name
                        }))}
                        onChange={(selected) => setSelectedBed(selected)}
                        value={selectedBed ? {
                          value: selectedBed,
                          label: beds.find(b => b.bed_id === selectedBed)?.bed_name
                        } : null}
                        placeholder="Select bed"
                        style={{ width: '100%' }}
                        required
                      />
                    </td>
                  </tr>
                  <tr>
                    <td style={{ width: '8%' }}>Admission Date<span style={{ color: 'red' }}>*</span>:</td>
                    <td style={{ width: '10%' }}>
                      <Input
                        type="date"
                        value={new Date().toISOString().split('T')[0]}
                        style={{ width: '175px' }}
                        required
                      />
                    </td>
                    <td style={{ width: '6%' }}>Admission Time <span style={{ color: 'red' }}>*</span>:</td>
                    <td style={{ width: '10%' }}>
                      <Input
                        type="text"
                        value={new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        required
                        readOnly
                      />
                    </td>
                  </tr>
                  <tr>
                    <td colSpan="6" align="center">
                      <button type="submit" style={{ width: '10%', borderRadius: '16px', color: 'white' }} disabled={isStatus} className="btn btn-sm btn-success">
                        Assign
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </form>
          </div>
        </div>

        <div className="row">
          <div className="col">
            <div id="total_bed" style={{ marginBottom: '60px' }}></div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="right_col" role="main">
      <table style={{ width: '100%', borderCollapse: 'separate' }}>
        <tbody>
          <tr>
            <td style={{ width: '80%', padding: '1px' }}>
              <div className="text-center align-self-center">
                <h4 style={{ marginBottom: '20px' }}>
                  <b style={{
                    fontSize: '30px',
                    background: 'linear-gradient(270deg, purple, aqua, blue, purple)',
                    backgroundSize: '600% 600%',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    animation: 'gradientMove 5s ease infinite'
                  }}>
                    {patientData ? `${patientData.title} ${patientData.first_name}` : 'Loading...'}
                  </b>
                </h4>
                <div style={{ textAlign: 'center', alignItems: 'center' }}>
                  <button className="btn btn-sm btn-success" onClick={() => navigate(-1)}>
                    BACK TO DASHBOARD
                  </button>
                </div>
              </div>
            </td>
            {isClaim == 1 && (
              <td style={{ width: '20%', padding: '1px' }}>
                <div className="d-flex justify-content-end claim-container" style={{ width: '80%' }}>
                  <h4 style={{
                    fontFamily: 'fantasy',
                    fontWeight: '500',
                    fontSize: '30px',
                    background: 'linear-gradient(270deg, purple, aqua, blue, purple)',
                    backgroundSize: '600% 600%',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    animation: 'gradientMove 5s ease infinite'
                  }}>
                    Claim patient
                  </h4>
                </div>
              </td>
            )}
          </tr>
        </tbody>
      </table>

      {/* Tabs */}
      <div className="tab">
        <button
          className={`tablinks ${activeTab === 'London' ? 'active' : ''}`}
          onClick={() => handleTabChange('London')}
        >
          Patient Info
        </button>
        <button
          className={`tablinks ${activeTab === 'Paris' ? 'active' : ''}`}
          onClick={() => handleTabChange('Paris')}
          id="defaultOpen"
        >
          Billing
        </button>
        <button
          className={`tablinks ${activeTab === 'order' ? 'active' : ''}`}
          onClick={() => handleTabChange('order')}
        >
          Add Order
        </button>
        <button
          className={`tablinks ${activeTab === 'Tokyo' ? 'active' : ''}`}
          onClick={() => handleTabChange('Tokyo')}
        >
          Assign Bed
        </button>
      </div>

      {/* Tab Content */}
      {renderPatientInfo()}
      {renderBilling()}
      {renderAddOrder()}
      {renderAssignBed()}

      <style>{`
        .tab {
          overflow: hidden;
          border: 1px solid #ccc;
          background-color: #99bbff;
          display: flex;
          align-items: center;
          justify-content: space-around;
        }
        
        .tab button {
          background-color: inherit;
          float: left;
          border: none;
          outline: none;
          cursor: pointer;
          padding: 14px 16px;
          transition: 0.3s;
          font-size: 17px;
          color: black;
        }
        
        .tab button:hover {
          background-color: #ddd;
        }
        
        .tab button.active {
          background-color: #2A3F54;
          color: white;
        }
        
        .tabcontent {
          display: none;
          padding: 6px 12px;
          border: 1px solid #ccc;
          border-top: none;
        }
        
        @keyframes gradientMove {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        
        .loader {
          position: fixed;
          bottom: 0;
          left: 15%;
          overflow: hidden;
          align-content: center;
          right: 0;
          top: 0;
          z-index: 99999;
          display: block;
          justify-content: center;
          align-items: center;
        }
        
        .loader-inner {
          bottom: 0;
          height: 60px;
          left: 0;
          margin: auto;
          position: absolute;
          right: 0;
          top: 0;
          width: 100px;
        }
        
        .loader-line-wrap {
          animation: spin 2000ms cubic-bezier(.175, .885, .32, 1.275) infinite;
          box-sizing: border-box;
          height: 50px;
          left: 0;
          overflow: hidden;
          position: absolute;
          top: 0;
          transform-origin: 50% 100%;
          width: 100px;
        }
        
        .loader-line {
          border: 4px solid transparent;
          border-radius: 100%;
          box-sizing: border-box;
          height: 100px;
          left: 0;
          margin: 0 auto;
          position: absolute;
          right: 0;
          top: 0;
          width: 100px;
        }
        
        .loader-line-wrap:nth-child(1) {
          animation-delay: -50ms;
        }
        
        .loader-line-wrap:nth-child(2) {
          animation-delay: -100ms;
        }
        
        .loader-line-wrap:nth-child(3) {
          animation-delay: -150ms;
        }
        
        .loader-line-wrap:nth-child(4) {
          animation-delay: -200ms;
        }
        
        .loader-line-wrap:nth-child(5) {
          animation-delay: -250ms;
        }
        
        .loader-line-wrap:nth-child(1) .loader-line {
          border-color: hsl(0, 80%, 60%);
          height: 90px;
          width: 90px;
          top: 7px;
        }
        
        .loader-line-wrap:nth-child(2) .loader-line {
          border-color: hsl(60, 80%, 60%);
          height: 76px;
          width: 76px;
          top: 14px;
        }
        
        .loader-line-wrap:nth-child(3) .loader-line {
          border-color: hsl(120, 80%, 60%);
          height: 62px;
          width: 62px;
          top: 21px;
        }
        
        .loader-line-wrap:nth-child(4) .loader-line {
          border-color: hsl(180, 80%, 60%);
          height: 48px;
          width: 48px;
          top: 28px;
        }
        
        .loader-line-wrap:nth-child(5) .loader-line {
          border-color: hsl(240, 80%, 60%);
          height: 34px;
          width: 34px;
          top: 35px;
        }
        
        @keyframes spin {
          0%, 15% {
            transform: rotate(0);
          }
          100% {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
};

export default Billing;