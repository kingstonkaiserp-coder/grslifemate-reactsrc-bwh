import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Select from 'react-select';
import axios from 'axios';
import Swal from 'sweetalert2';
import { BASE_URL } from "../../../App";


const MedicineBilling = () => {
  const navigate = useNavigate();
  
  // State variables
  const [formData, setFormData] = useState({
    phone: '',
    name: '',
    bill_to: 'Default Customer',
    location: '',
    doctor_name: 'Dr. Sr. Agnes MD, DNB',
    patient_visit_id: '',
    product_add: '',
    quantity_add: '',
    is_presc: '0',
    round_off_sign: '+',
    roundoff: '0',
    total_rate: '0',
    type_of_billing: 'nbilling',
    sales_withtax: '',
    searchtype: '',
    searchid: '',
    med_prescription_det: '',
    minimum_packing_quantity: '',
    minimum_order_quantity: '',
    neg_stock: '',
    customer: '1'
  });

  const [patients, setPatients] = useState([]);
  const [showPatientDropdown, setShowPatientDropdown] = useState(false);
  const [age, setAge] = useState('0');
  const [medicineOptions, setMedicineOptions] = useState([]);
  const [medicineLocation, setMedicineLocation] = useState('');
  const [showMedicineLocation, setShowMedicineLocation] = useState(false);
  const [items, setItems] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [total, setTotal] = useState(0);
  const [batchModal, setBatchModal] = useState({
    show: false,
    medId: '',
    medName: '',
    medQuantity: '',
    batches: [],
    selectedBatch: '',
    batchQuantity: '',
    batchRows: []
  });
  const [batchModalNeg, setBatchModalNeg] = useState({
    show: false,
    medId: '',
    medName: '',
    medQuantity: '',
    batchNo: '',
    batchQuantity: '',
    location: '',
    batchRows: []
  });
  const [expiredMedicines, setExpiredMedicines] = useState([]);
  const [showExpiredModal, setShowExpiredModal] = useState(false);
  const [locations, setLocations] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [organizations, setOrganizations] = useState([]);
  const [doctors, setDoctors] = useState([]);
const [doctor, setDoctor] = useState(null);
  const [payments, setPayments] = useState([{
    pay_amount: '0',
    type_of_sale: 'CASH',
    bank_account: '',
    payment_through: '',
    cheque_no: '',
    cheque_date: '',
    cheque_bank: ''
  }]);




     const [expireddata, setExpireddata] =useState([]);
      const [locationOptions , setLocationOptions] = useState([]);
      const [orgaisation_details , setOrgaisation_details] = useState([]);
      const [roundOffOptions , setRoundOffOptions] = useState([]);
      const [doctorOptions , setDoctorOptions] = useState([]);
      const [payTypeOptions , setPayTypeOptions] = useState([]);
      const [medicinedetails , setMedicinedetails] = useState([]);
    const [payType, setPayType] = useState(null);
    const [negstock , setNegstock] = useState([]);
  const [salesTaxDetails , setSalesTaxDetails] = useState([]);
    const [loading, setLoading] = useState(false);

  // Refs
  const phoneRef = useRef(null);
  const quantityAddRef = useRef(null);
  const productAddRef = useRef(null);

  // Load initial data
  useEffect(() => {
    // Fetch initial data like locations, customers, organizations, etc.
    const fetchInitialData = async () => {
      try {
        const data = {
            id: localStorage.getItem('id'),
            location: localStorage.getItem('location')
        }

        axios.post(BASE_URL+ '/Pharmacybilling_index', data).then((response) => {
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
                    setLocations(locations[0] || null);

                     const orgDetails = response?.data?.orgaisation_details?.map(loc => (
                        {
                        label: loc.org_name,
                        value: loc.org_id,
                        })) || [];

                        const org_name = [
                            { label: "Default Customer", value: "Default Customer" },
                            ...orgDetails,
                        ];
                    setOrganizations(org_name);
                    //setbillTo(org_name[0] || null)

                     const roundOffOptions = response?.data?.roundOffOptions?.map(loc => ({
                        label: loc.label,
                        value: loc.value,
                        })) || [];

                    setRoundOffOptions(roundOffOptions)

                     const doctorOptions = response?.data?.doctorOptions?.map(loc => ({
                        label: loc.label,
                        value: loc.value,
                        })) || [];
                        
                    setDoctors(doctorOptions)
                    setDoctor(doctorOptions[0] || null);
                    
                    const payTypeOptions = response?.data?.payTypeOptions?.map(loc => ({
                        label: loc.label,
                        value: loc.value,
                        })) || [];
                        
                    setPayTypeOptions(payTypeOptions)
                    setPayType(payTypeOptions[0] || null);
                    
                    const medicine_details = response?.data?.medicine_details?.map(loc => ({
                        label: loc.name,
                        value: loc.medicine_code,
                        })) || [];
                        
                    setMedicinedetails(medicine_details)


                    setNegstock(response?.data?.neg_stock[0].allow_negative_stock);
                    setSalesTaxDetails(response?.data?.sales_tax_details);

                } else {
                    alert('Login failed');
                }
            }).catch((error) => {
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: error.response.data.message,
                })
        }).finally(() =>{
            setLoading(false);
        });


        // Example API calls - replace with your actual endpoints
        // const locRes = await axios.get('/api/locations');
        // setLocations(locRes.data);
        
        const custRes = await axios.get('/api/customers');
        setCustomers(custRes.data);
        
        const orgRes = await axios.get('/api/organizations');
        setOrganizations(orgRes.data);
        
        const medRes = await axios.get('/api/medicines');
        setMedicineOptions(medRes.data.map(m => ({ value: m.medicine_code, label: m.name })));
        
        // Check for expired medicines
        const expRes = await axios.get('/api/expired-medicines');
        if (expRes.data.length > 0) {
          setExpiredMedicines(expRes.data);
          setShowExpiredModal(true);
        }
      } catch (error) {
        console.error('Error fetching initial data:', error);
      }
    };
    
    fetchInitialData();
    
    // Focus phone input on component mount
    phoneRef.current.focus();
  }, []);

  // Handle patient search
  const handlePatientSearch = async (e) => {
    const phone = e.target.value;
    setFormData({ ...formData, phone });
    
    if (phone.length >= 3) {
      try {
        const res = await axios.get(`/api/patient-search?phone=${encodeURIComponent(phone)}`);
        setPatients(res.data);
        setShowPatientDropdown(true);
      } catch (error) {
        console.error('Error searching patients:', error);
      }
    } else {
      setShowPatientDropdown(false);
    }
  };

  // Select patient from dropdown
  const selectPatient = (patient) => {
    setFormData({
      ...formData,
      name: patient.name,
      phone: patient.search_id,
      patient_visit_id: patient.patient_visit_id,
      doctor_name: patient.doctor_name || ''
    });
    setAge(patient.age || '0');
    setShowPatientDropdown(false);
  };

  // Handle medicine selection
  const handleMedicineSelect = async (selectedOption) => {
    if (!formData.location) {
      alert('Please select a location first');
      return;
    }
    
    setFormData({ ...formData, product_add: selectedOption.value });
    
    try {
      const res = await axios.get(`/api/medicine-details?med_id=${selectedOption.value}&location=${formData.location}`);
      const data = res.data;
      
      setMedicineLocation(data.med_data.map((m, i) => `${i+1}) ${m.med_pos} : ${m.remaining_quantity}`).join('<br>'));
      setShowMedicineLocation(true);
      
      setFormData(prev => ({
        ...prev,
        med_prescription_det: data.prescription_det[0].prescription,
        minimum_packing_quantity: data.prescription_det[0].packing_quantity,
        minimum_order_quantity: data.prescription_det[0].minimum_order_quantity
      }));
      
      quantityAddRef.current.focus();
    } catch (error) {
      console.error('Error fetching medicine details:', error);
    }
  };

  // Add item to bill
  const addItemToList = async () => {
    const { product_add, quantity_add, location, is_presc } = formData;
    
    if (!product_add || !quantity_add) {
      alert('Select the medicine and proper quantity');
      return;
    }
    
    const minOrderQty = parseFloat(formData.minimum_order_quantity);
    const minPackingQty = parseFloat(formData.minimum_packing_quantity);
    const quantity = parseFloat(quantity_add);
    
    if (quantity < minOrderQty) {
      alert(`Please enter quantity more than minimum order quantity (${minOrderQty})`);
      return;
    }
    
    if (quantity % minPackingQty !== 0) {
      alert(`Please enter quantity as per packing quantity (${minPackingQty})`);
      return;
    }
    
    try {
      const res = await axios.get(`/api/med-batch-details?med_id=${product_add}&med_quan=${quantity}&location=${location}`);
      
      if (res.data === 'Zero Quantity') {
        if (formData.neg_stock === 'No') {
          alert('Stock quantity is low than entered quantity');
          return;
        } else {
          // Show negative stock modal
          const medName = medicineOptions.find(m => m.value === product_add)?.label || '';
          setBatchModalNeg({
            show: true,
            medId: product_add,
            medName,
            medQuantity: quantity,
            batchNo: '',
            batchQuantity: '',
            location: '',
            batchRows: []
          });
          return;
        }
      }
      
      // Handle adding item to bill
      await addItemToListNew(quantity);
    } catch (error) {
      console.error('Error adding item:', error);
    }
  };

  // Add item with quantity check
  const addItemToListNew = async (quantity) => {
    // Implementation similar to your PHP code
    // This would involve checking stock, getting batch details, etc.
    // Then adding the item to the items state
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation checks
    if (!formData.doctor_name || !formData.patient_visit_id || !formData.name) {
      alert("Either Patient Name or Doctor Name or Visit Id Not Selected");
      return;
    }
    
    // Payment validation
    let paymentTotal = 0;
    let paymentErrors = 0;
    
    payments.forEach(payment => {
      paymentTotal += parseFloat(payment.pay_amount) || 0;
      
      if (!payment.pay_amount || payment.pay_amount === '0') {
        paymentErrors++;
      }
      
      if (payment.type_of_sale === 'BANK' && (!payment.bank_account || !payment.payment_through)) {
        paymentErrors++;
      }
      
      if (payment.type_of_sale === 'CHEQUE' && (!payment.cheque_no || !payment.cheque_date || !payment.cheque_bank)) {
        paymentErrors++;
      }
    });
    
    if (paymentErrors > 0) {
      alert('Please enter correct payment details');
      return;
    }
    
    if (parseFloat(formData.total_rate) !== paymentTotal) {
      alert('Payment total must match bill total');
      return;
    }
    
    // Stock validation
    let stockErrors = 0;
    
    for (const item of items) {
      try {
        const res = await axios.get(`/api/stock-check?product_code=${item.product}&quantity=${item.quantity}&location=${item.location}&batch=${item.batch}`);
        if (res.data !== 'success') {
          stockErrors++;
          alert(`${item.product_description} ${res.data === 0 ? 'is out of stock' : `current stock is ${res.data}`}`);
        }
      } catch (error) {
        console.error('Error checking stock:', error);
        stockErrors++;
      }
    }
    
    if (stockErrors > 0) {
      return;
    }
    
    // Submit form
    try {
      const billData = {
        ...formData,
        items,
        payments
      };
      
      const res = await axios.post('/api/nbilling', billData);
      
      if (res.data.success) {
        // Redirect or show success message
        navigate(`/invoice-normal?id=${res.data.bill_id}&disableprint=1`);
      }
    } catch (error) {
      console.error('Error submitting bill:', error);
    }
  };

  // Add payment row
  const addPaymentRow = () => {
    setPayments([...payments, {
      pay_amount: '0',
      type_of_sale: 'CASH',
      bank_account: '',
      payment_through: '',
      cheque_no: '',
      cheque_date: '',
      cheque_bank: ''
    }]);
  };

  // Remove payment row
  const removePaymentRow = (index) => {
    if (payments.length <= 1) return;
    const newPayments = [...payments];
    newPayments.splice(index, 1);
    setPayments(newPayments);
  };

  // Handle payment type change
  const handlePaymentTypeChange = (index, value) => {
    const newPayments = [...payments];
    newPayments[index].type_of_sale = value;
    setPayments(newPayments);
  };

  // Render the component
  return (
    <div className="right_col" role="main">
      <div className="">
        <div className="page-title">
          <div className="title_left">
            <h3>Billing</h3>
          </div>
        </div>

        <div className="clearfix"></div>
        <div className="row">
          <div className="col-md-12 col-sm-12">
            <div className="x_panel">
              <div className="x_content">
                <form onSubmit={handleSubmit} className="form-group form" autoComplete="off">
                  <input type="hidden" name="minimum_packing_quantity" value={formData.minimum_packing_quantity} />
                  <input type="hidden" name="minimum_order_quantity" value={formData.minimum_order_quantity} />
                  <input type="hidden" name="neg_stock" value={formData.neg_stock} />
                  <input type="hidden" name="sales_withtax" value={formData.sales_withtax} />
                  <input type="hidden" name="searchtype" value={formData.searchtype} />
                  <input type="hidden" name="searchid" value={formData.searchid} />
                  <input type="hidden" name="type_of_billing" value="nbilling" required />

                  <div className="row">
                    <div className="col-lg-4">
                      <div className="form-group">
                        <label>Mobile No or Patient Id or visit Id(*):</label>
                        <input
                          type="text"
                          name="phone"
                          className="form-control"
                          value={formData.phone}
                          onChange={handlePatientSearch}
                          required
                          ref={phoneRef}
                          style={{ width: '300px' }}
                          autoComplete="none"
                        />
                        {showPatientDropdown && (
                          <select
                            size="8"
                            className="form-control selectize"
                            style={{ width: '300px', position: 'absolute', zIndex: 1000 }}
                          >
                            {patients.map(patient => (
                              <option
                                key={patient.id}
                                value={`${patient.search_type}^${patient.search_id}`}
                                onClick={() => selectPatient(patient)}
                              >
                                {patient.name} ({patient.search_id})
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    </div>
                    <div className="col-lg-4">
                      <label>Patient Name (*):</label>
                      <div className="form-group" style={{ position: 'relative', width: '300px', height: '45px' }}>
                        <input
                          type="text"
                          id="p_name"
                          name="name"
                          className="form-control input"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          required
                        />
                      </div>
                    </div>
                    <div className="col-lg-4">
                      <label>Bill To (*):</label>
                      <div className="form-group" style={{ position: 'relative', width: '300px', height: '45px' }}>
                        <select
                          name="bill_to"
                          className="form-control"
                          id="bill_to"
                          value={formData.bill_to}
                          onChange={(e) => setFormData({ ...formData, bill_to: e.target.value })}
                          required
                        >
                          <option value="Default Customer">Default Customer</option>
                          {organizations.map(org => (
                            <option key={org.org_id} value={org.org_id}>{org.org_name}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="row">
                    <div className="col-lg-4">
                      <label>Location (*):</label>
                      <div className="form-group" style={{ position: 'relative', width: '300px', height: '45px' }}>
                        <select
                          className="form-control"
                          name="location"
                          id="location"
                          value={formData.location}
                          onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                          required
                          style={{ width: '300px' }}
                        >
                          <option value="">Select</option>
                          {locationOptions.map(loc => (
                            <option key={loc.id} value={loc.id}>{loc.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="col-lg-4">
                      <label>Doctor Name:</label>
                      <div className="form-group" style={{ position: 'relative', width: '300px', height: '45px' }}>
                        <select
                          id="doctor_name"
                          name="doctor_name"
                          className="form-control"
                          value={formData.doctor_name}
                          onChange={(e) => setFormData({ ...formData, doctor_name: e.target.value })}
                          required
                        >
                          {doctors.map(doc => (
                            <option key={doc.value} value={doc.value}>{doc.label}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="col-lg-4">
                      <label>Visit Id:</label>
                      <div className="form-group" style={{ position: 'relative', width: '300px', height: '45px' }}>
                        <input
                          type="text"
                          name="patient_visit_id"
                          className="form-control"
                          id="patient_visit_id"
                          value={formData.patient_visit_id}
                          onChange={(e) => setFormData({ ...formData, patient_visit_id: e.target.value })}
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <div className="row key_functions">
                    <div className="col-lg-4 product_add_div">
                      <label>Medicine:</label>
                      <Select
                        name="product_add"
                        id="product_add"
                        options={medicineOptions}
                        value={medicineOptions.find(opt => opt.value === formData.product_add) || null}
                        onChange={handleMedicineSelect}
                        placeholder="Select"
                        ref={productAddRef}
                      />
                      {showMedicineLocation && (
                        <div className="medicine_location" dangerouslySetInnerHTML={{ __html: medicineLocation }} />
                      )}
                    </div>
                    <div className="col-lg-4">
                      <label>Quantity</label>
                      <input
                        type="number"
                        className="form-control"
                        name="quantity_add"
                        id="quantity_add"
                        value={formData.quantity_add}
                        onChange={(e) => setFormData({ ...formData, quantity_add: e.target.value })}
                        step="0.001"
                        min="0.1"
                        style={{ width: '300px' }}
                        ref={quantityAddRef}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addItemToList();
                          }
                        }}
                      />
                    </div>
                    <div className="col-lg-2">
                      <label>Is Prescription Available</label>
                      <div>
                        <label>
                          <input
                            type="radio"
                            className="style_pres"
                            name="is_presc"
                            value="0"
                            checked={formData.is_presc === '0'}
                            onChange={() => setFormData({ ...formData, is_presc: '0' })}
                          /> &nbsp;&nbsp;NO&nbsp;&nbsp;
                        </label>
                        <label>
                          <input
                            type="radio"
                            className="style_pres"
                            name="is_presc"
                            value="1"
                            checked={formData.is_presc === '1'}
                            onChange={() => setFormData({ ...formData, is_presc: '1' })}
                          /> &nbsp;&nbsp;YES
                        </label>
                      </div>
                      <span style={{ fontSize: '15px', color: 'red' }}>
                        Patient Age:&nbsp;&nbsp;<span id="age_reg">{age}</span>
                      </span>
                    </div>
                    <div className="col-lg-2">
                      <br />
                      <button
                        type="button"
                        className="btn btn-primary"
                        id="add_item_list"
                        onClick={addItemToList}
                      >
                        Add item list
                      </button>
                    </div>
                  </div>

                  <table className="table table-bordered" id="tbUser">
                    <thead style={{ textAlign: 'center' }}>
                      <tr>
                        <td rowSpan="2" colSpan="2">Item Code/Description</td>
                        <td rowSpan="2">Batch no</td>
                        <td rowSpan="2" style={{ minWidth: '130px' }}>Location</td>
                        <td rowSpan="2">Rate</td>
                        <td rowSpan="2">Bill Qty</td>
                        <td colSpan="2">TAX</td>
                        <td rowSpan="2">Product Value</td>
                        <td rowSpan="2" className="hidden">Stock</td>
                        <td rowSpan="2">Action</td>
                      </tr>
                      <tr>
                        <td>%</td>
                        <td width="80px">Value</td>
                      </tr>
                    </thead>
                    <tbody className="item_row">
                      {items.map((item, index) => (
                        <tr key={index}>
                          <td className="td_product" colSpan="2">
                            <input
                              type="hidden"
                              name={`product[${index}]`}
                              value={item.product}
                              className="form-control product"
                              readOnly
                            />
                            <input
                              className="form-control product_description"
                              type="text"
                              value={item.product_description}
                              readOnly
                            />
                          </td>
                          <td className="td_batch" style={{ textAlign: 'right' }}>
                            <input
                              type="text"
                              name={`row_batch_no[${index}]`}
                              className="form-control row_batch_no"
                              value={item.batch}
                              readOnly
                            />
                          </td>
                          <td className="td_batch_loc" style={{ textAlign: 'right' }}>
                            <select
                              name={`row_batch_no_loc[${index}]`}
                              className="form-control row_batch_no_loc"
                              value={item.location}
                              readOnly
                            >
                              {locationOptions.map(loc => (
                                <option key={loc.id} value={loc.id}>{loc.name}</option>
                              ))}
                            </select>
                          </td>
                          <td className="td_rate" style={{ textAlign: 'right' }}>
                            {item.rate.toFixed(2)}
                          </td>
                          <td className="td_bill_qty" width="120">
                            <input
                              type="number"
                              name={`quantity[${index}]`}
                              className="quantity"
                              min="0.001"
                              style={{ width: '60px' }}
                              step="0.001"
                              value={item.quantity}
                              readOnly
                            />
                          </td>
                          <td className="td_percent" style={{ textAlign: 'right' }}>
                            {item.tax_percent.toFixed(2)}
                          </td>
                          <td className="td_precent_value" style={{ textAlign: 'right' }}>
                            {item.tax_value.toFixed(2)}
                          </td>
                          <td className="td_product_value" style={{ textAlign: 'right' }}>
                            {item.total_value.toFixed(2)}
                          </td>
                          <td className="td_stock hidden" style={{ textAlign: 'right' }}>
                            {item.stock}
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            <button
                              type="button"
                              className="btn btn-danger remove_item_list"
                              onClick={() => {
                                const newItems = [...items];
                                newItems.splice(index, 1);
                                setItems(newItems);
                                // Update totals
                              }}
                            >
                              Remove
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td style={{ textAlign: 'center' }}>Count</td>
                        <td id="total_count" style={{ textAlign: 'center' }}>{totalCount}</td>
                        <td></td>
                        <td></td>
                        <td></td>
                        <td></td>
                        <td></td>
                        <td style={{ textAlign: 'center' }}>Total</td>
                        <td id="total" style={{ textAlign: 'right' }}>{total.toFixed(2)}</td>
                        <td className="hidden"></td>
                        <td></td>
                      </tr>
                    </tfoot>
                  </table>

                  <div className="row">
                    <div className="form-group col-sm-6">
                      <label htmlFor="roundof">Round Off:</label>
                      <div className="form-group col-sm-12" style={{ padding: 0 }}>
                        <div className="form-group col-sm-2" style={{ paddingLeft: 0 }}>
                          <select
                            name="round_off_sign"
                            id="round_off_sign"
                            className="form-control"
                            value={formData.round_off_sign}
                            onChange={(e) => {
                              setFormData({ ...formData, round_off_sign: e.target.value });
                              // Update totals
                            }}
                          >
                            <option value="+">+</option>
                            <option value="-">-</option>
                          </select>
                        </div>
                        <div className="form-group col-sm-10" style={{ paddingRight: 0 }}>
                          <input
                            type="number"
                            name="roundoff"
                            id="roundoff"
                            className="form-control"
                            min="0"
                            step="0.01"
                            value={formData.roundoff}
                            onChange={(e) => {
                              setFormData({ ...formData, roundoff: e.target.value });
                              // Update totals
                            }}
                            readOnly
                          />
                        </div>
                      </div>
                    </div>
                    <div className="form-group col-sm-6">
                      <label htmlFor="total">Total Rate</label>
                      <input
                        type="number"
                        name="total_rate"
                        id="total_rate"
                        className="form-control"
                        step="0.01"
                        readOnly
                        value={formData.total_rate}
                      />
                    </div>
                  </div>

                  {/* Payment Section */}
                  <div className="payment_append">
                    {payments.map((payment, index) => (
                      <div className="row bill_pay_row" key={index}>
                        <div className="form-group col-sm-2">
                          <br />
                          <label htmlFor="pay_amount">Payment Amount (*):</label>
                          <input
                            type="number"
                            name={`pay_amount[${index}]`}
                            step="0.01"
                            value={payment.pay_amount}
                            onChange={(e) => {
                              const newPayments = [...payments];
                              newPayments[index].pay_amount = e.target.value;
                              setPayments(newPayments);
                            }}
                            className="form-control"
                            required
                          />
                        </div>
                        <div className="form-group col-sm-2">
                          <br />
                          <label htmlFor="type_of_sale">Payment Type (*):</label>
                          <select
                            name={`type_of_sale[${index}]`}
                            id="payment_type"
                            className="form-control"
                            value={payment.type_of_sale}
                            onChange={(e) => handlePaymentTypeChange(index, e.target.value)}
                            required
                          >
                            {
                                payTypeOptions.map(option => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                    ))

                            }
                            {/* <option value="CASH">CASH</option>
                            <option value="BANK">BANK</option>
                            <option value="CHEQUE">CHEQUE</option>
                            <option value="CREDIT">CREDIT</option>
                            <option value="ADVANCE">ADVANCE</option> */}
                          </select>
                          <br />
                        </div>
                        {payment.type_of_sale === 'BANK' && (
                          <div className="form-group col-sm-6 bank_account">
                            <br />
                            <div className="col-sm-8">
                              <div className="form-group">
                                <label htmlFor="costcenter">Bank Account (*):</label>
                                <input
                                  type="text"
                                  id="bank_account"
                                  className="form-control"
                                  name={`bank_account[${index}]`}
                                  value={payment.bank_account}
                                  onChange={(e) => {
                                    const newPayments = [...payments];
                                    newPayments[index].bank_account = e.target.value;
                                    setPayments(newPayments);
                                  }}
                                />
                              </div>
                            </div>
                            <div className="col-sm-4">
                              <div className="form-group">
                                <label htmlFor="payment_through-selectized">Payment Through (*):</label>
                                <select
                                  name={`payment_through[${index}]`}
                                  id="payment_through"
                                  className="form-control"
                                  value={payment.payment_through}
                                  onChange={(e) => {
                                    const newPayments = [...payments];
                                    newPayments[index].payment_through = e.target.value;
                                    setPayments(newPayments);
                                  }}
                                >
                                  <option>CARD</option>
                                  <option>ONLINE</option>
                                </select>
                              </div>
                            </div>
                          </div>
                        )}
                        {payment.type_of_sale === 'CHEQUE' && (
                          <div className="form-group col-sm-6 cheque_data">
                            <br />
                            <div className="col-sm-4">
                              <div className="form-group">
                                <label htmlFor="cheque_no">Cheque No:</label>
                                <input
                                  type="text"
                                  name={`cheque_no[${index}]`}
                                  id="cheque_no"
                                  className="form-control"
                                  value={payment.cheque_no}
                                  onChange={(e) => {
                                    const newPayments = [...payments];
                                    newPayments[index].cheque_no = e.target.value;
                                    setPayments(newPayments);
                                  }}
                                />
                              </div>
                            </div>
                            <div className="col-sm-4">
                              <div className="form-group">
                                <label htmlFor="cheque_date">Cheque Date:</label>
                                <input
                                  type="date"
                                  name={`cheque_date[${index}]`}
                                  id="cheque_date"
                                  className="form-control"
                                  value={payment.cheque_date}
                                  onChange={(e) => {
                                    const newPayments = [...payments];
                                    newPayments[index].cheque_date = e.target.value;
                                    setPayments(newPayments);
                                  }}
                                />
                              </div>
                            </div>
                            <div className="col-sm-4">
                              <div className="form-group">
                                <label htmlFor="cheque_date">Bank Name:</label>
                                <input
                                  type="text"
                                  name={`cheque_bank[${index}]`}
                                  id="cheque_bank"
                                  className="form-control"
                                  value={payment.cheque_bank}
                                  onChange={(e) => {
                                    const newPayments = [...payments];
                                    newPayments[index].cheque_bank = e.target.value;
                                    setPayments(newPayments);
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        )}
                        <div className="form-group col-sm-2">
                          <br />
                          {payments.length > 1 && (
                            <button
                              type="button"
                              className="btn btn-danger remove_pay_div"
                              onClick={() => removePaymentRow(index)}
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="form-group">
                    <button
                      type="button"
                      className="btn btn-primary"
                      id="append_payment"
                      onClick={addPaymentRow}
                    >
                      Add Payment
                    </button>
                  </div>

                  <button type="submit" className="btn btn-primary submit_button">
                    Submit
                  </button>
                </form>

                <hr />
                <div className="alert alert-warning myalert hidden">
                  <ul>
                    <li>Products chosen are duplicated.</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Batch No Modal */}
      <div className={`modal fade ${batchModal.show ? 'show' : ''}`} id="batch_no" role="dialog" style={{ display: batchModal.show ? 'block' : 'none' }}>
        <div className="modal-dialog">
          <div className="modal-content">
            <div className="modal-header">
              <h4 className="modal-title">Enter Batch No and Quantity</h4>
              <button type="button" className="close" onClick={() => setBatchModal({ ...batchModal, show: false })}>
                &times;
              </button>
            </div>
            <div className="modal-body">
              <div>
                <h5 className="modal-title2">
                  Medicine Name: {batchModal.medName} &nbsp; &nbsp; &nbsp;Quantity: {batchModal.medQuantity}
                </h5>
              </div>
              <input type="hidden" name="med_model_id" value={batchModal.medId} />
              <input type="hidden" name="med_model_quantity" value={batchModal.medQuantity} />

              <div className="form-group">
                <label>Batch No / Quantity / Expired Date / Bin No / Location</label>
                <select className="form-control" id="medicine_batch_no" name="medicine_batch_no">
                  {batchModal.batches.map((batch, index) => (
                    <option key={index} value={`${batch.batchNo}${batch.quantity}${batch.location}`}>
                      {batch.batchNo} / {batch.quantity} / {batch.expDate} / {batch.binNo} / {batch.location}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Batch Quantity</label>
                <input
                  type="number"
                  className="form-control"
                  id="medicine_batch_quantity"
                  name="medicine_batch_quantity"
                  value={batchModal.batchQuantity}
                  onChange={(e) => setBatchModal({ ...batchModal, batchQuantity: e.target.value })}
                />
              </div>
              <div className="form-group" style={{ textAlign: 'center' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  id="medicine_batch_quantity_add"
                  onClick={() => {
                    // Add batch to table
                  }}
                >
                  Add
                </button>
              </div>

              <div className="table table-bordered">
                <table style={{ width: '100%' }}>
                  <thead>
                    <tr>
                      <th>Batch No</th>
                      <th>Quantity</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody className="batch_table_body">
                    {batchModal.batchRows.map((row, index) => (
                      <tr key={index}>
                        <td>{row.batchNo}</td>
                        <td>{row.quantity}</td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-danger batch_remove_btn"
                            onClick={() => {
                              // Remove row
                            }}
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-default pull-left"
                onClick={() => setBatchModal({ ...batchModal, show: false })}
              >
                Close
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  // Save batch details
                  setBatchModal({ ...batchModal, show: false });
                }}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Negative Stock Batch Modal */}
      <div className={`modal fade ${batchModalNeg.show ? 'show' : ''}`} id="batch_no_neg" role="dialog" style={{ display: batchModalNeg.show ? 'block' : 'none' }}>
        <div className="modal-dialog">
          <div className="modal-content">
            <div className="modal-header">
              <h4 className="modal-title">Enter Batch No and Quantity</h4>
              <button type="button" className="close" onClick={() => setBatchModalNeg({ ...batchModalNeg, show: false })}>
                &times;
              </button>
            </div>
            <div className="modal-body">
              <div>
                <h5 className="modal-title2">
                  Medicine Name: {batchModalNeg.medName} &nbsp; &nbsp; &nbsp;Quantity: {batchModalNeg.medQuantity}
                </h5>
              </div>
              <input type="hidden" name="med_model_id_neg" value={batchModalNeg.medId} />
              <input type="hidden" name="med_model_quantity_neg" value={batchModalNeg.medQuantity} />

              <div className="form-group">
                <label>Batch No</label>
                <input
                  type="text"
                  className="form-control"
                  id="medicine_batch_no_neg"
                  name="medicine_batch_no_neg"
                  value={batchModalNeg.batchNo}
                  onChange={(e) => setBatchModalNeg({ ...batchModalNeg, batchNo: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Batch Quantity</label>
                <input
                  type="number"
                  className="form-control"
                  id="medicine_batch_quantity_neg"
                  name="medicine_batch_quantity_neg"
                  value={batchModalNeg.batchQuantity}
                  onChange={(e) => setBatchModalNeg({ ...batchModalNeg, batchQuantity: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Location</label>
                <select
                  className="form-control"
                  name="location_neg"
                  id="location_neg"
                  value={batchModalNeg.location}
                  onChange={(e) => setBatchModalNeg({ ...batchModalNeg, location: e.target.value })}
                >
                  <option value="">Select</option>
                  {locationOptions.map(loc => (
                    <option key={loc.id} value={loc.id}>{loc.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group" style={{ textAlign: 'center' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  id="medicine_batch_quantity_add_neg"
                  onClick={() => {
                    // Add negative stock batch
                  }}
                >
                  Add
                </button>
              </div>

              <div className="table table-bordered">
                <table style={{ width: '100%' }}>
                  <thead>
                    <tr>
                      <th>Batch No</th>
                      <th>Location</th>
                      <th>Quantity</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody className="batch_table_body_neg">
                    {batchModalNeg.batchRows.map((row, index) => (
                      <tr key={index}>
                        <td>{row.batchNo}</td>
                        <td>{row.location}</td>
                        <td>{row.quantity}</td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-danger batch_remove_btn"
                            onClick={() => {
                              // Remove negative stock row
                            }}
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-default pull-left"
                onClick={() => setBatchModalNeg({ ...batchModalNeg, show: false })}
              >
                Close
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  // Save negative stock details
                  setBatchModalNeg({ ...batchModalNeg, show: false });
                }}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Expired Medicines Modal */}
      {expiredMedicines.length > 0 && (
        <div className={`modal fade ${showExpiredModal ? 'show' : ''}`} id="expired_med" role="dialog" style={{ display: showExpiredModal ? 'block' : 'none' }}>
          <div className="modal-dialog modal-xl">
            <div className="modal-content">
              <div className="modal-header">
                <h4 className="modal-title">Expired Medicine</h4>
                <button type="button" className="close" onClick={() => setShowExpiredModal(false)}>
                  &times;
                </button>
              </div>
              <div className="modal-body">
                <div className="table table-bordered">
                  <table style={{ width: '100%' }}>
                    <thead>
                      <tr>
                        <th>Medicine</th>
                        <th>Batch No</th>
                        <th>Store Box</th>
                        <th>Quantity</th>
                        <th>Expired On</th>
                      </tr>
                    </thead>
                    <tbody>
                      {expiredMedicines.map((med, index) => (
                        <tr key={index}>
                          <td>{med.med_name}</td>
                          <td>{med.med_batch_no}</td>
                          <td>{med.med_store_box}</td>
                          <td>{med.remaining}</td>
                          <td>{med.med_expire_date}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-default pull-left" onClick={() => setShowExpiredModal(false)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MedicineBilling;