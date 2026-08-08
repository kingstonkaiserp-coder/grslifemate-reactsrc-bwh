import React, { useEffect, useState, useRef, useCallback } from "react";
import axios from "axios";
import { BASE_URL, NODE_BASE_URL, PUBLIC_URL } from "../../../App";
// import { NODE_BASE_URL } from '../../../App_test';
import Swal from "sweetalert2";
import { Row, Col, Button, Input, Select, Flex, Radio } from "antd";
import { MdDeleteSweep } from "react-icons/md";
import { Modal, Table, Spinner, Badge } from 'react-bootstrap';
import './FloatingInput.css';
import './FloatingSelect.css';
import './borderCss.css';
import FloatingSelect from './FloatingSelect';
import AsyncSelect from './AsyncSelect';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min';
import { CiSaveDown1 } from "react-icons/ci";
import { MdPrint } from "react-icons/md";
import { VscSaveAll } from "react-icons/vsc";
import dayjs from 'dayjs';
import screenfull from 'screenfull';
import { FullscreenOutlined, FullscreenExitOutlined } from '@ant-design/icons';
import { BsFillKeyboardFill } from "react-icons/bs";
import PharmacyBillModal from "../bills_view";


const { Option } = Select;

function Createbill() {

  const medicineSelectRef = useRef(null);
  const AddBTnRef = useRef(null);
  const mobileSelectRef = useRef(null);
  const patientNameRef = useRef(null);
  const visitIdRef = useRef(null);

  const [disablebutton, setDisablebutton] = useState(false);

  const [patientName, setPatientName] = useState('');
  const [searchid, setSearchid] = useState('');
  const [searchtype, setSearchtype] = useState('');
  const [visitId, setVisitId] = useState('');
  const [value1, setValue1] = useState('0');

  const [roundOff, setRoundOff] = useState(null);
  const [roundOffAmount, setRoundoffAmount] = useState(null);
  const [payAmount, setPayAmount] = useState('');
  const [payType, setPayType] = useState(null);
  const [location, setLocation] = useState(null);
  const [doctor, setDoctor] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [phone, setPhone] = useState('');



  const [paymentType, setPaymentType] = useState([]);
  const [bankaccount, setBankaccount] = useState('');
  const [advanceno, setAdvanceno] = useState('');

  const [billTo, setbillTo] = useState('');
  const [medicines, setMedicines] = useState('');
  const [quantity, setQuantity] = useState('');
  const [payAmout, setPayAmout] = useState('');
  const [totalRate, setTotalRate] = useState('');
  const [refNumber, setRefNumber] = useState('');
  const [medicineStock, setMedicineStock] = useState([]);
  const [billQuanty, setBillQuanty] = useState([]);


  const [expireddata, setExpireddata] = useState([]);
  const [locationOptions, setLocationOptions] = useState([]);
  const [orgaisation_details, setOrgaisation_details] = useState([]);
  const [roundOffOptions, setRoundOffOptions] = useState([]);
  const [doctorOptions, setDoctorOptions] = useState([]);
  const [payTypeOptions, setPayTypeOptions] = useState([]);
  const [medicinedetails, setMedicinedetails] = useState([]);


  const [medprescriptionDet, setMedprescriptionDet] = useState([]);
  const [minimumorderquantity, setMinimumorderquantity] = useState([]);
  const [packingquantity, setPackingquantity] = useState([]);
  const [negstock, setNegstock] = useState([]);
  const [salesTaxDetails, setSalesTaxDetails] = useState([]);

  const med_neg_stock = 'No';

  const [itemRows, setItemRows] = useState([]);
  const [chequeNo, setChequeNo] = useState('');
  const [chequeDate, setChequeDate] = useState('');
  const [bankName, setBankName] = useState('');

  const [bankRefNumber, setBankRefNumber] = useState('');
  const [bankLocation, setBankLocation] = useState('');

  const [hospitalCreditBalance, setHospitalCreditBalance] = useState(0);
  const [pharmacyCreditBalance, setPharmacyCreditBalance] = useState(0);

  const [payments, setPayments] = useState([
    {
      id: Date.now(),
      payType: null,
      amount: '',
      bankRefNumber: '',
      bankLocation: null,
      chequeNo: '',
      chequeDate: '',
      bankName: '',
      isAutoVal: true
    }
  ]);

  const handleAddPaymentRow = () => {
    setPayments(prev => [
      ...prev,
      {
        id: Date.now(),
        payType: payTypeOptions[0] || null,
        amount: '',
        bankRefNumber: '',
        bankLocation: bankLocationOptions[0] || null,
        chequeNo: '',
        chequeDate: '',
        bankName: '',
        isAutoVal: false
      }
    ]);
  };

  const handleRemovePaymentRow = (id) => {
    setPayments(prev => prev.filter(p => p.id !== id));
  };

  const handlePaymentChange = (id, field, value) => {
    setPayments(prev => prev.map(p => {
      if (p.id === id) {
        const updated = { ...p, [field]: value };
        if (field === 'amount') {
          updated.isAutoVal = false;
        }
        if (field === 'payType') {
          if (payments[0]?.id === id) {
            setPaymentType(value?.value || '');
            setPayType(value);
          }
        }
        return updated;
      }
      return p;
    }));
  };




  const [medicineQutityCheck, setMedicineQutityCheck] = useState(false);

  const [patientAge, setPatientAge] = useState('');

  const [patientNamedetails, setPatientNamedetails] = useState([]);
  const [mobile, setMobile] = useState(null);

  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);


  const [totalTaxValue, setTotalTaxValue] = useState(0);
  const [totalProductValue, setTotalProductValue] = useState(0);
  const [totalDiscountAmount, setTotalDiscountAmount] = useState(0);
  const [totalBeforeDiscount, setTotalBeforeDiscount] = useState(0);

  const [isAdding, setIsAdding] = useState(false);


  const [showExpiredModal, setShowExpiredModal] = useState(false);
  const [lastShownDate, setLastShownDate] = useState(localStorage.getItem('lastShownDate') || null);
  const [timesShownToday, setTimesShownToday] = useState(parseInt(localStorage.getItem('timesShownToday') || '0', 10));


  const [listButton, setListButton] = useState(false);
  const [listModel, setListModel] = useState(false);
  const [lastBillsdata, setLastBillsdata] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [billData, setBillData] = useState({});



  const [prescriptionButton, setPrescriptionButton] = useState(false);
  const [prescriptionModal, setPrescriptionModal] = useState(false);
  const [prescriptionData, setPrescriptionData] = useState([]);
  const [viewPrescriptionModal, setViewPrescriptionModal] = useState(false);
  const [selectedPrescription, setSelectedPrescription] = useState(null);
  const [doctorVisitId, setDoctorVisitId] = useState([]);

  const [estimationBillsButton, setEstimationBillsButton] = useState(false);
  const [estimationBillsModal, setEstimationBillsModal] = useState(false);
  const [estimationBillsData, setEstimationBillsData] = useState([]);


  const isMobile = window.innerWidth < 768;

  const plainOptions = [{ label: 'No', value: '0' }, { label: 'Yes', value: '1' }];

  const bankLocationOptions = [{ label: 'Paytm', value: 'Paytm' }, { label: 'CARD', value: 'CARD' }, { label: 'ONLINE', value: 'ONLINE' }];

  const onChange1 = ({ target: { value } }) => {
    console.log('radio1 checked', value);
    setValue1(value);
  };

  const customcss = {
    background: 'rgb(7 0 138)',
    color: 'white'
  }


  const today = new Date().toDateString();
  if (lastShownDate !== today || timesShownToday < 5) {
    setShowExpiredModal(true);
    setLastShownDate(today);
    localStorage.setItem('lastShownDate', today);
    setTimesShownToday(prev => {
      const newCount = prev + 1;
      localStorage.setItem('timesShownToday', newCount.toString());
      return newCount;
    });
  }


  const handleEnterKey = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();

      const focusableElements = Array.from(
        document.querySelectorAll(
          'input, select, textarea, button, [tabindex]:not([tabindex="-1"])'
        )
      ).filter(el => !el.disabled && el.tabIndex >= 0);

      const index = focusableElements.indexOf(document.activeElement);
      if (index !== -1 && focusableElements[index + 1]) {
        focusableElements[index + 1].focus();
      }
    }
  };

  useEffect(() => {

    setShow(true);
    setLoading(true);
    const fetchData = async () => {
      try {

        const data = {
          id: localStorage.getItem('id') || '28',
          location: localStorage.getItem('location') || '1',
        }

        axios.post(BASE_URL + '/Pharmacybilling_index', data).then((response) => {
          console.log(response.data);
          if (response.data.message === 'success') {
            const data = response?.data?.expired_data || [];

            const sortedData = data.sort((a, b) =>
              new Date(a.med_expire_date) - new Date(b.med_expire_date)
            );
            setExpireddata(sortedData);

            const locations = response?.data?.LocationMaster?.map(loc => ({
              label: loc.name,
              value: loc.id,
            })) || [];

            setLocationOptions(locations);
            setLocation(locations[0] || null);

            const orgDetails = response?.data?.orgaisation_details?.map(loc => (
              {
                label: loc.org_name,
                value: loc.org_id,
              })) || [];

            const org_name = [
              { label: "Default Customer", value: "Default Customer" },
              ...orgDetails,
            ];
            setOrgaisation_details(org_name);
            setbillTo(org_name[0] || null)

            const roundOffOptions = response?.data?.roundOffOptions?.map(loc => ({
              label: loc.label,
              value: loc.value,
            })) || [];

            setRoundOffOptions(roundOffOptions)

            const doctorOptions = response?.data?.doctorOptions?.map(loc => ({
              label: loc.label,
              value: loc.value,
            })) || [];

            setDoctorOptions(doctorOptions)
            setDoctor(doctorOptions[0] || null);

            const payTypeOptions = response?.data?.payTypeOptions?.map(loc => ({
              label: loc.label,
              value: loc.value,
            })) || [];

            setPayTypeOptions(payTypeOptions)
            setPayType(payTypeOptions[0] || null);
            setPayments([{
              id: Date.now(),
              payType: payTypeOptions[0] || null,
              amount: '',
              bankRefNumber: '',
              bankLocation: null,
              chequeNo: '',
              chequeDate: '',
              bankName: '',
              isAutoVal: true
            }]);

            const medicine_details = response?.data?.medicine_details?.map(loc => ({
              label: loc.name,
              value: loc.medicine_code,
            })) || [];

            setMedicinedetails(medicine_details)


            setNegstock(response?.data?.neg_stock[0].allow_negative_stock);
            setSalesTaxDetails(response?.data?.sales_tax_details);
            setCustomers(response?.data?.customers || []);

          } else {
            alert('Login failed');
          }
        }).catch((error) => {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: error.response.data.message,
          })
        }).finally(() => {
          setLoading(false);
        });

      } catch (error) {
        console.error('API error:', error);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    setPayments(prev => {
      if (prev.length === 1 && (prev[0].amount === '' || prev[0].amount === 0 || prev[0].isAutoVal)) {
        return [{ ...prev[0], amount: totalRate, isAutoVal: true }];
      }
      return prev;
    });
  }, [totalRate]);

  const handleClose = () => setShow(false);

  const isExpired = (date) => {
    return dayjs(date).isBefore(dayjs(), 'day');
  };

  const handleSelect = (selectedOption) => {
    setMobile(selectedOption);
    setLastBillsdata([]);
    setListButton(false);
    //console.log('data',selectedOption.value);
    const fullName = selectedOption.value;
    const type = fullName.split('^')[0]?.trim();
    const id = fullName.split('^')[1]?.trim();

    const data = { type: type, id: id }

    axios.post(BASE_URL + '/getCustProfile_get_data_new', data).then((response) => {

      const res = response.data;
      setSearchid(id);
      setSearchtype(type);
      setPatientName(res.name);
      const matched = orgaisation_details.find(item => item.value === res.bill_to);
      console.log('Matched BillTo:', matched);
      setbillTo(matched || orgaisation_details[0]);

      setVisitId(res.patient_visit_id);

      //const doctor = doctorOptions.find(item => item.value === res.doctor_name);
      const doctor = doctorOptions.find(item =>
        Array.isArray(item.value)
          ? item.value.includes(res.doctor_name)
          : item.value === res.doctor_name
      );
      console.log('Doctor:', doctor);

      setDoctor(doctor || doctorOptions[0]);

      setPatientAge(res.age);
      setPhone(res.search_id);
      setHospitalCreditBalance(res.hospital_credit_bill_amount);
      setPharmacyCreditBalance(res.pharmacy_credit_bill_amount);

      axios.post(NODE_BASE_URL + '/pharmacy/getCustomerBillsList/getCustomerBillsList', { patient_id: res.search_id }).then((response) => {
        const res = response.data.bills_list;
        if (res.length > 0) {
          setListButton(true);
          setLastBillsdata(res);
        } else {
          setListButton(false);
        }
      }).catch((error) => {

      }).finally(() => {

      });


      axios.post(NODE_BASE_URL + '/Doctor/get_patient_prescription', { patient_id: res.search_id }).then((response) => {
        const data = response.data.prescription;
        if (data && data.length > 0) {
          setPrescriptionButton(true);
          setPrescriptionData(data);
        } else {
          setPrescriptionButton(false);
        }
      }).catch((error) => {
        setPrescriptionButton(false);
      }).finally(() => {

      });


      axios.post(NODE_BASE_URL + '/pharmacy/getEstimationBillsList/getEstimationBillsList', { patient_id: res.search_id }).then((response) => {
        const data = response.data.estimation_bills_list;
        if (data && data.length > 0) {
          console.log("Estimation Bills Data:", data);
          setEstimationBillsButton(true);
          setEstimationBillsData(data);
        } else {
          setEstimationBillsButton(false);
        }
      }).catch((error) => {
        setEstimationBillsButton(false);
      }).finally(() => {

      });

    }).catch(() => {

    }).finally(() => {

    });

    //setPatientName(nameOnly);

    const exists = patientNamedetails.some(
      (item) => item.value === selectedOption.value
    );

    if (!exists) {
      setPatientNamedetails((prev) => [...prev, selectedOption]); // ✅ Push new option
    }
  };


  const handleViewBill = (invoice_no, type) => {
    setShowModal(true);
    setBillData({ invoice_no, type });
  };

  const handleViewEstimationBill = (invoice_no, type) => {
    setShowModal(true);
    setBillData({ invoice_no, type });
  };



  const handleInvoiceMedicines = async (selectedOption, type) => {
    try {

      console.log('data type', type);

      let response;
      let res;
      let medicinesArray;
      if (type == 1) {
        response = await axios.post(
          NODE_BASE_URL + '/pharmacy/getInvoiceMedicines_get_data/getInvoiceMedicines_get_data',
          { invoice_no: selectedOption }
        );
        res = response.data.product_data_details;
        medicinesArray = res.map(item => ({
          qty: 1,
          label: item.med_label,
          value: item.med_name
        }));
      }
      else {
        response = await axios.post(
          NODE_BASE_URL + '/pharmacy/getEstimationInvoiceMedicines_get_data/getEstimationInvoiceMedicines_get_data',
          { invoice_no: selectedOption }
        );
        res = response.data.product_data_details;
        medicinesArray = res.map(item => ({
          qty: item.qty ?? 1,
          label: item.med_label,
          value: item.med_name
        }));
      }

      // const res = response.data.product_data_details;
      // const medicinesArray = res.map(item => ({
      //   qty: item.qty ?? 1,
      //   label: item.med_label,
      //   value: item.med_name
      // }));
      console.log("Medicines Array:", medicinesArray);
      // Run second API one by one
      for (const med of medicinesArray) {
        const data = {
          med_id: med.value,
          med_quan: parseInt(med.qty),
          location: location?.value,
        };

        try {
          const response2 = await axios.post(
            NODE_BASE_URL + '/med_batch_details_new/med_batch_details_new',
            data
          );

          const responseData = response2.data.data;

          if (Array.isArray(responseData)) {
            const hasDuplicates = responseData.some(item =>
              hasDuplicateMedicineBatch(med.value, item.med_batch_no)
            );

            if (hasDuplicates) {
              Swal.fire({
                icon: 'error',
                title: 'Duplicate Item',
                text: `${med.label} with same batch already exists in the list.`,
              });
              continue; // skip to next medicine
            }

            const total_quantity = responseData.reduce((sum, item) => {
              const qty = parseFloat(item.remaining_quantity);
              return sum + (isNaN(qty) ? 0 : qty);
            }, 0);

            add_item_list_new_list(total_quantity, parseInt(med.qty), med.value, med.label);

          } else {
            if (responseData === 'Zero Quantity') {
              if (negstock === 'No') {
                Swal.fire({
                  icon: 'info',
                  title: 'Warning',
                  text: `${med.label} has low stock quantity.`,
                });
              }
              continue;
            }
          }
        } catch (error) {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: `Error fetching batch details for ${med.label}: ${error.message}`,
          });
        } finally {
          setQuantity('');
          setShowModal(false);
        }
      }
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: `Error fetching medicines: ${error.message}`,
      });
    } finally {
      setListModel(false);
    }
  };



  const handleMedicinesPrescription = async (selectedOption) => {

    console.log('selectedOption', selectedOption);
    //return;
    try {
      let medicinesArray = [];
      if (selectedOption && selectedOption.medicines) {
        const parsedObj = typeof selectedOption.medicines === 'string' ? JSON.parse(selectedOption.medicines) : selectedOption.medicines;
        medicinesArray = parsedObj.map(m => ({
          label: m.medicine_name,
          value: m.medicine_code,
          total_qty: m.total_qty || 1
        }));
      }

      // Run second API one by one
      for (const med of medicinesArray) {
        const data = {
          med_id: med.value,
          med_quan: med.total_qty,
          location: location?.value,
        };

        try {
          const response2 = await axios.post(
            NODE_BASE_URL + '/med_batch_details_new/med_batch_details_new',
            data
          );

          const responseData = response2.data.data;

          if (Array.isArray(responseData)) {
            const hasDuplicates = responseData.some(item =>
              hasDuplicateMedicineBatch(med.value, item.med_batch_no)
            );

            if (hasDuplicates) {
              Swal.fire({
                icon: 'error',
                title: 'Duplicate Item',
                text: `${med.label} with same batch already exists in the list.`,
              });
              continue; // skip to next medicine
            }

            const total_quantity = responseData.reduce((sum, item) => {
              const qty = parseFloat(item.remaining_quantity);
              return sum + (isNaN(qty) ? 0 : qty);
            }, 0);

            add_item_list_new_list(total_quantity, med.total_qty, med.value, med.label);

            // setDoctorVisitId([...doctorVisitId, selectedOption.doc_visit_id]);
            setDoctorVisitId(prev => [...prev, selectedOption.doc_visit_id]);

          } else {
            if (responseData === 'Zero Quantity') {
              if (negstock === 'No') {
                Swal.fire({
                  icon: 'info',
                  title: 'Warning',
                  text: `${med.label} has low stock quantity.`,
                });
              }
              continue;
            }

            // setDoctorVisitId([...doctorVisitId, selectedOption.doc_visit_id]);
            setDoctorVisitId(prev => [...prev, selectedOption.doc_visit_id]);
          }
        } catch (error) {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: `Error fetching batch details for ${med.label}: ${error.message}`,
          });
        } finally {
          setQuantity('');
          setShowModal(false);
        }
      }
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: `Error fetching medicines: ${error.message}`,
      });
    } finally {
      setListModel(false);
    }
  };


  function add_item_list_new_list(rem_q, med_quan, med_value, med_label) {
    let quantity_rec = itemRows
      .filter(item => item.product === med_value)
      .reduce((sum, item) => sum + parseFloat(item.quantity), 0);

    if (med_quan > (rem_q - quantity_rec)) {
      if ((rem_q - quantity_rec) <= 0) {
        Swal.fire({ icon: 'info', title: 'Warning', text: "Enter the Quantity Less Then Or Equal To Stock" });
        return false;
      }

      Swal.fire({
        title: 'Confirm Quantity',
        text: `Your Current Medicine Stock is ${rem_q - quantity_rec} for the selected Location. Are you Ok to proceed with ${rem_q - quantity_rec} Quantity?`,
        icon: 'warning',
        showCancelButton: true
      }).then((result) => {
        if (result.isConfirmed) {
          proceedWithItemAddition_New(rem_q - quantity_rec, rem_q, med_value, med_label);
        }
      });
      return;
    }

    proceedWithItemAddition_New(med_quan, rem_q, med_value, med_label);
  }



  async function proceedWithItemAddition_New(med_quan, rem_q, med_value_new, med_label) {
    try {

      const response = await axios.post(NODE_BASE_URL + `/nbilling/show_new/show_new`, {
        id: med_value_new,
        location: location?.value
      });

      const res = response.data;
      if (res.data[0] === 'DetailsNotUpdated' || res.data[0] === 'PriceNotUpdated') {
        Swal.fire(res.data[0] === 'DetailsNotUpdated' ? 'GST Details Not Found' : 'Price Is Not Updated', '', 'info');
        return;
      }

      if (res.data[0] && res.data.length > 0) {
        const item = res.data;
        const GST = parseFloat(item[0].SGST) + parseFloat(item[0].CGST);
        const stock = parseFloat(item[0].good_stock);
        const isPresc = value1;
        const sales_withtax = salesTaxDetails;

        if (stock - med_quan >= 0) {

          const medBatchResponse = await axios.post(NODE_BASE_URL + `/med_batch_details_new/med_batch_details_new`, {
            med_id: med_value_new,
            med_quan: med_quan,
            location: location?.value
          });

          const resp_data = medBatchResponse.data.data;

          if (medBatchResponse.data.data[0] == 'Low Quantity') {
            Swal.fire('Enter the Quantity Less Then Or Equal To Stock', '', 'info');
            return false;
          }

          let order_quantity_new = med_quan;
          const newRows = [];

          for (const value of resp_data) {
            if (hasDuplicateMedicineBatch(med_value_new, value.med_batch_no)) {
              continue; // Skip duplicates
            }

            const row_order_quan = Math.min(order_quantity_new, value.remaining_quantity);
            order_quantity_new -= row_order_quan;

            let rate_new = parseFloat(value.sales_price_per_quantity);

            const rate_new_data = await rate_detail_function(
              med_value_new,
              value.location,
              value.med_batch_no,
              value.med_id
            );


            let rate_item = parseFloat(rate_new_data);


            if (rate_new !== '' && rate_new !== 0 && rate_new !== 'PriceNotUpdated') {
              var rate = parseFloat(rate_new);
              let tax_value = 0;
              let med_value = 0;
              if (sales_withtax === 'YES') {
                rate = ((rate / (100 + GST)) * 100);
                tax_value = (parseFloat(rate_new) - (rate.toFixed(2))) * parseFloat(row_order_quan);
                med_value = ((tax_value + ((rate.toFixed(2)) * row_order_quan)).toFixed(2));
              } else {
                tax_value = (GST / 100) * parseFloat(rate) * parseFloat(row_order_quan);
                med_value = ((tax_value + (rate * row_order_quan)).toFixed(2));
              }

              newRows.push({
                med_id_new: value.med_id,
                product: med_value_new,
                product_label: med_label,
                batch_no: value.med_batch_no,
                rate_new: rate_new,
                batchOptions: resp_data.map(v => {
                  const price = parseFloat(v.sales_price_per_quantity);
                  const isValidPrice = !isNaN(price);

                  const finalPrice = sales_withtax === 'YES'
                    ? isValidPrice ? ((price / (100 + GST)) * 100).toFixed(2) : '0.00'
                    : isValidPrice ? price.toFixed(2) : '0.00';

                  return {
                    //value: `${v.remaining_quantity}\`${v.sales_price_per_quantity}\`${v.med_batch_no}\`${v.med_id}`,
                    value: `${v.remaining_quantity}\`${finalPrice}\`${v.sales_price_per_quantity}\`${rate_new}\`${v.med_batch_no}\`${v.med_id}`,
                    label: `${v.med_batch_no} / ${finalPrice} / Qty-${v.remaining_quantity} / Exp-${convertexpdate(v.med_expire_date)}`,
                    selected: value.med_batch_no === v.med_batch_no
                  };
                }),

                location_id: value.location,
                locationOptions: locationOptions,
                rate: rate.toFixed(2),
                quantity: row_order_quan,
                GST: GST.toFixed(2),
                tax_value: tax_value.toFixed(2),
                med_value: med_value,
                discount_type: '%',
                discount_value: '',
                discount_amount: '0.00',
                before_discount_total: (rate * row_order_quan).toFixed(2),
                hiddenInputs: {
                  med_rate: rate,
                  med_tax: GST.toFixed(2),
                  med_tax_value: tax_value.toFixed(2),
                  med_med_total: med_value,
                  med_prescription: isPresc,
                  med_neg_stock: negstock
                }
              });

              if (order_quantity_new <= 0) break;
            }
          }

          setItemRows(prev => [...prev, ...newRows]);
          setQuantity('');
          setMedicines(null); // Clear the medicine selection

          // Open the medicine select dropdown after adding
          setTimeout(() => {
            if (medicineSelectRef.current) {
              medicineSelectRef.current.focus();
              // For Ant Design Select, open dropdown:
              if (medicineSelectRef.current.blur) { // check if it's the right ref
                medicineSelectRef.current.blur(); // workaround to reset
                medicineSelectRef.current.focus();
              }
              if (medicineSelectRef.current.showDropdown) {
                medicineSelectRef.current.showDropdown(); // if your select exposes this
              }
              // Or, if using open prop, set a state to control open
            }
          }, 100);
        }
      }
    } catch (error) {
      Swal.fire({ icon: 'error', title: 'Error', text: error?.message });
    }
  }

  const handlePatientSearch = async (inputValue) => {

    if (!inputValue || inputValue.length < 3) return [];
    setPatientName('');
    setVisitId('');

    try {
      const res = await axios.post(NODE_BASE_URL + '/getCustProfile_search_new/getCustProfile_search_new', { phone: inputValue });
      const raw = res.data;

      const results = Array.isArray(raw)
        ? raw.map(item => ({
          label: item.name,
          value: `${item.type}^${item.id}`
        }))
        : [{
          label: raw.name,
          value: `${raw.type}^${raw.id}`
        }];

      // Optional: auto-select single result
      if (results.length === 1) {
        setMobile(results[0]);
        const fullName = results[0].label;
        const nameOnly = fullName.split(' / ')[1]?.trim();
        setPatientName(nameOnly);

        const exists = patientNamedetails.some(
          (item) => item.value === results[0].value
        );
        if (!exists) {
          setPatientNamedetails((prev) => [...prev, results[0]]);
        }
      }

      return results;
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error?.response?.data?.message || "Something went wrong",
      });
      return [];
    }
  };

  const handleMedicineadd = (selectedOption) => {
    setMedicines(selectedOption);
    setMedicineQutityCheck(false);

    const data = {
      act: 'find_medicine_position',
      med_id: selectedOption?.value,
      location: location.value,
      id: localStorage.getItem('id')
    }

    // axios.post(BASE_URL + '/medicine_details_ajax_new', data).then((response) => {
    axios.post(NODE_BASE_URL + '/medicine_details_ajax_new/medicine_details_ajax_new', data).then((response) => {
      setMedicineQutityCheck(true);
      const res = response.data;

      setMedicineStock(res.med_data);
      setMedprescriptionDet(res.prescription_det[0].prescription);
      setMinimumorderquantity(res.prescription_det[0].minimum_order_quantity);
      setPackingquantity(res.prescription_det[0].packing_quantity);

    }).catch((error) => {

    }).finally(() => {

    });
  }

  const ItemsAdd = async () => {
    if (isAdding) return;
    setIsAdding(true);
    try {

      if (value1 == 1 && medprescriptionDet != '0') {
        Swal.fire({ icon: 'info', title: 'Warning', text: 'This Medicine Requires Prescription.' });
        return false;
      }

      if (!medicines || !quantity) {
        Swal.fire({ icon: 'info', title: 'Warning', text: 'Select The Medicine and Proper Quantity' });
        return false;
      }

      if (quantity < minimumorderquantity) {
        Swal.fire({ icon: 'info', title: 'Warning', text: 'Please Enter Quantity more than Minimum Order Quantity' });
        return false;
      }

      if ((quantity % packingquantity) != 0) {
        Swal.fire({ icon: 'info', title: 'Warning', text: 'Please Enter Quantity as per Packing Quantity' });
        return false;
      }

      if (!location) {
        Swal.fire({ icon: 'info', title: 'Warning', text: 'Please Select A Location.' });
        return false;
      }

      const data = {
        med_id: medicines?.value,
        med_quan: quantity,
        location: location?.value
      }

      // await axios.post(BASE_URL + "/med_batch_details_new", data).then((response) => {
      await axios.post(NODE_BASE_URL + "/med_batch_details_new/med_batch_details_new", data).then((response) => {
        const responseData = response.data.data;

        if (Array.isArray(responseData)) {
          // Check for duplicates before processing
          const hasDuplicates = responseData.some(item =>
            hasDuplicateMedicineBatch(medicines?.value, item.med_batch_no)
          );

          if (hasDuplicates) {
            Swal.fire({ icon: 'error', title: 'Duplicate Item', text: 'This medicine with the same batch already exists in the list' });
            return;
          }

          const total_quantity = responseData.reduce((sum, item) => {
            const qty = parseFloat(item.remaining_quantity);
            return sum + (isNaN(qty) ? 0 : qty);
          }, 0);

          add_item_list_new(total_quantity, quantity);
        } else {
          // Handle single item response
          if (responseData === 'Zero Quantity') {
            if (negstock == 'No') {
              Swal.fire({ icon: 'info', title: 'Warning', text: 'Stock Quantity is Low than Entered Quantity.' });
            }
            return false;
          }
        }
      }).catch((error) => {
        Swal.fire({ icon: 'error', title: 'Error', text: error?.message });
      }).finally(() => {
        setQuantity('');
      });
    } catch (error) {
      console.error(error);
    } finally {
      setIsAdding(false);
    }
  };

  function add_item_list_new(rem_q, med_quan) {
    let quantity_rec = itemRows
      .filter(item => item.product === medicines?.value)
      .reduce((sum, item) => sum + parseFloat(item.quantity), 0);

    if (med_quan > (rem_q - quantity_rec)) {
      if ((rem_q - quantity_rec) <= 0) {
        Swal.fire({ icon: 'info', title: 'Warning', text: "Enter the Quantity Less Then Or Equal To Stock" });
        return false;
      }

      Swal.fire({
        title: 'Confirm Quantity',
        text: `Your Current Medicine Stock is ${rem_q - quantity_rec} for the selected Location. Are you Ok to proceed with ${rem_q - quantity_rec} Quantity?`,
        icon: 'warning',
        showCancelButton: true
      }).then((result) => {
        if (result.isConfirmed) {
          proceedWithItemAddition(rem_q - quantity_rec, rem_q);
        }
      });
      return;
    }

    proceedWithItemAddition(med_quan, rem_q);
  }

  async function proceedWithItemAddition(med_quan, rem_q) {
    try {
      //const response = await axios.post(BASE_URL + `/nbilling/show_new`, {
      const response = await axios.post(NODE_BASE_URL + `/nbilling/show_new/show_new`, {
        id: medicines?.value,
        location: location?.value
      });

      const res = response.data;
      if (res.data[0] === 'DetailsNotUpdated' || res.data[0] === 'PriceNotUpdated') {
        Swal.fire(res.data[0] === 'DetailsNotUpdated' ? 'GST Details Not Found' : 'Price Is Not Updated', '', 'info');
        return;
      }

      if (res.data[0] && res.data.length > 0) {
        const item = res.data;
        const GST = parseFloat(item[0].SGST) + parseFloat(item[0].CGST);
        const stock = parseFloat(item[0].good_stock);
        const isPresc = value1;
        const sales_withtax = salesTaxDetails;
        //const negstock = negstock;
        if (stock - med_quan >= 0) {
          // const medBatchResponse = await axios.post(BASE_URL + `/med_batch_details_new`, {
          const medBatchResponse = await axios.post(NODE_BASE_URL + `/med_batch_details_new/med_batch_details_new`, {
            med_id: medicines?.value,
            med_quan: med_quan,
            location: location?.value
          });

          const resp_data = medBatchResponse.data.data;

          if (medBatchResponse.data.data[0] == 'Low Quantity') {
            Swal.fire('Enter the Quantity Less Then Or Equal To Stock', '', 'info');
            return false;
          }

          let order_quantity_new = med_quan;
          const newRows = [];

          for (const value of resp_data) {
            if (hasDuplicateMedicineBatch(medicines?.value, value.med_batch_no)) {
              continue; // Skip duplicates
            }

            const row_order_quan = Math.min(order_quantity_new, value.remaining_quantity);
            order_quantity_new -= row_order_quan;

            let rate_new = parseFloat(value.sales_price_per_quantity);
            // let rate_item = parseFloat(value.sales_price_per_quantity);

            // if (row_order_quan > value.remaining_quantity) {
            const rate_new_data = await rate_detail_function(
              medicines?.value,
              value.location,
              value.med_batch_no,
              value.med_id
            );

            // if (rate_new_data && rate_new_data.price) {
            let rate_item = parseFloat(rate_new_data);
            // }
            // }

            //   if (rate_new && rate_new !== 'PriceNotUpdated') {
            //         const rate = parseFloat(rate_new);
            //         let tax_value, med_value;

            //         if (sales_withtax === 'YES') {
            //           const rateExTax = ((rate / (100 + GST)) * 100);
            //           tax_value = (rate - rateExTax) * row_order_quan;
            //           med_value = (tax_value + (rateExTax * row_order_quan)).toFixed(2);
            //         } else {
            //           tax_value = (GST / 100) * rate * row_order_quan;
            //           med_value = (tax_value + (rate * row_order_quan)).toFixed(2);
            //         }

            if (rate_new !== '' && rate_new !== 0 && rate_new !== 'PriceNotUpdated') {
              var rate = parseFloat(rate_new);
              let tax_value = 0;
              let med_value = 0;
              if (sales_withtax === 'YES') {
                rate = ((rate / (100 + GST)) * 100);
                tax_value = (parseFloat(rate_new) - (rate.toFixed(2))) * parseFloat(row_order_quan);
                med_value = ((tax_value + ((rate.toFixed(2)) * row_order_quan)).toFixed(2));
              } else {
                tax_value = (GST / 100) * parseFloat(rate) * parseFloat(row_order_quan);
                med_value = ((tax_value + (rate * row_order_quan)).toFixed(2));
              }

              newRows.push({
                med_id_new: value.med_id,
                product: medicines?.value,
                product_label: medicines?.label,
                batch_no: value.med_batch_no,
                rate_new: rate_new,
                batchOptions: resp_data.map(v => {
                  const price = parseFloat(v.sales_price_per_quantity);
                  const isValidPrice = !isNaN(price);

                  const finalPrice = sales_withtax === 'YES'
                    ? isValidPrice ? ((price / (100 + GST)) * 100).toFixed(2) : '0.00'
                    : isValidPrice ? price.toFixed(2) : '0.00';

                  return {
                    //value: `${v.remaining_quantity}\`${v.sales_price_per_quantity}\`${v.med_batch_no}\`${v.med_id}`,
                    value: `${v.remaining_quantity}\`${finalPrice}\`${v.sales_price_per_quantity}\`${rate_new}\`${v.med_batch_no}\`${v.med_id}`,
                    label: `${v.med_batch_no} / ${finalPrice} / Qty-${v.remaining_quantity} / Exp-${convertexpdate(v.med_expire_date)}`,
                    selected: value.med_batch_no === v.med_batch_no
                  };
                }),

                location_id: value.location,
                locationOptions: locationOptions,
                rate: rate.toFixed(2),
                quantity: row_order_quan,
                GST: GST.toFixed(2),
                tax_value: tax_value.toFixed(2),
                med_value: med_value,
                discount_type: '%',
                discount_value: '',
                discount_amount: '0.00',
                before_discount_total: (rate * row_order_quan).toFixed(2),
                hiddenInputs: {
                  med_rate: rate,
                  med_tax: GST.toFixed(2),
                  med_tax_value: tax_value.toFixed(2),
                  med_med_total: med_value,
                  med_prescription: isPresc,
                  med_neg_stock: negstock
                }
              });

              if (order_quantity_new <= 0) break;
            }
          }

          setItemRows(prev => [...prev, ...newRows]);
          setQuantity('');
          setMedicines(null); // Clear the medicine selection

          // Open the medicine select dropdown after adding
          setTimeout(() => {
            if (medicineSelectRef.current) {
              medicineSelectRef.current.focus();
              // For Ant Design Select, open dropdown:
              if (medicineSelectRef.current.blur) { // check if it's the right ref
                medicineSelectRef.current.blur(); // workaround to reset
                medicineSelectRef.current.focus();
              }
              if (medicineSelectRef.current.showDropdown) {
                medicineSelectRef.current.showDropdown(); // if your select exposes this
              }
              // Or, if using open prop, set a state to control open
            }
          }, 100);
        }
      }
    } catch (error) {
      Swal.fire({ icon: 'error', title: 'Error', text: error?.message });
    }
  }

  function rate_detail_function(product, location, batch, med_id) {
    //return axios.post(BASE_URL + '/med_price_details_new', {
    return axios.post(NODE_BASE_URL + '/med_price_details_new/med_price_details_new', {
      med_id: product,
      batch: batch,
      location: location,
      med_u_id: med_id
    }).then((response) => {
      return response.data;
    }).catch((error) => {
      console.error('Error fetching rate details:', error);
      return null;
    });
  }

  const handleRemoveRow = (indexToRemove) => {
    setItemRows(prev => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const recalculateRowValues = (row, newQty, discountType, discountValue) => {
    const qty = parseFloat(newQty) || 0;
    const distType = discountType || '%';
    const distVal = parseFloat(discountValue) || 0;

    const rate_new = parseFloat(row.rate_new) || 0;
    const GST = parseFloat(row.GST) || 0;
    const sales_withtax = salesTaxDetails === 'YES';

    let rate = rate_new;
    let tax_value = 0;
    let med_value = 0;
    let discount_amount = 0;

    if (sales_withtax) {
      // Keep medicine rate undiscounted
      rate = (rate_new / (100 + GST)) * 100;

      const total_rate_before_discount = rate_new * qty;
      discount_amount = distType === '%' ? (total_rate_before_discount * distVal / 100) : distVal;

      const discounted_total_rate = total_rate_before_discount - discount_amount;
      tax_value = discounted_total_rate - (discounted_total_rate / (100 + GST) * 100);
      med_value = discounted_total_rate.toFixed(2);
    } else {
      // Keep medicine rate undiscounted
      rate = rate_new;

      const total_rate_before_discount = rate * qty;
      discount_amount = distType === '%' ? (total_rate_before_discount * distVal / 100) : distVal;

      const discounted_total_base = total_rate_before_discount - discount_amount;
      tax_value = (GST / 100) * discounted_total_base;
      med_value = (discounted_total_base + tax_value).toFixed(2);
    }

    const before_discount_total = rate * qty;

    return {
      ...row,
      quantity: qty,
      rate: rate.toFixed(2),
      tax_value: tax_value.toFixed(2),
      med_value: med_value,
      discount_type: distType,
      discount_value: discountValue,
      discount_amount: discount_amount.toFixed(2),
      before_discount_total: before_discount_total.toFixed(2),
      hiddenInputs: {
        ...row.hiddenInputs,
        med_rate: rate,
        med_tax_value: tax_value.toFixed(2),
        med_med_total: med_value
      }
    };
  };

  const handleDiscountChange = (index, field, value) => {
    setItemRows(prevRows => {
      const updatedRows = [...prevRows];
      const row = updatedRows[index];

      const newType = field === 'discount_type' ? value : row.discount_type;
      const newVal = field === 'discount_value' ? value : row.discount_value;

      updatedRows[index] = recalculateRowValues(row, row.quantity, newType, newVal);
      return updatedRows;
    });
  };


  // const handleBatchChange = (index, selectedOption) => {
  //   const batchDetails = selectedOption.value.split('`');
  //   const availableQty = parseFloat(batchDetails[0]);

  //   setItemRows(prevRows => {
  //     const updatedRows = [...prevRows];
  //     const item = updatedRows[index];

  //     // Update the selected batch and available quantity
  //     updatedRows[index] = {
  //       ...item,
  //       batch_no: batchDetails[4], // med_batch_no is at index 2
  //       med_id_new: batchDetails[5],
  //       rate: batchDetails[1],
  //       batchOptions: item.batchOptions.map(opt => ({
  //         ...opt,
  //         selected: opt.value === selectedOption.value
  //       })),
  //       // Reset quantity to 1 or available quantity, whichever is smaller
  //       quantity: Math.min(1, availableQty),
  //       med_tax_value: (parseFloat(batchDetails[3]) * Math.min(1, availableQty)).toFixed(2),
  //       med_value: (parseFloat(batchDetails[2]) * Math.min(1, availableQty)).toFixed(2),
  //       hiddenInputs: {
  //         ...item.hiddenInputs,
  //         med_batch_no: batchDetails[4]
  //       }
  //     };

  //     return updatedRows;
  //   });
  // };


  const handleBatchChange = (index, selectedOption) => {
    const batchDetails = selectedOption.value.split('`');
    const availableQty = parseFloat(batchDetails[0]);

    setItemRows(prevRows => {
      const updatedRows = [...prevRows];
      const item = updatedRows[index];

      const updatedItem = {
        ...item,
        batch_no: batchDetails[4],
        med_id_new: batchDetails[5],
        rate_new: parseFloat(batchDetails[2]) || 0,
        batchOptions: item.batchOptions.map(opt => ({
          ...opt,
          selected: opt.value === selectedOption.value
        })),
        hiddenInputs: {
          ...item.hiddenInputs,
          med_batch_no: batchDetails[4]
        }
      };

      const qty = Math.min(1, availableQty);
      updatedRows[index] = recalculateRowValues(
        updatedItem,
        qty,
        item.discount_type || '%',
        item.discount_value || ''
      );

      return updatedRows;
    });
  };

  const handleQuantityChange = (index, newQuantity) => {
    let quantity = Math.max(1, parseFloat(newQuantity) || 1);
    if (isNaN(quantity)) {
      quantity = 1;
    }

    const item = itemRows[index];
    const selectedBatchOption = item.batchOptions.find(opt => opt.selected);
    if (!selectedBatchOption) return;

    const batchDetails = selectedBatchOption.value.split('`');
    const availableQty = parseFloat(batchDetails[0]);

    if (quantity > availableQty) {
      Swal.fire({
        icon: 'error',
        title: 'Invalid Quantity',
        text: `Cannot exceed available quantity (${availableQty}) for this batch`,
      });
      return;
    }

    setItemRows(prevRows => {
      const updatedRows = [...prevRows];
      const item = updatedRows[index];

      updatedRows[index] = recalculateRowValues(
        item,
        quantity,
        item.discount_type || '%',
        item.discount_value || ''
      );

      return updatedRows;
    });
  };

  function convertexpdate(exp_date) {
    const monthNames = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN",
      "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"
    ];
    const d = new Date(exp_date);
    return monthNames[d.getMonth()] + '-' + d.getFullYear();
  }


  const hasDuplicateMedicineBatch = (medId, batchNo) => {
    return itemRows.some(item =>
      item.product === medId && item.batch_no === batchNo
    );
  };


  const calculateTotals = () => {
    let taxTotal = 0;
    let productTotal = 0;
    let discountTotal = 0;
    let beforeDiscountTotal = 0;

    itemRows.forEach(item => {
      taxTotal += parseFloat(item.tax_value) || 0;
      productTotal += parseFloat(item.med_value) || 0;
      discountTotal += parseFloat(item.discount_amount) || 0;
      beforeDiscountTotal += parseFloat(item.before_discount_total) || 0;
    });

    let roundedProductTotal = productTotal;
    let roundedProductTotal1 = Math.round(productTotal);
    let roundedProductTotal_round = Math.round(roundedProductTotal);

    const roundOffDifference = roundedProductTotal1 - productTotal;

    // Check direction
    let direction = roundOffDifference > 0 ? "Rounded Up" : roundOffDifference < 0 ? "Rounded Down" : "No Rounding Needed";
    let roundOptions = [{ label: '-', value: '-' }, { label: '+', value: '+' }];
    console.log(`Round Off Difference: ${roundOffDifference}, Direction: ${direction}`);
    setRoundoffAmount((roundedProductTotal1 - productTotal).toFixed(2));

    if (direction === "Rounded Down") {
      handleRoundOffChange(roundOptions[0]);
    } else {
      handleRoundOffChange(roundOptions[1]);
    }

    console.log(`Total Product Value: ${productTotal.toFixed(2)}, Rounded Total: ${roundedProductTotal1}, Direction: ${direction}`);
    setPayAmout(parseFloat(roundedProductTotal_round.toFixed(2)));
    setTotalRate(parseFloat(roundedProductTotal_round.toFixed(2)));
    setTotalTaxValue(parseFloat(taxTotal.toFixed(2)));
    setTotalProductValue(parseFloat(roundedProductTotal.toFixed(2)));
    setTotalDiscountAmount(parseFloat(discountTotal.toFixed(2)));
    setTotalBeforeDiscount(parseFloat(beforeDiscountTotal.toFixed(2)));
  };

  useEffect(() => {
    calculateTotals();
  }, [itemRows]);

  const handlePayType = (option) => {
    console.log('Selected payment type:', option);
    setPayType(option);
    setChequeNo('');
    setChequeDate('');
    setBankName('');
    setBankRefNumber('');
    setBankLocation('');
    setPaymentType(option.value);
  }


  // Create a handler function for Round Off changes
  const handleRoundOffChange = (selectedOption) => {
    setRoundOff(selectedOption);
    // Call your custom function here
    // Example: recalculate totals or update payment amount
    // calculateTotals(); // or any other function you want
    console.log('Round Off changed:', selectedOption);
  };


  // Save Bill function
  const handleSaveBill = useCallback(async (printing) => {
    const user_id = localStorage.getItem('id') || 28;

    // Safely map itemRows
    const cleanItemRows = itemRows.map(item => ({
      ...item,
      product: typeof item.product === 'string' ? item.product : '',
    }));

    if (!mobile) {
      Swal.fire({ icon: 'warning', title: 'Warning', text: 'Please fill in the Mobile No or Patient Id or Visit Id.' });
      return;
    }

    // Enhanced validation
    if (!patientName?.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'Warning',
        text: 'Patient Name is required.'
      });
      return;
    }

    if (!visitId) {
      Swal.fire({
        icon: 'warning',
        title: 'Warning',
        text: 'Visit ID is required.'
      });
      return;
    }

    if (!itemRows.length) {
      Swal.fire({
        icon: 'warning',
        title: 'Warning',
        text: 'Please add at least one item to the bill.'
      });
      return;
    }

    // Validate payments sum and detail completeness
    const totalPaid = payments.reduce((sum, p) => sum + parseFloat(p.amount || 0), 0);
    if (Math.abs(totalPaid - totalRate) > 0.01) {
      Swal.fire({
        icon: 'warning',
        title: 'Amount Mismatch',
        text: `Total payment (₹${totalPaid.toFixed(2)}) must equal Total Bill Amount (₹${(parseFloat(totalRate) || 0).toFixed(2)}).`
      });
      return;
    }

    // Validate BANK/CHEQUE completeness
    for (let i = 0; i < payments.length; i++) {
      const p = payments[i];
      if (p.payType?.value === "BANK") {
        if (!p.bankRefNumber || !p.bankLocation) {
          Swal.fire({ icon: 'warning', title: 'Warning', text: `Please fill in all bank details for payment row ${i + 1}.` });
          return;
        }
      } else if (p.payType?.value === "CHEQUE") {
        if (!p.chequeNo || !p.chequeDate || !p.bankName) {
          Swal.fire({ icon: 'warning', title: 'Warning', text: `Please fill in all cheque details for payment row ${i + 1}.` });
          return;
        }
      }
    }

    const cleanPayments = payments.map(p => ({
      payType: p.payType,
      amount: parseFloat(p.amount) || 0,
      bankRefNumber: p.bankRefNumber || '',
      bankLocation: p.bankLocation,
      chequeNo: p.chequeNo || '',
      chequeDate: p.chequeDate || '',
      bankName: p.bankName || ''
    }));

    const bankPay = payments.find(p => p.payType?.value === 'BANK');
    const chequePay = payments.find(p => p.payType?.value === 'CHEQUE');

    // Collect all required data with null checks
    const billData = {
      patientName: patientName || '',
      visitId: visitId || '',
      billTo: billTo || '',
      itemRows: cleanItemRows,
      roundOff: roundOff || 0,
      payAmout: totalRate || 0,
      payType: payments[0]?.payType || null,
      location: location || '',
      doctor: doctor || '',
      paymentType: payments[0]?.payType?.value || '',
      bankRefNumber: bankPay?.bankRefNumber || '',
      bankLocation: bankPay?.bankLocation || null,
      chequeNo: chequePay?.chequeNo || '',
      chequeDate: chequePay?.chequeDate || '',
      bankName: chequePay?.bankName || '',
      value1: value1 || '',
      searchid: searchid || '',
      searchtype: searchtype || '',
      salesTaxDetails: salesTaxDetails || {},
      phone: phone || '',
      customers: customers || '',
      med_neg_stock: med_neg_stock || '',
      roundOffAmount: roundOffAmount || 0,
      totalRate: totalRate || 0,
      discountAmount: totalDiscountAmount || 0,
      beforeDiscountTotal: totalBeforeDiscount || 0,
      bankaccount: bankaccount || '',
      advanceno: advanceno || '',
      user_id: user_id || '',
      printing: printing || 'no',
      doctorVisitId: doctorVisitId || '',
      payments: cleanPayments
    };

    setDisablebutton(true);
    try {
      const response = await axios.post(BASE_URL + '/pharmacy/save_bill', billData);
      if (response.data.status === 'success') {
        const successMessage = `The bill has been saved successfully. ${response.data.invoice_no || ''}`;

        Swal.fire({
          icon: 'success',
          title: 'Bill Saved',
          text: successMessage
        });

        // Reset form state
        setMobile('');
        setPatientName('');
        setVisitId('');
        setItemRows([]);
        setPayAmout(0);
        setTotalRate(0);
        setPayType(null);
        setMedicines(null);
        setQuantity('');
        setPatientAge('');
        setChequeNo('');
        setChequeDate('');
        setBankName('');
        setBankRefNumber('');
        setBankLocation('');
        setPayments([{
          id: Date.now(),
          payType: payTypeOptions[0] || null,
          amount: '',
          bankRefNumber: '',
          bankLocation: null,
          chequeNo: '',
          chequeDate: '',
          bankName: '',
          isAutoVal: true
        }]);

        if (response.data.print === '1') {
          window.open(response.data.print_url, '_blank');
        }
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: response.data.message || 'Failed to save bill.'
        });
      }
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.response?.data?.message || error.message || 'Failed to save bill.'
      });
    } finally {
      setDisablebutton(false);
    }
  }, [itemRows, payments, patientName, visitId, billTo, roundOff, location, doctor, value1,
    searchid, searchtype, salesTaxDetails, phone, customers, med_neg_stock,
    roundOffAmount, totalRate, bankaccount, advanceno, payTypeOptions, mobile, doctorVisitId]);


  const handleSaveBillEstimate = useCallback(async (printing) => {
    const user_id = localStorage.getItem('id') || 28;

    // Safely map itemRows
    const cleanItemRows = itemRows.map(item => ({
      ...item,
      product: typeof item.product === 'string' ? item.product : '',
    }));

    if (!mobile) {
      Swal.fire({ icon: 'warning', title: 'Warning', text: 'Please fill in the Mobile No or Patient Id or Visit Id.' });
      return;
    }

    // Enhanced validation
    if (!patientName?.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'Warning',
        text: 'Patient Name is required.'
      });
      return;
    }

    if (!visitId) {
      Swal.fire({
        icon: 'warning',
        title: 'Warning',
        text: 'Visit ID is required.'
      });
      return;
    }

    if (!itemRows.length) {
      Swal.fire({
        icon: 'warning',
        title: 'Warning',
        text: 'Please add at least one item to the bill.'
      });
      return;
    }

    // Validate payments sum and detail completeness
    const totalPaid = payments.reduce((sum, p) => sum + parseFloat(p.amount || 0), 0);
    if (Math.abs(totalPaid - totalRate) > 0.01) {
      Swal.fire({
        icon: 'warning',
        title: 'Amount Mismatch',
        text: `Total payment (₹${totalPaid.toFixed(2)}) must equal Total Bill Amount (₹${(parseFloat(totalRate) || 0).toFixed(2)}).`
      });
      return;
    }

    // Validate BANK/CHEQUE completeness
    for (let i = 0; i < payments.length; i++) {
      const p = payments[i];
      if (p.payType?.value === "BANK") {
        if (!p.bankRefNumber || !p.bankLocation) {
          Swal.fire({ icon: 'warning', title: 'Warning', text: `Please fill in all bank details for payment row ${i + 1}.` });
          return;
        }
      } else if (p.payType?.value === "CHEQUE") {
        if (!p.chequeNo || !p.chequeDate || !p.bankName) {
          Swal.fire({ icon: 'warning', title: 'Warning', text: `Please fill in all cheque details for payment row ${i + 1}.` });
          return;
        }
      }
    }

    const cleanPayments = payments.map(p => ({
      payType: p.payType,
      amount: parseFloat(p.amount) || 0,
      bankRefNumber: p.bankRefNumber || '',
      bankLocation: p.bankLocation,
      chequeNo: p.chequeNo || '',
      chequeDate: p.chequeDate || '',
      bankName: p.bankName || ''
    }));

    const bankPay = payments.find(p => p.payType?.value === 'BANK');
    const chequePay = payments.find(p => p.payType?.value === 'CHEQUE');

    // Collect all required data with null checks
    const billData = {
      patientName: patientName || '',
      visitId: visitId || '',
      billTo: billTo || '',
      itemRows: cleanItemRows,
      roundOff: roundOff || 0,
      payAmout: totalRate || 0,
      payType: payments[0]?.payType || null,
      location: location || '',
      doctor: doctor || '',
      paymentType: payments[0]?.payType?.value || '',
      bankRefNumber: bankPay?.bankRefNumber || '',
      bankLocation: bankPay?.bankLocation || null,
      chequeNo: chequePay?.chequeNo || '',
      chequeDate: chequePay?.chequeDate || '',
      bankName: chequePay?.bankName || '',
      value1: value1 || '',
      searchid: searchid || '',
      searchtype: searchtype || '',
      salesTaxDetails: salesTaxDetails || {},
      phone: phone || '',
      customers: customers || '',
      med_neg_stock: med_neg_stock || '',
      roundOffAmount: roundOffAmount || 0,
      totalRate: totalRate || 0,
      discountAmount: totalDiscountAmount || 0,
      beforeDiscountTotal: totalBeforeDiscount || 0,
      bankaccount: bankaccount || '',
      advanceno: advanceno || '',
      user_id: user_id || '',
      printing: printing || 'no',
      doctorVisitId: doctorVisitId || '',
      payments: cleanPayments
    };

    setDisablebutton(true);
    try {
      const response = await axios.post(BASE_URL + '/pharmacy/save_bill_estimation', billData);
      if (response.data.status === 'success') {
        const successMessage = `The bill has been saved successfully. ${response.data.invoice_no || ''}`;

        Swal.fire({
          icon: 'success',
          title: 'Bill Saved',
          text: successMessage
        });

        // Reset form state
        setMobile('');
        setPatientName('');
        setVisitId('');
        setItemRows([]);
        setPayAmout(0);
        setTotalRate(0);
        setPayType(null);
        setMedicines(null);
        setQuantity('');
        setPatientAge('');
        setChequeNo('');
        setChequeDate('');
        setBankName('');
        setBankRefNumber('');
        setBankLocation('');
        setPayments([{
          id: Date.now(),
          payType: payTypeOptions[0] || null,
          amount: '',
          bankRefNumber: '',
          bankLocation: null,
          chequeNo: '',
          chequeDate: '',
          bankName: '',
          isAutoVal: true
        }]);

        if (response.data.print === '1') {
          window.open(response.data.print_url, '_blank');
        }
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: response.data.message || 'Failed to save bill.'
        });
      }
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.response?.data?.message || error.message || 'Failed to save bill.'
      });
    } finally {
      setDisablebutton(false);
    }
  }, [itemRows, payments, patientName, visitId, billTo, roundOff, location, doctor, value1,
    searchid, searchtype, salesTaxDetails, phone, customers, med_neg_stock,
    roundOffAmount, totalRate, bankaccount, advanceno, payTypeOptions, mobile, doctorVisitId]);



  const handleSaveAndPrint = useCallback(async () => {
    await handleSaveBill('yes');
  }, [handleSaveBill]);

  const handleEstimationBill = useCallback(async () => {
    await handleSaveBillEstimate('no');
  }, [handleSaveBillEstimate]);

  // Keyboard event handler
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'F7') {
        e.preventDefault();
        handleSaveBill('no');
      } else if (e.key === 'F8') {
        e.preventDefault();
        handleSaveAndPrint();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleSaveBill, handleSaveAndPrint]);

  const [isFullScreen, setIsFullScreen] = useState(false);

  const toggleFullScreen = () => {
    if (screenfull.isEnabled) {
      screenfull.toggle();
      setIsFullScreen(!isFullScreen);
    }
  };


  const handleShortKeys = () => {
    Swal.fire({
      title: '<h3 style="color: #4a4a4a;">💡 Keyboard Shortcuts</h3>',
      html: `
      <div style="text-align: left; font-size: 16px; color: #333;">
        <ul style="list-style-type: none; padding-left: 0;">
          <li><strong>🔹 F7</strong>: Save Bill</li>
          <li><strong>🔹 F8</strong>: Save and Print Bill</li>
          <li><strong>🔹 Ctrl + ➡️</strong>: Focus on Add Item Button</li>
          <li><strong>🔹 Ctrl + ⬅️</strong>: Focus on Medicine Select</li>
          <li><strong>🔹 Enter</strong>: Move to next input field</li>
        </ul>
      </div>
    `,
      background: '#f9f9f9',
      customClass: {
        popup: 'swal2-shortcut-popup',
      },
      confirmButtonColor: '#007BFF',
      confirmButtonText: 'Got It!',
      width: '450px',
      padding: '1.5rem'
    });
  };


  const handlecreditpaymentpage = () => {
    window.open(`${PUBLIC_URL}/billing_credit_outstanding2_list/${phone}`, '_blank');
  };

  const handlepharmacycreditpaymentpage = () => {
    window.open(`${PUBLIC_URL}/sales_outstanding2_list/${phone}`, '_blank');
  };



  return (
    <>
      <div style={{ float: 'right', marginRight: '20px', marginTop: '1px' }}>
        <div className="d-flex align-items-center justify-content-center">
          {
            estimationBillsButton && (
              <Button color="pink" variant="solid" onClick={() => setEstimationBillsModal(true)} style={{ marginRight: '10px' }}><span style={{ fontSize: '10px', fontWeight: 500 }} >Estimation Bills</span></Button>
            )
          }
          {
            prescriptionButton && (
              <Button color="pink" variant="solid" onClick={() => setPrescriptionModal(true)} style={{ marginRight: '10px' }}><span style={{ fontSize: '10px', fontWeight: 500 }} >Doctor's Prescription</span></Button>
            )
          }
          {
            listButton && (
              <Button color="pink" variant="solid" onClick={() => setListModel(true)} style={{ marginRight: '10px' }}><span style={{ fontSize: '10px', fontWeight: 500 }} >Bills list</span></Button>
            )
          }
          <p onClick={handleShortKeys} className="shortcut-trigger"><BsFillKeyboardFill size={20} /> Shortcut Keys</p>&nbsp;&nbsp;&nbsp;&nbsp;
          <Button type="primary" onClick={toggleFullScreen}>
            <span style={{ fontSize: '10px', fontWeight: 500 }}>
              {isFullScreen ? 'Exit Fullscreen' : 'Go Fullscreen'}{' '}
              {isFullScreen ? (
                <FullscreenExitOutlined style={{ fontSize: '12px' }} />
              ) : (
                <FullscreenOutlined style={{ fontSize: '12px' }} />
              )}
            </span>
          </Button>
        </div>
      </div>

      <br />
      <br />
      <Row gutter={[8, 8]}>
        <Col xs={24} sm={24} md={12} xl={6}>
          <AsyncSelect
            label="Mobile No or Patient Id or visit Id(*)"
            placeholder=""
            value={mobile}
            onChange={handleSelect}
            loadOptions={handlePatientSearch}
            options={patientNamedetails} // This is important!
            tabIndex={1}
            ref={mobileSelectRef}
          />

        </Col>
        <Col xs={24} sm={24} md={12} xl={6}>
          <div className={`floating-input-container ${patientName ? 'filled' : ''}`}>
            <input
              type="text"
              value={patientName}
              name="patient_name"
              tabIndex={2}
              onKeyDown={handleEnterKey}
              onChange={(e) => setPatientName(e.target.value)}
              ref={patientNameRef}
              required
            />
            <label>Patient Name (*)</label>
          </div>
        </Col>
        <Col xs={24} sm={24} md={12} xl={6}>
          <div className={`floating-input-container ${visitId ? 'filled' : ''}`}>
            <input
              type="text"
              value={visitId}
              tabIndex={3}
              name="visit_id"
              onKeyDown={handleEnterKey}
              onChange={(e) => setVisitId(e.target.value)}
              ref={visitIdRef}
              required
            />
            <label>Visit Id</label>
          </div>
        </Col>
        <Col xs={24} sm={24} md={12} xl={6}>
          <FloatingSelect
            label="Bill To (*)"
            placeholder=""
            tabIndex={4}
            options={orgaisation_details}
            value={billTo}
            onChange={(option) => setbillTo(option)}
          />
        </Col>
        <Col xs={24} sm={24} md={12} xl={6}>
          <FloatingSelect
            label="Medicine"
            placeholder=""
            tabIndex={5}
            options={medicinedetails}
            value={medicines}
            onChange={handleMedicineadd}
            ref={medicineSelectRef}
          />
          {medicineQutityCheck && (

            medicineStock.length > 0 ? (
              medicineStock.map((item, index) => (
                <p style={{ background: '#b91414de', color: 'white', marginBottom: 0 }}>{item.med_pos} : {item.remaining_quantity}</p>
              ))
            ) : (
              <p style={{ background: '#b91414de', color: 'white', marginBottom: 0 }}>No Record Found.</p>
            )
          )}


        </Col>

        <Col xs={24} sm={24} md={12} xl={6}>
          <div className={`floating-input-container ${quantity ? 'filled' : ''}`}>
            <input
              type="text"
              value={quantity}
              maxLength={6}
              name="Quantity"
              onChange={(e) => setQuantity(e.target.value)}
              //onKeyDown={ItemsAdd}
              onKeyDown={(e) => {
                //handleKeyDown(e, AddBTnRef, productRef, false);

                if (e.ctrlKey && e.key === 'ArrowRight') {
                  AddBTnRef.current?.focus();
                } else if (e.ctrlKey && e.key === 'ArrowLeft') {
                  medicineSelectRef.current?.focus();
                } else if (e.key === 'Enter') {
                  e.preventDefault(); // Optional: avoid form submit or beep
                  if (!isAdding) {
                    ItemsAdd();
                  }
                }
              }}
              required
            />
            <label>Quantity</label>
          </div>
        </Col>
        <Col xs={24} sm={24} md={12} xl={6}>
          <div className="text-center w-100 h-80 mt-2">
            <Button block id="add" name="add" ref={AddBTnRef} disabled={isAdding} style={{ background: 'rgb(7 0 138)', color: 'aliceblue', borderRadius: '20px' }} onClick={ItemsAdd}>{isAdding ? 'Adding...' : 'Add item list'}</Button>
          </div>
        </Col>
        <Col xs={24} sm={24} md={12} xl={6}>
          <Row>
            <Col xs={24} sm={24} md={12} xl={16}>
              <label style={{ color: 'black', fontWeight: 'bold' }}>Is Prescription Avaliable</label><br />
              <Radio.Group options={plainOptions} onChange={onChange1} value={value1} />
            </Col>
            <Col xs={24} sm={24} md={12} xl={8}>
              <div style={{ alignItems: 'center' }}>
                <h6 style={{ color: '#b91414de' }}><span >Patient Age:</span> {patientAge}</h6>
              </div>
            </Col>

          </Row>
        </Col>
      </Row>
      <Row gutter={[12, 12]} className="mt-2">
        <Col xs={24} sm={24} md={24} xl={24}>
          <div style={{ overflowX: 'auto' }}>
            {/* Table Header */}
            <table
              className="table-sm"
              style={{
                tableLayout: 'fixed',
                width: '100%',
                minWidth: '1200px', // Set min width to handle long data properly
              }}
            >
              <thead style={customcss}>
                <tr style={customcss}>
                  <th style={{ width: '20%' }}>Item Code/Description</th>
                  <th style={{ width: '12%' }}>Batch no</th>
                  <th style={{ width: '10%' }}>Location</th>
                  <th style={{ width: '7%' }}>Rate</th>
                  <th style={{ width: '7%' }}>Bill Qty</th>
                  <th style={{ width: '7%' }}>Disc. Type</th>
                  <th style={{ width: '7%' }}>Discount</th>
                  <th style={{ width: '6%' }}>TAX %</th>
                  <th style={{ width: '9%' }}>TAX Value</th>
                  <th style={{ width: '10%' }}>Product Value</th>
                  <th style={{ width: '5%' }}>Action</th>
                </tr>
              </thead>
            </table>

            {/* Scrollable Table Body */}
            <div style={{ maxHeight: '30em', overflowY: 'auto' }}>
              <table
                className="table-sm"
                style={{
                  tableLayout: 'fixed',
                  width: '100%',
                  minWidth: '1200px',
                }}
              >
                <tbody className="bg-white">
                  {itemRows.map((item, index) => (
                    <tr key={index} style={{ background: '#fff', borderBottom: '5px solid #f8f9fa' }}>
                      <td style={{ width: '20%' }}>
                        <input
                          type="text"
                          value={item.product_label}
                          className="form-control no-border hover-effect"
                          readOnly
                        />
                      </td>
                      <td style={{ width: '12%' }}>
                        <select
                          className="form-control no-border"
                          value={item.batchOptions.find(opt => opt.selected)?.value || ''}
                          onChange={(e) => {
                            const selectedOption = item.batchOptions.find(opt => opt.value === e.target.value);
                            if (selectedOption) {
                              handleBatchChange(index, selectedOption);
                            }
                          }}
                        >
                          {item.batchOptions.map((opt, idx) => (
                            <option key={idx} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td style={{ width: '10%' }}>
                        <select className="form-control no-border" value={item.location_id} readOnly>
                          {item.locationOptions.map((loc) => (
                            <option key={loc.value} value={loc.value}>
                              {loc.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td style={{ width: '7%' }}>
                        <strong>{parseFloat(item.rate).toFixed(2)}</strong>
                      </td>
                      <td style={{ width: '7%' }}>
                        <input
                          type="number"
                          className="form-control no-border"
                          value={item.quantity}
                          onChange={(e) => {
                            const value = e.target.value;
                            if (value === "" || (parseFloat(value) > 0 && !isNaN(value))) {
                              handleQuantityChange(index, value);
                            }
                          }}
                          onBlur={(e) => {
                            if (!e.target.value || parseFloat(e.target.value) <= 0) {
                              handleQuantityChange(index, 1);
                            }
                          }}
                          min="1"
                          step="1"
                        />
                      </td>
                      <td style={{ width: '7%' }}>
                        <select
                          className="form-control no-border"
                          value={item.discount_type || '%'}
                          onChange={(e) => handleDiscountChange(index, 'discount_type', e.target.value)}
                        >
                          <option value="%">%</option>
                          <option value="₹">₹</option>
                        </select>
                      </td>
                      <td style={{ width: '7%' }}>
                        <input
                          type="number"
                          className="form-control no-border"
                          value={item.discount_value || ''}
                          placeholder="0"
                          onChange={(e) => {
                            const val = e.target.value;
                            if (val === "" || (parseFloat(val) >= 0 && !isNaN(val))) {
                              handleDiscountChange(index, 'discount_value', val);
                            }
                          }}
                          min="0"
                          step="any"
                        />
                      </td>
                      <td style={{ width: '6%' }}>{item.GST}</td>
                      <td style={{ width: '9%' }}><strong>{item.tax_value}</strong></td>
                      <td style={{ width: '10%' }}><strong>{item.med_value}</strong></td>
                      <td style={{ width: '5%' }}>
                        <Badge
                          bg="danger"
                          onClick={() => handleRemoveRow(index)}
                          style={{
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '1px',
                            padding: '1px 5px',
                            fontSize: '0.65rem'
                          }}
                        >
                          <MdDeleteSweep size={18} />
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>

            </div>
            <div style={{
              background: '#f8f9fa',
              padding: '10px',
              textAlign: 'right',
              fontWeight: 'bold',
              borderTop: '1px solid #dee2e6'
            }} className="d-flex justify-content-between">
              <div>
                Items Count : {itemRows.length}
              </div>
              <div>
                Total Before Discount: ₹{totalBeforeDiscount.toFixed(2)} <br />
                Total Discount: ₹{totalDiscountAmount.toFixed(2)} <br />
                Total Tax Value: ₹{totalTaxValue.toFixed(2)} <br />
                Total Product Value: ₹{totalProductValue.toFixed(2)}
              </div>
            </div>
          </div>
        </Col>
      </Row>
      <footer style={{ position: isMobile ? 'static' : 'static', bottom: 0, padding: '16px', width: '-webkit-fill-available' }}>
        <Row gutter={[16, 16]} style={{ width: '100%', bottom: 20, }}>

          <Col xs={24} sm={24} md={8} xl={8}>
            <FloatingSelect
              label="Round Off"
              placeholder=""
              options={roundOffOptions}
              value={roundOff}
              onChange={handleRoundOffChange}
            />
          </Col>
          <Col xs={24} sm={24} md={8} xl={8}>
            <FloatingSelect
              label="Location (*)"
              placeholder=""
              options={locationOptions}
              value={location}
              onChange={(selected) => setLocation(selected)}
              style={{ width: '-webkit-fill-available' }}
            />
          </Col>
          <Col xs={24} sm={24} md={8} xl={8}>
            <FloatingSelect
              label="Doctor (*)"
              placeholder=""
              options={doctorOptions}
              value={doctor}
              onChange={(option) => setDoctor(option)}
            />
          </Col>
        </Row>

        {/* Multiple Payment Methods Section */}
        <div style={{ background: '#f8f9fa', padding: '15px', borderRadius: '8px', marginTop: '15px', marginBottom: '15px', border: '1px solid #dee2e6' }}>
          {(() => {
            const rateVal = parseFloat(totalRate) || 0;
            const totalPaid = payments.reduce((sum, p) => sum + parseFloat(p.amount || 0), 0);
            const remainingAmount = rateVal - totalPaid;
            const isPaidMatched = Math.abs(totalPaid - rateVal) < 0.01;

            return (
              <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                <h6 style={{ margin: 0, color: 'rgb(7 0 138)', fontWeight: 'bold' }}>💳 Payment Details</h6>
                <div style={{ fontSize: '13px' }}>
                  <span className="me-3">Bill Total: <strong>₹{rateVal.toFixed(2)}</strong></span>
                  <span className="me-3">Total Paid: <strong style={{ color: isPaidMatched ? 'green' : 'red' }}>₹{totalPaid.toFixed(2)}</strong></span>
                  <span>Remaining: <strong style={{ color: isPaidMatched ? 'green' : 'red' }}>₹{remainingAmount.toFixed(2)}</strong></span>
                </div>
                <div style={{ fontSize: '13px' }}>
                  {/* <span className="me-3">Bill Total: <strong>₹{rateVal.toFixed(2)}</strong></span> */}
                  {hospitalCreditBalance > 0 ? (
                    <span className="me-3 metric-item" style={{ cursor: 'pointer' }} onClick={handlecreditpaymentpage} title="Click to view bills" >Hospital Credit Balance: <strong style={{ color: 'red' }}>₹{parseFloat(hospitalCreditBalance).toFixed(2)}</strong></span>
                  ) : null}
                  {pharmacyCreditBalance > 0 ? (
                    <span className="me-3 metric-item" style={{ cursor: 'pointer' }} onClick={handlepharmacycreditpaymentpage} title="Click to view bills" >Pharmacy Credit Balance: <strong style={{ color: 'red' }}>₹{parseFloat(pharmacyCreditBalance).toFixed(2)}</strong></span>
                  ) : null}

                </div>
                <Button
                  type="dashed"
                  onClick={handleAddPaymentRow}
                  style={{ borderColor: 'rgb(7 0 138)', color: 'rgb(7 0 138)', fontWeight: 'bold', borderRadius: '20px' }}
                >
                  + Add Payment Method
                </Button>
              </div>
            );
          })()}

          {payments.map((payment, index) => (
            <div key={payment.id} className="payment-row-container p-3 mb-2" style={{ background: '#fff', borderRadius: '6px', border: '1px solid #e9ecef' }}>
              <Row gutter={[12, 12]} align="middle">
                <Col xs={24} sm={24} md={6} lg={4}>
                  <FloatingSelect
                    label="Pay Type"
                    placeholder=""
                    options={payTypeOptions}
                    value={payment.payType}
                    onChange={(selected) => handlePaymentChange(payment.id, 'payType', selected)}
                  />
                </Col>
                <Col xs={24} sm={24} md={6} lg={4}>
                  <div className={`floating-input-container ${payment.amount ? 'filled' : ''}`}>
                    <input
                      type="number"
                      value={payment.amount}
                      onChange={(e) => handlePaymentChange(payment.id, 'amount', e.target.value)}
                      required
                    />
                    <label>Amount (*)</label>
                  </div>
                </Col>

                {payment.payType?.value === 'BANK' && (
                  <>
                    <Col xs={24} sm={12} md={5} lg={6}>
                      <div className={`floating-input-container ${payment.bankRefNumber ? 'filled' : ''}`}>
                        <input
                          type="text"
                          value={payment.bankRefNumber}
                          onChange={(e) => handlePaymentChange(payment.id, 'bankRefNumber', e.target.value)}
                        />
                        <label>Ref Number (*)</label>
                      </div>
                    </Col>
                    <Col xs={24} sm={12} md={5} lg={6}>
                      <FloatingSelect
                        label="Payment Through (*)"
                        placeholder=""
                        options={bankLocationOptions}
                        value={payment.bankLocation}
                        onChange={(selected) => handlePaymentChange(payment.id, 'bankLocation', selected)}
                      />
                    </Col>
                  </>
                )}

                {payment.payType?.value === 'CHEQUE' && (
                  <>
                    <Col xs={24} sm={12} md={4} lg={4}>
                      <div className={`floating-input-container ${payment.chequeNo ? 'filled' : ''}`}>
                        <input
                          type="text"
                          value={payment.chequeNo}
                          onChange={(e) => handlePaymentChange(payment.id, 'chequeNo', e.target.value)}
                        />
                        <label>Cheque No (*)</label>
                      </div>
                    </Col>
                    <Col xs={24} sm={12} md={4} lg={4}>
                      <div className={`floating-input-container ${payment.chequeDate ? 'filled' : ''}`}>
                        <input
                          type="date"
                          value={payment.chequeDate}
                          onChange={(e) => handlePaymentChange(payment.id, 'chequeDate', e.target.value)}
                        />
                        <label>Cheque Date (*)</label>
                      </div>
                    </Col>
                    <Col xs={24} sm={12} md={4} lg={4}>
                      <div className={`floating-input-container ${payment.bankName ? 'filled' : ''}`}>
                        <input
                          type="text"
                          value={payment.bankName}
                          onChange={(e) => handlePaymentChange(payment.id, 'bankName', e.target.value)}
                        />
                        <label>Bank Name (*)</label>
                      </div>
                    </Col>
                  </>
                )}

                {payments.length > 1 && (
                  <Col xs={24} sm={24} md={2} className="text-end">
                    <Badge
                      bg="danger"
                      onClick={() => handleRemovePaymentRow(payment.id)}
                      style={{
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '1px',
                        padding: '5px 10px',
                        fontSize: '0.8rem'
                      }}
                    >
                      <MdDeleteSweep size={18} /> Delete
                    </Badge>
                  </Col>
                )}
              </Row>
            </div>
          ))}
        </div>

        <Flex gap={12} className="mt-2" wrap="wrap">
          <Button
            shape="round"
            style={{ background: 'rgb(7 0 138)', color: 'aliceblue' }}
            icon={<CiSaveDown1 />}
            size="middle"
            disabled={disablebutton}
            onClick={() => handleSaveBill('no')}
          >
            Save Bill
          </Button>
          <Button
            shape="round"
            style={{ background: 'rgb(7 0 138)', color: 'aliceblue' }}
            icon={<MdPrint />}
            size="middle"
            disabled={disablebutton}
            onClick={handleSaveAndPrint}
          >
            Save and Print
          </Button>
          <Button
            shape="round"
            style={{ background: 'rgb(7 0 138)', color: 'aliceblue' }}
            icon={<VscSaveAll />}
            size="middle"
            disabled={disablebutton}
            onClick={handleEstimationBill}
          >
            Estimation Bill
          </Button>
        </Flex>
      </footer>

      {/* ----------- expired medicines --------------- */}
      {/* <Modal show={show} onHide={handleClose} size="xl" centered> */}
      <Modal show={showExpiredModal} onHide={() => setShowExpiredModal(false)} size="xl" centered>
        <Modal.Header closeButton>
          <Modal.Title className="fw-bold text-danger">🧾 Expired Medicines</Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ maxHeight: '70vh', overflowY: 'auto' }}>
          {loading ? (
            <div className="text-center py-4">
              <Spinner animation="border" variant="danger" />
            </div>
          ) : expireddata.length > 0 ? (
            <Table bordered hover responsive className="align-middle text-center">
              <thead className="table-dark">
                <tr>
                  <th>#</th>
                  <th>Medicine</th>
                  <th>Batch No</th>
                  <th>Store Box</th>
                  <th>Remaining Qty</th>
                  <th>Expired On</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {expireddata.map((item, index) => (
                  <tr
                    key={index}
                    className={isExpired(item.med_expire_date) ? 'table-danger' : ''}
                  >
                    <td>{index + 1}</td>
                    <td className="text-start">{item.med_name}</td>
                    <td>{item.med_batch_no}</td>
                    <td>{item.med_store_box}</td>
                    <td>{item.remaining}</td>
                    <td>{dayjs(item.med_expire_date).format('DD MMM YYYY')}</td>
                    <td>
                      {isExpired(item.med_expire_date) ? (
                        <Badge bg="danger">Expired</Badge>
                      ) : (
                        <Badge bg="success">Valid</Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <div className="text-center text-muted">No expired medicines found.</div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowExpiredModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* <---------------- last 10 bills --------------- */}
      <Modal show={listModel} onHide={() => setListModel(false)} size="xl" centered>
        <Modal.Header closeButton>
          <Modal.Title className="fw-bold text-danger">🧾 Last 10 Bills List</Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ maxHeight: '70vh', overflowY: 'auto' }}>
          {loading ? (
            <div className="text-center py-4">
              <Spinner animation="border" variant="danger" />
            </div>
          ) : lastBillsdata.length > 0 ? (
            <Table bordered hover responsive className="align-middle text-center">
              <thead className="table-dark">
                <tr>
                  <th>#</th>
                  <th>Invoice No</th>
                  <th>Amount</th>
                  <th>Invoice Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {lastBillsdata.map((item, index) => (
                  <tr
                    key={index}
                  // className={isExpired(item.med_expire_date) ? 'table-danger' : ''}
                  >
                    <td>{index + 1}</td>
                    <td className="text-start">{item.invoice_no}</td>
                    <td>{item.total_cost}</td>
                    <td>{item.invoice_date}</td>
                    <td>
                      <div className="">

                        <Button type="primary" onClick={() => handleInvoiceMedicines(item.invoice_no, 1)}>Add</Button>
                        <Button color="purple" variant="solid" onClick={() => handleViewBill(item.id, 1)}>View</Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <div className="text-center text-muted">No Bills List.</div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setListModel(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>


      {/* <---------------- Estimation Bills --------------- */}
      <Modal show={estimationBillsModal} onHide={() => setEstimationBillsModal(false)} size="xl" centered>
        <Modal.Header closeButton>
          <Modal.Title className="fw-bold text-danger">🧾 Estimation Bills List</Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ maxHeight: '70vh', overflowY: 'auto' }}>
          {loading ? (
            <div className="text-center py-4">
              <Spinner animation="border" variant="danger" />
            </div>
          ) : estimationBillsData.length > 0 ? (
            <Table bordered hover responsive className="align-middle text-center">
              <thead className="table-dark">
                <tr>
                  <th>#</th>
                  <th>Invoice No</th>
                  <th>Amount</th>
                  <th>Invoice Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {estimationBillsData.map((item, index) => (
                  <tr
                    key={index}
                  // className={isExpired(item.med_expire_date) ? 'table-danger' : ''}
                  >
                    <td>{index + 1}</td>
                    <td className="text-start">{item.invoice_no}</td>
                    <td>{item.total_cost}</td>
                    <td>{item.invoice_date}</td>
                    <td>
                      <div className="">

                        <Button type="primary" onClick={() => handleInvoiceMedicines(item.invoice_no, 2)}>Add</Button>
                        <Button color="purple" variant="solid" onClick={() => handleViewEstimationBill(item.id, 2)}>View</Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <div className="text-center text-muted">No Bills List.</div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setEstimationBillsModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>


      <Modal show={prescriptionModal} onHide={() => setPrescriptionModal(false)} size="xl" centered>
        <Modal.Header closeButton>
          <Modal.Title className="fw-bold text-danger">🧾 Prescription</Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ maxHeight: '70vh', overflowY: 'auto' }}>
          {loading ? (
            <div className="text-center py-4">
              <Spinner animation="border" variant="danger" />
            </div>
          ) : prescriptionData.length > 0 ? (
            <Table bordered hover responsive className="align-middle text-center">
              <thead className="table-dark">
                <tr>
                  <th>#</th>
                  <th>Doctor Visit ID</th>
                  <th>Created At</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {prescriptionData.map((item, index) => (
                  <tr
                    key={index}
                  >
                    <td>{index + 1}</td>
                    <td className="text-start">{item.doc_visit_id}</td>
                    <td>{dayjs(item.created_at).format('DD-MM-YYYY HH:mm:ss A')}</td>
                    <td>
                      <div className="">
                        <Button type="primary" onClick={() => handleMedicinesPrescription(item)} style={{ marginRight: '10px' }}>Add</Button>
                        <Button color="purple" variant="solid" onClick={() => {
                          setSelectedPrescription(item);
                          setViewPrescriptionModal(true);
                        }}>View</Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <div className="text-center text-muted">No Bills List.</div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setPrescriptionModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal show={viewPrescriptionModal} onHide={() => setViewPrescriptionModal(false)} size="lg" centered>
        <Modal.Header closeButton>
          <Modal.Title className="fw-bold text-primary">💊 Prescription Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedPrescription && (
            <>
              <div className="mb-3 border-bottom pb-2">
                <p><strong>Visit ID:</strong> {selectedPrescription.doc_visit_id}</p>
                <p><strong>Date:</strong> {dayjs(selectedPrescription.created_at).format('DD-MM-YYYY HH:mm A')}</p>
                <p><strong>Doctor:</strong> {selectedPrescription.doctor_name}</p>
              </div>
              <Table bordered hover responsive className="align-middle text-center">
                <thead className="table-light">
                  <tr>
                    <th>S.No</th>
                    <th>Medicine Name</th>
                    <th>Dosage</th>
                    <th>Frequency</th>
                    <th>Duration</th>
                    <th>Qty</th>
                  </tr>
                </thead>
                <tbody>
                  {(typeof selectedPrescription.medicines === 'string' ? JSON.parse(selectedPrescription.medicines) : selectedPrescription.medicines).map((med, idx) => (
                    <tr key={idx}>
                      <td>{idx + 1}</td>
                      <td className="text-start">{med.medicine_name}</td>
                      <td>{med.dosage || "N/A"}</td>
                      <td>{med.frequency || "N/A"}</td>
                      <td>{med.duration || "N/A"}</td>
                      <td>{med.total_qty || "N/A"}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setViewPrescriptionModal(false)}>
            Close
          </Button>
          <Button variant="primary" onClick={() => {
            handleMedicinesPrescription(selectedPrescription);
            setViewPrescriptionModal(false);
          }}>
            Add to Bill
          </Button>
        </Modal.Footer>
      </Modal>

      {
        showModal && (
          <PharmacyBillModal
            show={showModal}
            onHide={() => setShowModal(false)}
            data={billData}
            handleInvoiceMedicines={handleInvoiceMedicines}
          />
        )
      }
    </>
  );
}

export default Createbill;