import { useLocation, useNavigate } from "react-router-dom";
import React, { useEffect, useState, useRef } from "react";
import { DatePicker } from "antd";
import dayjs from "dayjs";
import axios from "axios";
import { BASE_URL, NODE_BASE_URL } from "../../App";

import { Button, Input, Select, Flex, Radio } from "antd";
import { Upload, Modal } from "antd";
import { InboxOutlined, DeleteOutlined } from "@ant-design/icons";

import FloatingSelect from "../Pharmacy/BillCreate/FloatingSelect";
import '../Pharmacy/BillCreate/FloatingInput.css';

import { MdDeleteSweep } from "react-icons/md";

import { Row, Col } from "react-bootstrap";

import { set } from "react-hook-form";
import Swal from "sweetalert2";
const { Option } = Select;
/* ---------- MEDICINE MASTER ---------- */
const medicineMaster = [
  { name: "REJUNATE-300", stock: 0 },
  { name: "DOLO 650", stock: 2874 },
  { name: "ACUCORT 100", stock: 0 },
  { name: "SUPRADYN TAB", stock: 0 }
];


// const data ={
//   "invoice_header": {
//     "seller_name": "PURANI HOSPITAL SUPPLIES PVT LTD - PHARMA DIV",
//     "seller_gstin": "33AADCP0574C1ZW",
//     "buyer_name": "ST.MARY S HOSPITAL PHARMACY [1184]",
//     "buyer_gstin": "33AAATF1474B1ZB",
//     "invoice_number": "P177454",
//     "invoice_date": "2025-12-03",
//     "total_amount": 21352,
//     "total_taxable_value": 20335.57,
//     "total_tax_amount": 1016.78
//   },
//   "line_items": [
//     {
//       "item_description": "NOXOF 5 GM CREAM",
//       "hsn": "30049099",
//       "gst_percent": 5,
//       "batch": "ZNC0008",
//       "expiry": "2026-12-01",
//       "rate": 103.6,
//       "MRP": 138.75,
//       "quantity": 5,
//       "free_quantity": 0,
//       "total_quantity": 5,
//       "rate_per_unit": 105.71,
//       "discount_percent": 2,
//       "line_total_amount": 517.98
//     },
//     {
//       "item_description": "FERIKIND S 100 MG INJ",
//       "hsn": "30049085",
//       "gst_percent": 5,
//       "batch": "BI250042A",
//       "expiry": "2027-01-01",
//       "rate": 225.01,
//       "MRP": 301.35,
//       "quantity": 15,
//       "free_quantity": 0,
//       "total_quantity": 15,
//       "rate_per_unit": 229.6,
//       "discount_percent": 2,
//       "line_total_amount": 3375.12
//     },
//     {
//       "item_description": "OVERZYME. 200 ML SYRUP",
//       "hsn": "21069099",
//       "gst_percent": 5,
//       "batch": "C3KOY016",
//       "expiry": "2026-10-01",
//       "rate": 103.78,
//       "MRP": 139,
//       "quantity": 11,
//       "free_quantity": 1,
//       "total_quantity": 12,
//       "rate_per_unit": 105.9,
//       "discount_percent": 2,
//       "line_total_amount": 1141.6
//     },
//     {
//       "item_description": "PHENERGAN.. INJ",
//       "hsn": "30049031",
//       "gst_percent": 5,
//       "batch": "NCL0207",
//       "expiry": "2028-08-01",
//       "rate": 62.43,
//       "MRP": 83.6,
//       "quantity": 2,
//       "free_quantity": 0,
//       "total_quantity": 2,
//       "rate_per_unit": 63.7,
//       "discount_percent": 2,
//       "line_total_amount": 124.85
//     },
//     {
//       "item_description": "DOLO 650 15's",
//       "hsn": "30049061",
//       "gst_percent": 5,
//       "batch": "DOBS4163",
//       "expiry": "2029-07-01",
//       "rate": 23.97,
//       "MRP": 32.1,
//       "quantity": 90,
//       "free_quantity": 18,
//       "total_quantity": 108,
//       "rate_per_unit": 24.46,
//       "discount_percent": 2,
//       "line_total_amount": 2157.37
//     },
//     {
//       "item_description": "ANXIT 0.25 MG TAB",
//       "hsn": "30049089",
//       "gst_percent": 5,
//       "batch": "AXAS0082",
//       "expiry": "2028-06-01",
//       "rate": 18.14,
//       "MRP": 24.3,
//       "quantity": 20,
//       "free_quantity": 2,
//       "total_quantity": 22,
//       "rate_per_unit": 18.51,
//       "discount_percent": 2,
//       "line_total_amount": 362.8
//     }
//   ]
// };

export default function PharmacyPurchaseBootstrap() {

  const navigate = useNavigate();

  const location = useLocation();

// ✅ JSON coming from navigate state
 const data = location.state?.invoiceData || null;
 const imageFromState = location.state?.image_url || location.state?.imageUrl || null;

  const [imageUploadUrl, setImageUploadUrl] = useState(imageFromState || "");
  const [useAiImage, setUseAiImage] = useState(!!imageFromState);

console.log("📦 navigate state:", location.state);
console.log("📄 invoiceData:", data);

  /* ---------- HEADER STATE ---------- */
  const [header, setHeader] = useState({
  supplier: null,
  location: null,
  invoiceNo: data?.invoice_header?.invoice_number || '',
  invoiceDate: data?.invoice_header?.invoice_date || ''
});

 // ✅ ALL HOOKS AT TOP LEVEL
const [invoiceData, setInvoiceData] = useState([]);
const [purchaseIndex, setPurchaseIndex] = useState(null);
const [SupplierName, setSupplierName] = useState([]);
const [Location, setLocation] = useState([]);
const [MedicinesList, setMedicinesList] = useState([]);

const didFetchRef = useRef(false);
const processedRowsRef = React.useRef(new Set());

const [rows, setRows] = useState([]);

const user_id = localStorage.getItem('id');

const [paymentType, setPaymentType] = useState(null);
const [bankAccount, setBankAccount] = useState(null);
const [bankaccountlist, setBankAccountOptions] = useState([]);

const [purchasetotal, setPurchasetotal] = useState(0);

const [chequeno, setCheque] = useState('');
const [chequedate, setChequeDate] = useState('');
const [bankname, setBankName] = useState('');
const [packingForwardingCharges, setPackingForwardingCharges] = useState(0);
const [otherCharges, setOtherCharges] = useState(0);
const [roundOff, setRoundOff] = useState(null);
const [roundoffamount, setRoundOffAmount] = useState(0);
const [uploadfile, setUploadFile] = useState(null);
const [previewOpen, setPreviewOpen] = useState(false);

const { Dragger } = Upload;

const [fileList, setFileList] = useState([]);
const [previewFile, setPreviewFile] = useState(null);

const [existingPurchases, setExistingPurchases] = useState([]);

const fileRef = useRef(null);
const inputRefs = useRef({});

const clearFile = () => {
  setUploadFile(null);
  if (fileRef.current) {
    fileRef.current.value = ""; // ✅ only empty string allowed
  }
};


const colKeys = [
  "medicine",
  "batch",
  "purchasePrice",
  "mrp",
  "stripQty",
  "storebox",
  "packageSize",
  "exp",
  "freeQty",
  "discount",
  "scheme",
  "taxValue"
];

const FIRST_COL_KEY = "batch";

const registerRef = (rowIndex, colKey) => (el) => {
  if (!el) return;

  if (!inputRefs.current[rowIndex]) {
    inputRefs.current[rowIndex] = {};
  }

  inputRefs.current[rowIndex][colKey] = el;
};


const handleKeyNav = (e, rowIndex, colKey) => {
  const colIndex = colKeys.indexOf(colKey);

  let nextRow = rowIndex;
  let nextCol = colIndex;

  const isEnter = e.key === "Enter";
  const isCtrlArrow =
    e.ctrlKey &&
    ["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown"].includes(e.key);

  // ✅ allow normal typing
  if (!isEnter && !isCtrlArrow) return;

  // ⛔ stop default ONLY for navigation keys
  e.preventDefault();

  if (isEnter) nextCol += 1;

  if (e.ctrlKey) {
    if (e.key === "ArrowRight") nextCol += 1;
    if (e.key === "ArrowLeft") nextCol -= 1;
    if (e.key === "ArrowDown") nextRow += 1;
    if (e.key === "ArrowUp") nextRow -= 1;
  }

  // 🔁 Skip readonly / disabled inputs
  while (true) {
    const el =
      inputRefs.current?.[nextRow]?.[colKeys[nextCol]];

    if (!el) return;

    if (!el.disabled && !el.readOnly) {
      el.focus();
      return;
    }

    nextCol += 1;
  }
};

  useEffect(() => {
      if (useAiImage && imageUploadUrl) {
        const fileObject = {
          uid: "-1",
          name: "analyzed_invoice.jpg",
          status: "done",
          url: imageUploadUrl, // Use the direct URL from Laravel
        };
        setFileList([fileObject]);
        setPreviewFile(fileObject);
        // Note: uploadfile remains null here because we aren't uploading a new file
      }
  }, [useAiImage, imageUploadUrl]);


useEffect(() => {

  if (!data) return;

  if (data?.line_items?.length > 0) {
     
      const datavalu = {
          supplier: data?.invoice_header?.seller_name,
          location: "1",
          item_description: data?.line_items.map(item => item.item_description),
          user_id: user_id
        };

        axios.post(NODE_BASE_URL + '/pharmacy/check_purchase_exist/check_purchase_exist', datavalu).then(response => {
          const existdata = response.data.data;
          setExistingPurchases(existdata || []);
      }).catch(error => {
          console.error('Error checking purchase existence:', error);
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'An error occurred while checking purchase existence.'
          });
        });
  }
}, [data]);



useEffect(() => {
     fetchdata();
  }, []);

  const fetchdata = () => {
    
    if (didFetchRef.current) return;
  didFetchRef.current = true;

    axios.post(BASE_URL + '/get_purchase_index', { id: user_id })
      .then(response => {
        const purchaseIndex = response.data;
        console.log('Purchase Index:', purchaseIndex);

        setBankAccountOptions(
          purchaseIndex.BankLedger.map((b) => ({
            label: b.name,
            value: b.code,
          }))
        );

         const supplierOptions = purchaseIndex.supplier.map((s) => ({
            label: s.name ?? s,
            value: s.id ?? s,
          }));

          const locationOptions = purchaseIndex.location.map((l) => ({
            label: l.name ?? l,
            value: l.id ?? l,
          }));
        setSupplierName(supplierOptions);
        setLocation(locationOptions);
        setMedicinesList(purchaseIndex.product);

        // const matchedSupplierOption = supplierOptions.find(
        //   o => o.value === existingPurchases[0].supplier_code
        // );

        const matchedLocationOption = locationOptions.find(
          o => o.value == "1"   // your condition
        );

        setHeader(prev => ({
          ...prev,
          // supplier: matchedSupplierOption || null,
          location: matchedLocationOption || null
        }));

      })
      .catch(error => {
        console.error('Error fetching purchase index:', error);
      });
  } 

  useEffect(() => {
      if (!existingPurchases.length || !SupplierName.length) return;

      const supplierCode = String(existingPurchases[0].supplier_code);

      const matchedSupplier = SupplierName.find(
        s => String(s.value) === supplierCode
      );

      setHeader(prev => ({
        ...prev,
        supplier: matchedSupplier || null
      }));

    }, [existingPurchases, SupplierName]);

  

  const normalizeCode = (v) => String(v || "").trim().toUpperCase();


useEffect(() => {
  if (
    !MedicinesList.length ||
    !data?.line_items?.length
  ) return;

  const initialRows = data.line_items.map((item, index) => {

    // 🔍 Step 1: match invoice medicine with existingPurchases
    const matchedPurchase = existingPurchases.find(ep =>
      ep.invoice_medicine?.toUpperCase() ===
      item.item_description?.toUpperCase()
    );

    // 🔍 Step 2: get medicine details from MedicinesList using medicine_code
    const matchedMedicine = matchedPurchase
      ? MedicinesList.find(m =>
          m.product_code === matchedPurchase.medicine_code
        )
      : null;

    return calculate({
      id: Date.now() + index,
      sl: index + 1,

      fromJSON: true,
      jsonIndex: index,

      // 👁 Display from invoice
      medicineNameFromJSON: item.item_description,
      supplyNameFromJSON: data?.invoice_header?.seller_name,

      // ✅ SELECT MEDICINE FROM check_purchase_exist API
      medicine: matchedPurchase
        ? {
            value: matchedPurchase.medicine_code,
            label: matchedPurchase.medicine_name
          }
        : null,

      // 📦 Invoice values
      batch: item.batch,
      med_location: 1,
      purchasePrice: item.rate,
      mrp: item.MRP,
      stripQty: item.quantity,
      storebox: 1,
      packageSize: 1,

      generic_code_final: "",
      manf_code_final: "",
      packageOptions: [],

      exp: apiToMonth(item.expiry),
      freeQty: item.free_quantity,
      discount: item.discount_percent,
      taxPercent: item.gst_percent,

      // 📊 Stock only if medicine exists
      stock: matchedMedicine?.stock ?? 0,

      scheme: 0,
      taxManual: false,
    });
  });

  setRows(initialRows);

}, [MedicinesList, existingPurchases, data?.line_items]);



    useEffect(() => {
        rows.forEach(row => {
          if (!row.medicine) return;

          // ✅ prevent repeat calls
          if (processedRowsRef.current.has(row.id)) return;

          processedRowsRef.current.add(row.id);

          handleChangeMedicine(row.id, row.medicine.value);

          if (header.location) {
            handlestockCheck(row.id, row.medicine.value);
            // handleExpiryDatecheck(row.id, row.exp);
          }
        });
    }, [rows, header.location]);


    useEffect(() => {
      if (!header.location) return;

      rows.forEach(r => {
        if (r.medicine && r.batch) {
          handleExpiryDatecheck(r.id, r.exp);
        }
      });
    }, []);
    // }, [header.location]);

      useEffect(() => {
        // Auto select CASH on page load
        setPaymentType({ label: "CASH", value: "Cash" });
        setRoundOff({ label: "+", value: "+" });
      }, []);

      const handleFileChange = (info) => {
        const file = info.fileList.slice(-1); // keep last file only
        setFileList(file);

        if (file.length > 0) {
          setUploadFile(file[0].originFileObj);
        }
      };

      const handleFileRemove = () => {
        setFileList([]);
        setUploadFile(null);
        setPreviewOpen(false);
        setPreviewFile(null);
      };

      // const handleFilePreview = (file) => {
      //     if (!file?.originFileObj) return;   // 🛡️ GUARD
      //     setPreviewFile(file);
      //     setPreviewOpen(true);
      //   };

      const handleFilePreview = (file) => {
        console.log("Clicked File:", file); // 👈 If you don't see this, it's a CSS/Z-index issue

        const previewUrl = file.url || 
                          (file.originFileObj ? URL.createObjectURL(file.originFileObj) : null) || 
                          imageUploadUrl;

        if (!previewUrl) {
          Swal.fire("Preview Error", "Could not find a valid image URL.", "error");
          return;
        }

        setPreviewFile({
          ...file,
          previewUrl: previewUrl,
          type: file.type || "image/jpeg"
        });
        
        setPreviewOpen(true);
      };


      // const isMedicineMatched = (jsonName, selectedMedicine) => {
      //     if (!jsonName || !selectedMedicine?.label) return false;

      //     return (
      //       jsonName.trim().toUpperCase() ===
      //       selectedMedicine.label.trim().toUpperCase()
      //     );
      //   };

        const isMedicineMatched = (jsonName, selectedMedicine, purchases) => {
            if (!jsonName || !selectedMedicine?.label) return false;

            const directMatch =
              jsonName.trim().toUpperCase() ===
              selectedMedicine.label.trim().toUpperCase();

            const purchaseMatch = Array.isArray(purchases)
              ? purchases.some(p =>
                  p.invoice_medicine?.trim().toUpperCase() ===
                  jsonName.trim().toUpperCase()
                )
              : false;

            return directMatch || purchaseMatch;
          };

        const issupplierMatch = (jsonName, selectedSupplier) => {
          if (!jsonName || !selectedSupplier?.label) return false;

          return (
            jsonName.trim().toUpperCase() ===
            selectedSupplier.label.trim().toUpperCase()
          );
        };

      const isCash = paymentType?.value === "Cash";
      const isCredit = paymentType?.value === "Credit";
      const isBank = paymentType?.value === "Bank";
      const isCheque = paymentType?.value === "Cheque";
    

      const paymentlist = [
        { label: "CASH", value: "Cash" },
        { label: "BANK", value: "Bank" },
        { label: "CHEQUE", value: "Cheque" },
        { label: "CREDIT", value: "Credit" },
      ];

    const roundofflist = [
        { label: "+", value: "+" },
        { label: "-", value: "-" },
      ];


const formatExpiryFromAPI = (date) => {
      if (!date || date === "0000-00-00") return "";
      const [year, month] = date.split("-");
      return `${month}/${year.slice(2)}`;
    };

    const apiToMonth = (date) => {
      if (!date || date === "0000-00-00") return null;
      return dayjs(date);
    };


    const EXP_MONTHS = [
      "01","02","03","04","05","06",
      "07","08","09","10","11","12"
    ];

    const EXP_YEARS = Array.from({ length: 15 }, (_, i) =>
      String(new Date().getFullYear() + i).slice(2)
    );

    const calculate = (row) => {
        const stripQty = Number(row.stripQty || 0);
        const freeQty = Number(row.freeQty || 0);
        const packageSize = Number(row.packageSize || 1);

        const price = Number(row.purchasePrice || 0); // price PER STRIP
        const discount = Number(row.discount || 0);
        const scheme = Number(row.scheme || 0);
        const taxPercent = Number(row.taxPercent || 0);

        // ✅ Quantity
        const paidQty = stripQty;
        const totalQty = stripQty * packageSize;

        // ✅ Gross (price × strips)
        const grossAmount = paidQty * price;

        // ✅ Discount & scheme
        const discountValue = (grossAmount * discount) / 100;
        const schemeValue = (grossAmount * scheme) / 100;

        // ✅ Taxable
        const taxable = grossAmount - discountValue - schemeValue;

        // ✅ GST
        const taxValue = row.taxManual
          ? Number(row.taxValue || 0)
          : (taxable * taxPercent) / 100;

        // ✅ Total
        const total = taxable + taxValue;

        return {
          ...row,
          totalQty,
          taxable: Number(taxable.toFixed(2)),
          taxValue: Number(taxValue.toFixed(2)),
          total: Number(total.toFixed(2)),
        };
      };


  const handleChangeMedicine = async (rowId, medicineValue, ) => {
  try {
    const { data } = await axios.post(
      BASE_URL + "/pur_medicine_details",
      { product_id: medicineValue }
    );

    if (!data?.length) return;

    setRows(prev =>
      prev.map(r =>
        r.id === rowId
          ? calculate({
              ...r,
              generic_code_final: data[0].generic_code,
              manf_code_final: data[0].manf_code,
              taxPercent: Number(data[0].IGST),
              packageOptions: data,
              packageSize: data[0].package_size,
            })
          : r
      )
    );
  } catch (err) {
    console.error(err);
  }
};

  const updateRow = (id, field, value, isManualTax = false) => {
    setRows(prev =>
      prev.map(r => {
        if (r.id !== id) return r;

        const updated = {
          ...r,
          [field]: value,
        };

        // ✅ lock manual tax ONLY for tax input
        if (isManualTax) {
          updated.taxManual = true;
        }

        // ✅ ANY other field change unlocks auto tax
        if (!isManualTax) {
          updated.taxManual = false;
        }

        return calculate(updated);
      })
    );
  };

  const expToApi = (exp) => {
      return exp ? exp.format("YYYY-MM-01") : null;
    };

  const addRow = () => {
      setRows(prev => {
        const newRow  = calculate({
          id: Date.now(),
          sl: prev.length + 1,
          
          fromJSON: false,
          jsonIndex: null,


          medicineNameFromJSON: "",
          supplyNameFromJSON: "",
          medicine: "",
          batch: "",

          med_location: 1,

          purchasePrice: 0,
          mrp: 0,
          stripQty: 0,
          storebox: 1,
          packageSize: "",
          generic_code_final: "",
          manf_code_final: "",
          packageOptions: [],
          exp: null,
          freeQty: 0,
          discount: 0,
          scheme: 0,
          taxPercent: 0,
          stock: 0
        });

        // setTimeout(() => {
        //   inputRefs.current?.[prev.length]?.[FIRST_COL_KEY]?.focus();
        // }, 0);

        return [...prev, newRow];

      });
    };

  

  /* ---------- REMOVE ROW ---------- */
  const removeRow = (id) => {
    const filtered = rows.filter((r) => r.id !== id);
    setRows(filtered.map((r, i) => ({ ...r, sl: i + 1 })));
  };

  const grandtaxValue = rows.reduce(
    (sum, r) => sum + Number(r.taxValue || 0),
    0
  );

  const { grandTotal, billAmount } = React.useMemo(() => {
      const total = rows.reduce(
        (sum, r) => sum + Number(r?.total || 0),
        0
      );

          const packing = Number(packingForwardingCharges || 0);
          const other = Number(otherCharges || 0);
          const roundAmt = Number(roundoffamount || 0);

          let roundValue = 0;

          if (roundOff?.value === "+") {
            roundValue = roundAmt;
          } else if (roundOff?.value === "-") {
            roundValue = -roundAmt;
          }

          const bill = total + packing + other + roundValue;

          setPurchasetotal(total.toFixed(2));

          return {
            grandTotal: total,
            billAmount: bill.toFixed(2)
          };
      }, [
        rows,
        packingForwardingCharges,
        otherCharges,
        roundOff,
        roundoffamount
    ]);


  const handlePackageChange = (rowId, value, options) => {
    const selected = options.find(p => p.package_size === value);
    if (!selected) return;
    //alert(JSON.stringify(selected));
    updateRow(rowId, "generic_code_final", selected.generic_code);
    updateRow(rowId, "manf_code_final", selected.manf_code);
    updateRow(rowId, "packageSize", selected.package_size);
  };

  const handleExpiryDatecheck = (rowId, val) => {
    const row = rows.find(r => r.id === rowId); 
    if (!row) return;

    if (!header.location || !row.medicine) return;

    axios.get(BASE_URL + '/purchase_check_expire_date', {
      params: {
        location: header.location.value,
        batch_no_new: val,
        pro_idm: row.medicine.value
      }
    })
    .then(response => {
      const med_expire_date = response.data.med_expire_date;
      if (med_expire_date) {
        updateRow(
          rowId,
          "exp",
          dayjs(med_expire_date)
        );
      } else {
        updateRow(rowId, "exp", null);
      }
    })
    .catch(console.error);
  };


  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    setUploadFile(file);
  };

  const handlestockCheck = (rowId, val) => {
    const row = rows.find(r => r.id === rowId); 
    
    if (!row) return;
    if (!header.location) return;
    
    const data = {
      pro_idm: val,
      location: header.location.value
    }

    axios.get(BASE_URL + '/purchase_addgst', { params: data })
    .then(response => {
      const stock = response.data?.[1];
      const stockfinal = Number(Number(stock).toFixed(2));
      updateRow(rowId, "stock", stockfinal);
    })
    .catch((error) => {
      console.error('Error fetching stock:', error);
    });

  };


  const handleSavePurchase = () => {
      const formData = new FormData();

      if(!user_id){
        Swal.fire({
          icon: 'warning',
          title: 'Validation Error',
          text: 'User not logged in. Please log in to continue.'
        });
        return; // 🚫 STOP SUBMIT
      }


      // 🚫 VALIDATION: Check for empty medicine selections
      const hasEmptyMedicine = rows.some(
        row => !row.medicine || row.medicine === null
      );

      if (hasEmptyMedicine) {
        Swal.fire({
          icon: 'warning',
          title: 'Validation Error',
          text: 'Please select medicine for all rows before saving.'
        });
        return; // 🚫 STOP SUBMIT
      }

      if (!header.supplier) {
        Swal.fire({
          icon: 'warning',
          title: 'Validation Error',
          text: 'Please select a supplier before saving.'
        });
        return; // 🚫 STOP SUBMIT
      }

      if (!header.location) {
        Swal.fire({
          icon: 'warning',
          title: 'Validation Error',
          text: 'Please select a location before saving.'
        });
        return; // 🚫 STOP SUBMIT
      }

      if (!header.invoiceNo) {
        Swal.fire({
          icon: 'warning',
          title: 'Validation Error',
          text: 'Please enter an invoice number before saving.'
        });
        return; // 🚫 STOP SUBMIT
      }

      if (!header.invoiceDate) {
        Swal.fire({
          icon: 'warning',
          title: 'Validation Error',
          text: 'Please enter an invoice date before saving.'
        });
        return; // 🚫 STOP SUBMIT
      }

      if (!paymentType) {
        Swal.fire({
          icon: 'warning',
          title: 'Validation Error',
          text: 'Please select a payment type before saving.'
        });
        return; // 🚫 STOP SUBMIT
      }

      if ((paymentType.value === "Bank") && !bankAccount) {
        Swal.fire({
          icon: 'warning',
          title: 'Validation Error',
          text: 'Please select a bank account before saving.'
        });
        return; // 🚫 STOP SUBMIT
      }

      if ((paymentType.value === "Cheque") && !chequeno) {
        Swal.fire({
          icon: 'warning',
          title: 'Validation Error',
          text: 'Please enter a cheque number before saving.'
        });
        return; // 🚫 STOP SUBMIT
      }

      if (rows.length === 0) {
        Swal.fire({
          icon: 'warning',
          title: 'Validation Error',
          text: 'Please add at least one purchase item before saving.'
        });
        return; // 🚫 STOP SUBMIT
      }

      if (rows.length > 0) {
        for (let i = 0; i < rows.length; i++) {
          const row = rows[i];
          if (!row.medicine) {
            Swal.fire({
              icon: 'warning',
              title: 'Validation Error',
              text: `Please select a medicine for row ${i + 1} before saving.`
            });
            return; // 🚫 STOP SUBMIT
          }
        }
      }

      if(rows.length > 0){
        for(let i=0; i<rows.length; i++){
          const row = rows[i];
          if(!row.batch || row.batch.trim() === ""){
            Swal.fire({
              icon: 'warning',
              title: 'Validation Error',
              text: `Please enter a batch number for row ${i + 1} before saving.`
            });
            return; // 🚫 STOP SUBMIT
          }
        }
      }

      if(rows.length > 0){
        for(let i=0; i<rows.length; i++){
          const row = rows[i];
          if(!row.exp){
            Swal.fire({
              icon: 'warning',
              title: 'Validation Error',
              text: `Please select an expiry date for row ${i + 1} before saving.`
            });
            return; // 🚫 STOP SUBMIT
          }
        }
      }

      if(rows.length > 0){
        for(let i=0; i<rows.length; i++){
          const row = rows[i];
          if(Number(row.stripQty) <= 0){
            Swal.fire({
              icon: 'warning',
              title: 'Validation Error',
              text: `Please enter a valid strip quantity for row ${i + 1} before saving.`
            });
            return; // 🚫 STOP SUBMIT
          }
        }
      }

      if(rows.length > 0){
        for(let i=0; i<rows.length; i++){
          const row = rows[i];
          if(Number(row.purchasePrice) <= 0){
            Swal.fire({
              icon: 'warning',
              title: 'Validation Error',
              text: `Please enter a valid purchase price for row ${i + 1} before saving.`
            });
            return; // 🚫 STOP SUBMIT
          }
        }
      }

      if(rows.length > 0){
        for(let i=0; i<rows.length; i++){
          const row = rows[i];
          if(Number(row.mrp) <= 0){
            Swal.fire({
              icon: 'warning',
              title: 'Validation Error',
              text: `Please enter a valid MRP for row ${i + 1} before saving.`
            });
            return; // 🚫 STOP SUBMIT
          }
        }
      }

      if (rows.length > 0) {
        for (let i = 0; i < rows.length; i++) {
          const row = rows[i];
          if (row.storebox <= 0 || isNaN(row.storebox)) {
            Swal.fire({
              icon: 'warning',
              title: 'Validation Error',
              text: `Please enter a valid store box quantity for row ${i + 1} before saving.`
            });
            return; // 🚫 STOP SUBMIT
          }
        }
      }

      if (rows.length > 0) {
        for (let i = 0; i < rows.length; i++) {
          const row = rows[i];
          if (row.packageSize <= 0 || isNaN(row.packageSize)) {
            Swal.fire({
              icon: 'warning',
              title: 'Validation Error',
              text: `Please enter a valid package size for row ${i + 1} before saving.`
            });
            return; // 🚫 STOP SUBMIT
          }
        }
      }

      if (rows.length > 0) {
        for (let i = 0; i < rows.length; i++) {
          const row = rows[i];
          if( row.freeQty < 0 || isNaN(row.freeQty)) {
            Swal.fire({
              icon: 'warning',
              title: 'Validation Error',
              text: `Please enter a valid free quantity for row ${i + 1} before saving.`
            });
            return; // 🚫 STOP SUBMIT
          }
        }
      }

      if (rows.length > 0) {
        for (let i = 0; i < rows.length; i++) {
          const row = rows[i];
          if (row.discount < 0 || isNaN(row.discount)) {
            Swal.fire({
              icon: 'warning',
              title: 'Validation Error',
              text: `Please enter a valid discount percentage for row ${i + 1} before saving.`
            });
            return; // 🚫 STOP SUBMIT
          }
        }
      }

      if (rows.length > 0) {
        for (let i = 0; i < rows.length; i++) {
          const row = rows[i];
          if (row.scheme < 0 || isNaN(row.scheme)) {
            Swal.fire({
              icon: 'warning',
              title: 'Validation Error',
              text: `Please enter a valid scheme percentage for row ${i + 1} before saving.`
            });
            return; // 🚫 STOP SUBMIT
          }
        }
      }

      if (rows.length > 0) {
        for (let i = 0; i < rows.length; i++) {
          const row = rows[i];
          if (row.taxPercent < 0 || isNaN(row.taxPercent)) {
            Swal.fire({
              icon: 'warning',
              title: 'Validation Error',
              text: `Please enter a valid tax percentage for row ${i + 1} before saving.`
            });
            return; // 🚫 STOP SUBMIT
          }
        }
      }

      if (rows.length > 0) {
        for (let i = 0; i < rows.length; i++) {
          const row = rows[i];
          if (row.taxValue < 0 || isNaN(row.taxValue)) {
            Swal.fire({
              icon: 'warning',
              title: 'Validation Error',
              text: `Please enter a valid tax value for row ${i + 1} before saving.`
            });
            return; // 🚫 STOP SUBMIT
          }
        }
      }

      if (rows.length > 0) {
        for (let i = 0; i < rows.length; i++) {
          const row = rows[i];
          if (row.total <= 0 || isNaN(row.total)) {
            Swal.fire({
              icon: 'warning',
              title: 'Validation Error',
              text: `Please ensure total amount is valid for row ${i + 1} before saving.`
            });
            return; // 🚫 STOP SUBMIT
          }
        }
      }

      // if(!uploadfile){
      //   Swal.fire({
      //     icon: 'warning',
      //     title: 'Validation Error',
      //     text: 'Please upload the purchase invoice file before saving.'
      //   });
      //   return; // 🚫 STOP SUBMIT
      // }

      if (!uploadfile && (!useAiImage || !imageUploadUrl)) {
        Swal.fire({
          icon: 'warning',
          title: 'Validation Error',
          text: 'Please provide a purchase invoice (Upload or AI Image).'
        });
        return;
      }

      if (useAiImage && imageUploadUrl) {
        // If using AI, send the URL string so the backend knows which file to use
        formData.append("ai_image_url", imageUploadUrl);
      } else if (uploadfile) {
        // If manual, send the actual file
        formData.append("uploadfile", uploadfile);
      }

      formData.append("image_source", useAiImage ? "ai" : "manual");


      // 🔹 Append file
      // if (uploadfile) {
      //   formData.append("uploadfile", uploadfile);
      // }


      formData.append("header", JSON.stringify(header));
      formData.append("rows", JSON.stringify(rows));
      formData.append("user_id", user_id);
      formData.append("paymentType", JSON.stringify(paymentType));
      formData.append("bankAccount", JSON.stringify(bankAccount));
      formData.append("chequeno", chequeno);
      formData.append("chequedate", chequedate);
      formData.append("bankname", bankname);
      formData.append("packingForwardingCharges", packingForwardingCharges);
      formData.append("otherCharges", otherCharges);
      formData.append("roundOff", JSON.stringify(roundOff));
      formData.append("roundoffamount", roundoffamount);
      formData.append("total_purchase", grandTotal.toFixed(2));
      formData.append("billAmount", billAmount);

      console.log("FormData entries:");
      for (let pair of formData.entries()) {
        console.log(pair[0], pair[1]);
      }

    console.log('Saving purchase with data:', formData);

    axios.post(BASE_URL + '/save_store', formData)
    .then(response => {
      
      const result = response.data;

      if (result.status == 'success') {

        didFetchRef.current = false;
        fetchdata();

        Swal.fire({
          icon: 'success',
          title: 'Success',
          text: result.message || 'Purchase saved successfully.'
        });

        navigate(location.pathname, {
          replace: true,
          state: null
        });

        // Reset form after successful save
        setHeader({
          supplier: null,
          location: null,
          invoiceNo: '',
          invoiceDate: ''
        });
        setRows([]);
        clearFile();
        setPaymentType([]);
        setBankAccount([]);
        setCheque('');
        setChequeDate('');
        setBankName('');
        setPackingForwardingCharges('');
        setOtherCharges('');
        setRoundOff([]);
        setRoundOffAmount('');
        setFileList([]);
        setUploadFile(null);
        
        setPreviewOpen(false);
        setPreviewFile(null);
        setImageUploadUrl('');
        setUseAiImage(false);


      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: result.message || 'Failed to save purchase.'
        });
      }
    })
    .catch(error => {
        console.log(error.response); // DEBUG

        Swal.fire({
          icon: 'error',
          title: 'Error',
          text:
            error.response?.data?.message ||
            error.response?.data?.error ||
            'Something went wrong while saving purchase.'
        });
      });
  }


//   const css =`
//   .table-scroll {
//   max-height: 600px;
// }

// /* Make header sticky */
// .table-scroll thead th {
//   position: sticky;
//   top: 0;
//   z-index: 1;
//   background: #f8f9fa;        /* Bootstrap table-light color */
// }

// /* Optional: better UX */
// .table-scroll tbody td {
//   vertical-align: middle;
// }

// .custom-file-wrapper {
//   display: flex;
//   align-items: center;
//   gap: 10px;
//   margin-top: 6px;
// }

// .file-name {
//   font-size: 13px;
//   color: #555;
//   max-width: 220px;
//   white-space: nowrap;
//   overflow: hidden;
//   text-overflow: ellipsis;
// }

// .file-name.clickable {
//   cursor: pointer;
//   color: #0d6efd;
//   text-decoration: underline;
// }

// .remove-file {
//   cursor: pointer;
//   color: red;
//   font-weight: bold;
// }

// /* Preview modal */
// .preview-backdrop {
//   position: fixed;
//   inset: 0;
//   background: rgba(0,0,0,0.6);
//   z-index: 9999;
//   display: flex;
//   align-items: center;
//   justify-content: center;
// }

// .preview-modal {
//   background: #fff;
//   width: 70%;
//   max-width: 800px;
//   border-radius: 8px;
//   overflow: hidden;
// }

// .preview-header {
//   display: flex;
//   justify-content: space-between;
//   padding: 8px 12px;
//   background: #f1f1f1;
//   font-weight: bold;
// }

// .preview-header button {
//   background: none;
//   border: none;
//   font-size: 18px;
//   cursor: pointer;
// }

// .preview-body {
//   height: 70vh;
//   padding: 10px;
// }

// .preview-body img,
// .preview-body iframe {
//   width: 100%;
//   height: 100%;
//   object-fit: contain;
//   border: none;
// }

// `;

const css =`
  .table-scroll {
  max-height: 600px;
}

/* Make header sticky */
.table-scroll thead th {
  position: sticky;
  top: 0;
  z-index: 1;
  background: #f8f9fa;        /* Bootstrap table-light color */
}

/* Optional: better UX */
.table-scroll tbody td {
  vertical-align: middle;
}

.custom-file-wrapper {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 6px;
  position: relative;
  z-index: 1000; /* Ensure the link is on top of everything */
  pointer-events: auto !important;
}

.file-name {
  font-size: 13px;
  color: #555;
  max-width: 220px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.file-name.clickable {
  cursor: pointer !important;
  color: #0d6efd;
  text-decoration: underline;
  display: inline-block;
  padding: 2px 5px;
}

.remove-file {
  cursor: pointer;
  color: red;
  font-weight: bold;
}

/* Preview modal */
.preview-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.6);
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
}

.preview-modal {
  background: #fff;
  width: 70%;
  max-width: 800px;
  border-radius: 8px;
  overflow: hidden;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  padding: 8px 12px;
  background: #f1f1f1;
  font-weight: bold;
}

.preview-header button {
  background: none;
  border: none;
  font-size: 18px;
  cursor: pointer;
}

.preview-body {
  height: 70vh;
  padding: 10px;
}

.preview-body img,
.preview-body iframe {
  width: 100%;
  height: 100%;
  object-fit: contain;
  border: none;
}

`;


  return (
    <div className="container-fluid mt-1">
      <h3 style={{ fontFamily: 'sans-serif', fontWeight: 'bold', color: 'rgb(7 0 138)' }}>PURCHASE</h3>
      <div className="row mb-3">
        <div className="col-md-12">
          {(() => {
                        
              const jsonSupplierName = data?.invoice_header?.seller_name;

              const matched = issupplierMatch(
                jsonSupplierName,
                header.supplier
              );

              return (
                <div
                  style={{
                    fontWeight: "bold",
                    color: matched ? "green" : "red",
                    fontSize: "9px",
                    marginBottom: "4px"
                  }}
                >
                  {jsonSupplierName}
                  {!matched && (
                    <span style={{ marginLeft: 6 }}>(Not Matched)</span>
                  )}
                </div>
              );
            })()}
        </div>
        <div className="col-md-3">
          <FloatingSelect
            style={{ width: "100%", zIndex: 9999 }}
            label="Supplier"
            placeholder=''
            options={SupplierName}
            value={header.supplier}
            onChange={(option) =>
              setHeader({ ...header, supplier: option })
            }
          />              
        </div>
        <div className="col-md-3">
          <FloatingSelect
            label="Location"
            style={{ width: "100%", zIndex: 9999 }}
            options={Location}
            value={header.location}
            onChange={(option) =>
              setHeader({ ...header, location: option })
            }
          />
        </div>

        <div className="col-md-3">
         
          <div className={`floating-input-container ${header.invoiceNo ? 'filled' : ''}`}>
            <input
              type="text"
              value={header.invoiceNo}
              name="invoiceNo"
              onChange={(e) =>
                setHeader({ ...header, invoiceNo: e.target.value })
              }
              required
            />
            <label>Invoice No</label>
          </div>
        </div>

        <div className="col-md-3">
          
          <div className={`floating-input-container filled`}>
            <input
              type="date"
              value={header.invoiceDate}
              //tabIndex={3}
              name="invoiceDate"
              //onKeyDown={handleEnterKey}
              onChange={(e) =>
                setHeader({ ...header, invoiceDate: e.target.value })
              }
              //ref={visitIdRef}
              required
            />
            <label>Invoice Date</label>
          </div>
        </div>
      </div>

      {/* -------- ADD BUTTON -------- */}
      {/* <button className="btn btn-primary mb-2" onClick={addRow}>
        + Add
      </button> */}
      <Row className="mb-1">
        <Col xs={4} sm={4} md={2} xl={2}>
          <Button block id="add" name="add" style={{ background: 'rgb(7 0 138)', color: 'aliceblue', borderRadius: '20px' }} onClick={addRow}>+ Add</Button>
          </Col>
      </Row>

      {/* -------- TABLE -------- */}
      <style>{css}</style>
      <div className="table-responsive table-scroll">
        <table className="table table-bordered table-sm align-middle">
          <thead className="text-center" style={{ background: 'rgb(7 0 138)', color: 'aliceblue', }}>
            <tr style={{ background: 'rgb(7 0 138)', color: 'aliceblue', fontSize: '12px', padding: '0px', margin: '0px' }}>
              <th style={{ background: 'rgb(7 0 138)', color: 'aliceblue' }}>SL</th>
              <th style={{ background: 'rgb(7 0 138)', color: 'aliceblue' }}>Medicine</th>
              <th style={{ background: 'rgb(7 0 138)', color: 'aliceblue' }}>Batch</th>
              <th style={{ background: 'rgb(7 0 138)', color: 'aliceblue' }}>Purchase Price</th>
              <th style={{ background: 'rgb(7 0 138)', color: 'aliceblue' }}>MRP</th>
              <th style={{ background: 'rgb(7 0 138)', color: 'aliceblue' }}>Strip Qty</th>
              <th style={{ background: 'rgb(7 0 138)', color: 'aliceblue' }}>Store Box</th>
              <th style={{ background: 'rgb(7 0 138)', color: 'aliceblue' }}>Package Size</th>
              <th style={{ background: 'rgb(7 0 138)', color: 'aliceblue' }}>Exp</th>
              <th style={{ background: 'rgb(7 0 138)', color: 'aliceblue' }}>Total Qty</th>
              <th style={{ background: 'rgb(7 0 138)', color: 'aliceblue' }}>Free Qty</th>
              <th style={{ background: 'rgb(7 0 138)', color: 'aliceblue' }}>Item (I) / Scheme (S) Discount</th>
              <th style={{ background: 'rgb(7 0 138)', color: 'aliceblue' }}>Tax %</th>
              <th style={{ background: 'rgb(7 0 138)', color: 'aliceblue' }}>Tax Value</th>
              <th style={{ background: 'rgb(7 0 138)', color: 'aliceblue' }}>Total</th>
              <th style={{ background: 'rgb(7 0 138)', color: 'aliceblue' }}>Stock</th>
              <th style={{ background: 'rgb(7 0 138)', color: 'aliceblue' }}>Action</th>
            </tr>
          </thead>

          <tbody>
            {rows.map((r, i) => (
              <tr key={r.id} style={{ fontSize: '13px', margin: '0px', padding: '0px' }}>
                <td>{r.sl}</td>

               <td style={{ minWidth: "200px" }}>
                  {(() => {
                        // ❌ DO NOT show JSON text for new rows
                        if (!r.fromJSON) return null;

                        const jsonMedicineName = r.medicineNameFromJSON;
                        const jsonMedicineview = r.medicineNameFromJSON;

                        const matched = isMedicineMatched(
                          jsonMedicineName,
                          r.medicine,
                          existingPurchases
                        );

                        // ✅ matched → hide
                        //if (matched) return null;

                        return (
                          <div
                            style={{
                              fontWeight: "bold",
                              color: matched ? "green" : "red",
                              fontSize: "9px",
                              marginBottom: "4px"
                            }}
                          >
                            {jsonMedicineview}
                            {!matched && (
                              <span style={{ marginLeft: 6 }}>(Not Matched)</span>
                            )}
                          </div>
                        );
                    })()}
                  {/* <FloatingSelect
                      label="Medicines"
                      ref={registerRef(i, "medicine")}
                      onKeyDown={(e) => handleKeyNav(e, i, "medicine")}
                      style={{ width: "100%", zIndex: 9999 }}
                      placeholder=""
                      options={MedicinesList.map((m) => ({ value: m.product_code, label: m.name }))}
                      value={r.medicine}
                      onChange={(option) =>
                        {
                          const med = MedicinesList.find(m => m.product_code === option.value);
                          handleChangeMedicine(r.id, option.value, med);

                          updateRow(r.id, "medicine", option);
                          updateRow(r.id, "stock", med?.stock ?? 0);
                          updateRow(r.id, "med_location", header.location?.value ?? 1);

                          if (header.location && r.batch) {
                            handleExpiryDatecheck(r.id, r.exp);
                          }

                          if (header.location) {
                            handlestockCheck(r.id, option.value);
                          }
                        }
                      }
                    /> */}

                    <FloatingSelect
                      // label="Medicines"
                      ref={registerRef(i, "medicine")}
                      onKeyDown={(e) => handleKeyNav(e, i, "medicine")}
                      placeholder='Select...'
                      options={MedicinesList.map(m => ({
                        value: m.product_code,
                        label: m.name
                      }))}
                      value={r.medicine}
                      onChange={(option) => {

                        // 🔍 CHECK DUPLICATE USING CODE ONLY
                        const alreadyExists = existingPurchases.some(p =>
                          normalizeCode(p.medicine_code) === normalizeCode(option.value)
                        );

                        if (alreadyExists) {
                          Swal.fire({
                            icon: "warning",
                            title: "Duplicate Medicine",
                            text: "This medicine already exists for the selected supplier."
                          });
                          return; // 🚫 BLOCK SELECTION
                        }

                        const med = MedicinesList.find(
                          m => normalizeCode(m.product_code) === normalizeCode(option.value)
                        );

                        handleChangeMedicine(r.id, option.value);
                        updateRow(r.id, "medicine", option);
                        updateRow(r.id, "stock", med?.stock ?? 0);

                        if (header.location) {
                          handlestockCheck(r.id, option.value);
                        }
                      }}
                    />

                </td>
                <td style={{ minWidth: "100px" }}>
                  <input
                   ref={registerRef(i, "batch")}
                    onKeyDown={(e) => handleKeyNav(e, i, "batch")}
                    className="form-control form-control-sm"
                    placeholder="Batch"
                    style={{ width: '100%' }}
                    value={r.batch}
                    onChange={(e) => {
                      const val = e.target.value;
                      updateRow(r.id, "batch", val);

                      // ✅ Call expiry API only if medicine + location exist
                      if (header.location && r.medicine && val) {
                        handleExpiryDatecheck(r.id, val);
                      }
                    }}
                  />
                </td>

                <td style={{ minWidth: "100px" }}>
                  <input
                    type="number"
                    ref={registerRef(i, "purchasePrice")}
                    onKeyDown={(e) => handleKeyNav(e, i, "purchasePrice")}
                    min={0}
                    style={{ width: '100%' }}
                    className="form-control form-control-sm"
                    value={r.purchasePrice}
                    onChange={(e) =>
                      updateRow(
                        r.id,
                        "purchasePrice",
                        e.target.value
                      )
                    }
                  />
                </td>

                <td style={{ minWidth: "90px" }}>
                  <input
                    type="number"
                    ref={registerRef(i, "mrp")}
                    onKeyDown={(e) => handleKeyNav(e, i, "mrp")}
                    min={0}
                    className="form-control form-control-sm"
                    style={{ width: '100%' }}
                    value={r.mrp}
                    onChange={(e) =>
                      updateRow(r.id, "mrp", e.target.value)
                    }
                  />
                </td>

                <td style={{ minWidth: "90px" }}>
                  <input
                    type="number"
                    ref={registerRef(i, "stripQty")}
                    onKeyDown={(e) => handleKeyNav(e, i, "stripQty")}
                    min={0}
                    className="form-control form-control-sm"
                    style={{ width: '100%' }}
                    maxLength={5}
                    value={r.stripQty}
                    onChange={(e) =>
                      updateRow(r.id, "stripQty", e.target.value)
                    }
                  />
                </td>
                <td style={{ minWidth: "80px" }}>
                  <input
                    type="number"
                    ref={registerRef(i, "storebox")}
                    onKeyDown={(e) => handleKeyNav(e, i, "storebox")}
                    min={0}
                    style={{ width: '100%' }}
                    className="form-control form-control-sm"
                    value={r.storebox}
                    onChange={(e) =>
                      updateRow(r.id, "storebox", e.target.value)
                    }
                  />
                </td>
                <td style={{ minWidth: "40px" }}>
                  <Select
                    value={r.packageSize}
                    ref={registerRef(i, "packageSize")}
                    onKeyDown={(e) => handleKeyNav(e, i, "packageSize")}
                    size="small"
                    style={{ width: "100%" }}
                    placeholder="Package"
                    onChange={(val) =>{
                         handlePackageChange(r.id, val, r.packageOptions);
                       }
                    }
                  >
                    {r.packageOptions?.map((p, i) => (
                      <Option key={i} value={p.package_size}>
                        {p.package_size}
                      </Option>
                    ))}
                  </Select>
                </td>

                <td style={{ minWidth: "80px" }}>
                  <DatePicker
                    ref={registerRef(i, "exp")}
                    onKeyDown={(e) => handleKeyNav(e, i, "exp")}
                    picker="month"
                    size="small"
                    style={{ width: "100%" }}
                    value={r.exp}
                    format="MM/YY"
                    onChange={(date) => updateRow(r.id, "exp", date)}
                    required
                  />
                </td>

                <td className="fw-bold text-center" style={{ minWidth: "100px" }}>
                  {r.totalQty}
                </td>

                <td style={{ minWidth: "80px" }}>
                  <input
                    type="number"
                    ref={registerRef(i, "freeQty")}
                    onKeyDown={(e) => handleKeyNav(e, i, "freeQty")}
                    min={0}
                    className="form-control form-control-sm"
                    value={r.freeQty}
                    onChange={(e) =>
                      updateRow(
                        r.id,
                        "freeQty",
                        e.target.value
                      )
                    }
                  />
                </td>
                <td className="text-center" style={{ minWidth: "120px" }}>
                    <div style={{ display: 'flex' }}><span className="mt-2" style={{ fontWeight: 'bold' }}>I</span><input
                      type="number"
                      ref={registerRef(i, "discount")}
                      onKeyDown={(e) => handleKeyNav(e, i, "discount")}
                      min={0}
                      className="form-control form-control-sm"
                      placeholder="Discount %"
                      value={r.discount}
                      onChange={(e) =>
                        updateRow(r.id, "discount", e.target.value)
                      }
                    /></div>

                    <div style={{ display: 'flex' }}><span className="mt-2" style={{ fontWeight: 'bold' }}>S</span><input
                      type="number"
                      ref={registerRef(i, "scheme")}
                      onKeyDown={(e) => handleKeyNav(e, i, "scheme")}
                      min={0}
                      className="form-control form-control-sm mt-1"
                      placeholder="Scheme %"
                      value={r.scheme}
                      onChange={(e) =>
                        updateRow(r.id, "scheme", e.target.value)
                      }
                    />
                    </div>
              </td>


                <td className="text-center">{r.taxPercent}</td>

                <td style={{ minWidth: "100px" }}>
                  
                  <input
                    type="number"
                    ref={registerRef(i, "taxValue")}
                    onKeyDown={(e) => handleKeyNav(e, i, "taxValue")}
                    min={0}
                    className="form-control form-control-sm"
                    value={r.taxValue}
                    onChange={(e) =>
                      updateRow(r.id, "taxValue", e.target.value, true)
                    }
                  />
                </td>

                <td className="fw-bold text-end" style={{ minWidth: "100px" }}>
                  {r.total}
                </td>

                <td className="text-end" style={{ minWidth: "60px" }}>{r.stock}</td>

                <td className="text-center">
                  
                  <MdDeleteSweep  style={{ color: 'red', cursor: 'pointer' }} color="white" size={25} onClick={() => removeRow(r.id)}/>
             
                </td>
              </tr>
            ))}
          </tbody>

          <tfoot className="table-light">
            <tr>
              <th colSpan="13">Total</th>
              <th className="text-end">{grandtaxValue.toFixed(2)}</th>
              <th className="text-end">{grandTotal.toFixed(2)}</th>
              <th colSpan="2"></th>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="mt-4">
        <Row>
          <Col md={8}>
        <Row>
          <Col md={4} className="text-start" >
             <FloatingSelect
                label="Payment Type"
                options={paymentlist}
                value={paymentType}
                onChange={(option) => {
                  setPaymentType(option);
                  setBankAccount(null);
                  setCheque('');
                  setChequeDate('');
                  setBankName('');
                }
                }
              />  
          </Col>
          {isBank && (
          <Col md={4} className="text-start">
              <FloatingSelect
                    label="Bank Account"
                    options={bankaccountlist}
                    value={bankAccount}
                    onChange={(option) =>
                      setBankAccount(option)
                    }
                /> 
          </Col>
          )}
        </Row>
        {isCheque && (
          <Row className="mt-3">
              <Col md={4} className="text-start">
                <div className={`floating-input-container ${chequeno ? 'filled' : ''}`}>
                    <input
                      type="text"
                      value={chequeno}
                      name="chequeno"
                      onChange={(e) =>
                        setCheque(e.target.value)
                      }
                    />
                    <label>Cheque No</label>
                  </div>
              </Col>
              <Col md={4} className="text-start">
                <div className={`floating-input-container filled`}>
                    <input
                      type="date"
                      value={chequedate}
                      name="chequedate"
                      onChange={(e) =>
                        setChequeDate(e.target.value)
                      }
                    />
                    <label>Cheque Date</label>
                  </div>
              </Col>
              <Col md={4} className="text-start">
                  <div className={`floating-input-container ${bankname ? 'filled' : ''}`}>
                    <input
                      type="text"
                      value={bankname}
                      name="bankname"
                      onChange={(e) =>
                        setBankName(e.target.value)
                      }
                    />
                    <label>Bank Name</label>
                  </div>
              </Col>
          </Row>
        )}
        <Row className="mt-3">
          <Col md={4} className="text-start">
          <div className={`floating-input-container filled`}>
                  <input
                    type="number"
                    min={0}
                    value={packingForwardingCharges}
                    name="packingForwardingCharges"
                    onChange={(e) =>
                      setPackingForwardingCharges(e.target.value)
                    }
                  />
                  <label>Packing and Forwarding Charges</label>
                </div>
            </Col>
            <Col md={4} className="text-start">
            <div className={`floating-input-container filled`}>
                  <input
                    type="number"
                    min={0}
                    value={otherCharges}
                    name="otherCharges" 
                    onChange={(e) =>
                      setOtherCharges(e.target.value)
                    }
                  />
                  <label>Other Charges</label>
             </div>
            </Col>
            
            

          </Row>
          </Col>
         {/* <Col md={4}>
                <Dragger
                    multiple={false}
                    accept=".jpeg,.jpg,.png,.gif,.pdf"
                    beforeUpload={() => false}
                    showUploadList={false}
                    onChange={handleFileChange}
                    style={{
                      borderRadius: 12,
                      background: "#f7f9ff",
                      maxHeight: fileList.length > 0 ? "80px" : "120px", // 🔑 DYNAMIC HEIGHT
                      overflow: "hidden",
                      padding: 12,
                      transition: "height 0.2s ease" // ✨ smooth shrink
                    }}
                  >
                    <div
                      style={{
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center"
                      }}
                    >
                      <InboxOutlined style={{ fontSize: 36, color: "#2f6bff" }} />

                      <p
                        style={{
                          color: "#8a8fa3",
                          fontSize: 14,
                          marginBottom: 4
                        }}
                      >
                        Attach your files here
                      </p>

                      <p style={{ fontSize: 12, color: "#b0b6c3" }}>
                        Click or drag file (Image / PDF)
                      </p>
                    </div>
                  </Dragger>

                {fileList.length > 0 && (
                  <div
                    style={{
                      marginTop: 5,
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      border: "1px solid #e5e7eb",
                      padding: "6px 10px",
                      borderRadius: 6,
                      background: "#fff",
                    }}
                  >
                    <span
                      style={{ cursor: "pointer", color: "#1677ff" }}
                      onClick={() => handleFilePreview(fileList[0])}
                    >
                      {fileList[0].name}
                    </span>

                    <DeleteOutlined
                      style={{ color: "red", cursor: "pointer" }}
                      onClick={handleFileRemove}
                    />
                  </div>
                )}
              </Col> */}

              <Col md={4}>
                <div style={{ marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Radio.Group 
                      value={useAiImage ? "ai" : "manual"} 
                      onChange={(e) => {
                        const isAi = e.target.value === "ai";
                        setUseAiImage(isAi);
                        if (!isAi) {
                          // Clear everything if switching to manual
                          setUploadFile(null);
                          setFileList([]);
                          setPreviewFile(null);
                        }
                      }}
                    >
                      <Radio value="ai">Use Analyzed Image</Radio>
                      <Radio value="manual">Upload Manually</Radio>
                    </Radio.Group>
                </div>

                <Dragger
                  multiple={false}
                  accept=".jpeg,.jpg,.png,.gif,.pdf"
                  beforeUpload={() => false}
                  showUploadList={false}
                  onChange={handleFileChange}
                  // Disable dragger if "Use AI Image" is selected and file is already there
                  disabled={useAiImage && fileList.length > 0} 
                  style={{
                    borderRadius: 12,
                    background: (useAiImage && fileList.length > 0) ? "#f0f2f5" : "#f7f9ff",
                    maxHeight: fileList.length > 0 ? "80px" : "120px",
                    transition: "all 0.2s ease"
                  }}
                >
                  <div style={{ padding: '10px' }}>
                    <InboxOutlined style={{ fontSize: 36, color: useAiImage ? "#b0b6c3" : "#2f6bff" }} />
                    <p style={{ fontSize: 12, color: "#8a8fa3" }}>
                      {useAiImage && fileList.length > 0 
                        ? "AI Image Attached" 
                        : "Click or drag to upload manually"}
                    </p>
                  </div>
                </Dragger>

                {fileList.length > 0 && (
                  <div 
                    className="custom-file-wrapper mt-2" 
                    style={{ 
                      display: "flex", 
                      justifyContent: "space-between", 
                      alignItems: "center", 
                      border: "1px solid #d9d9d9", 
                      padding: "8px 12px", 
                      borderRadius: "8px", 
                      background: "#ffffff",
                      position: "relative",
                      zIndex: 10 // 👈 Crucial to ensure clickability
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span
                        className="file-name clickable"
                        style={{ 
                          color: "#1677ff", 
                          textDecoration: 'underline', 
                          fontWeight: '500',
                          cursor: 'pointer'
                        }}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation(); // 👈 Stops the click from bubbling to the Dragger
                          handleFilePreview(fileList[0]);
                        }}
                      >
                        {fileList[0].name}
                      </span>
                    </div>

                    <DeleteOutlined
                      style={{ color: "#ff4d4f", cursor: "pointer", fontSize: '16px' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleFileRemove();
                      }}
                    />
                  </div>
                )}
              </Col>

           {/* <Modal
              open={previewOpen}
              footer={null}
              onCancel={() => {
                setPreviewOpen(false);
                setPreviewFile(null);
              }}
              width={800}
            >
              {previewFile?.originFileObj ? (
                previewFile.type?.includes("pdf") ? (
                  <iframe
                    src={URL.createObjectURL(previewFile.originFileObj)}
                    width="100%"
                    height="600px"
                    title="PDF Preview"
                  />
                ) : (
                  <img
                    alt="preview"
                    style={{ width: "100%" }}
                    src={URL.createObjectURL(previewFile.originFileObj)}
                  />
                )
              ) : (
                <div style={{ textAlign: "center", padding: 40 }}>
                  No preview available
                </div>
              )}
            </Modal> */}

            <Modal
              open={previewOpen}
              footer={null}
              onCancel={() => setPreviewOpen(false)}
              width={800}
              destroyOnClose
            >
              {previewFile?.previewUrl ? (
                <div className="text-center" style={{ padding: '10px' }}>
                  
                  {(() => {
                    const url = previewFile.previewUrl.toLowerCase();

                    const isPDF = url.endsWith('.pdf');
                    const isImage = /\.(jpg|jpeg|png|gif|webp|bmp)$/i.test(url);

                    if (isPDF) {
                      return (
                        <iframe
                          src={url}
                          title="PDF Preview"
                          width="100%"
                          height="600px"
                          style={{ border: "1px solid #f0f0f0" }}
                        />
                      );
                    }

                    if (isImage) {
                      return (
                        <img
                          alt="preview"
                          src={url}
                          style={{
                            width: "100%",
                            maxHeight: "75vh",
                            objectFit: "contain",
                            border: "1px solid #f0f0f0"
                          }}
                        />
                      );
                    }

                    return (
                      <div style={{ padding: 40, textAlign: "center" }}>
                        Preview not supported
                      </div>
                    );
                  })()}

                </div>
              ) : (
                <div style={{ textAlign: "center", padding: 40 }}>
                  No preview available
                </div>
              )}
            </Modal>

        </Row>
        <Row className="mt-3">
          <Col md={2} className="text-start">
            <FloatingSelect
                label="Round Off"
                options={roundofflist}
                value={roundOff}
                onChange={(option) =>{
                  
                  setRoundOff(option);
                  setRoundOffAmount('');
                }
                }
              />
          </Col>
          <Col md={4} className="text-start">
            <div className={`floating-input-container filled`}>
                  <input
                    type="number"
                    min={0}
                    max={0.99}
                    value={roundoffamount}
                    name="roundoffamount"
                    onChange={(e) =>{
                      const value = e.target.value;

                      // allow empty
                      if (value === "") {
                        setRoundOffAmount("");
                        return;
                      }

                      // allow only 0.00 – 0.99
                      if (!/^(0(\.\d{0,2})?)$/.test(value)) return;

                      const num = Number(value);

                      if (num < 0 || num > 0.99) return;

                      setRoundOffAmount(value);
                     }
                    }
                  />
                  <label>Round Off Amount</label>
                </div>
          </Col>
          <Col md={6} className="text-start">
            <div className={`floating-input-container filled`}>
                  <input
                    type="text"
                    value={billAmount}
                    name="billAmount"
                    readOnly
                  />
                  <label>Bill Amount</label>
                </div>
          </Col>
        </Row>
        <Row className="mt-4 mb-4">
          <Col md={12} className="text-start">
            {/* <button className="btn btn-success me-3" onClick={handleSavePurchase}>
              Save Purchase
            </button> */}
            <div style={{ marginBottom: '20px', marginLeft: '40px' }}>
            <Button block  style={{ background: '#058700fc', color: 'aliceblue', borderRadius: '2px', width: '20%',height: '40px' }} onClick={handleSavePurchase}>Save Purchase</Button>
            </div>
          </Col>
        </Row>
      </div>

    </div>
  );
}
