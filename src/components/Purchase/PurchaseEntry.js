import React, { useEffect, useState, useRef } from 'react';
import { useNavigate, useLocation } from "react-router-dom";
import { BASE_URL } from "../../App.js";
import { Input, Button, message, DatePicker, Select, Typography, Divider, Spin, Upload, Tooltip, Modal } from 'antd';
import { Backdrop, TextField, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, CircularProgress } from '@mui/material';
import { DeleteOutlined, UploadOutlined, ReloadOutlined, PlusOutlined, PlusCircleOutlined } from '@ant-design/icons';
import ErrorIcon from '@mui/icons-material/Error';
import axios from 'axios';
import moment from 'moment';
import AddSupplierModal from '../Masters/AddSupplierModel';
import AddItemModel from '../Masters/AddItemModel';
import Swal from 'sweetalert2';

import PaymentPage from "../Includes/PaymentPage.js";
import { usePayment } from "../Includes/PaymentContext.js";

const { Text, Link } = Typography;
const { TextArea } = Input;
const { Option } = Select;

export default function PurchaseEntryPage() {

    const { paymentRows, totalEnteredAmount } = usePayment();
    const navigate = useNavigate();
    const location = useLocation();
    const [messageApi, contextHolder] = message.useMessage();
    const [spinning, setSpinning] = React.useState(false);

    const [isModalSupplierOpen, setIsSupplierModalOpen] = useState(false);
    const [isModalItemOpen, setIsItemModalOpen] = useState(false);

    const Name = localStorage.getItem('UserID');
    const UserType = localStorage.getItem('UserType');
    const locationValue = localStorage.getItem('UserLocation');
    const gstType = localStorage.getItem('gstType');
    const UserLocation = Number(locationValue);

    const [SupplierListData, setSupplierListData] = useState([]);
    const [LocationListData, setLocationListData] = useState([]);
    const [ItemListData, setItemListData] = useState([]);
    const [UploadInvoiceImg, setUploadInvoiceImg] = useState([]);

    const [CashPurchaseLimit, setCashPurchaseLimit] = useState(0);

    const [ItemType, setItemType] = useState(null);
    const [CreditLimit, setCreditLimit] = useState({ Limit: null, PendingAmount: null });

    const [UOMandBoxQTY, setUOMandBoxQTY] = useState({ UOM: null, BoxQty: null, ItemStock: null });

    const [PurchaseHeader, setPurchaseHeader] = useState({ Name: null, MobileNo: null, GSTNo: null, Address: null, RefInvDate: null, RefInvNo: null, PurchaseDate: null, PONumber: null, PurchaseStatus: "Completed", PurchaseType: "PlannedPurchase", Location: UserLocation });
    const [PurchaseBody, setPurchaseBody] = useState({ itemName: null, quantity: 0, price: 0, MRP: 0, discount: 0, GST: null, BatchNo: null, SerialNo: null });

    const [BankList, setBankList] = useState([]);
    const [rows, setRows] = useState([]);
    const [BillTotal, setBillTotal] = useState(0.00);

    const [RoundOf, setRoundOf] = useState(0);
    const [RoundOfSig, setRoundOfSig] = useState('+');
    const [lastRoundOf, setLastRoundOf] = useState(0.00);

    const [OverAllDiscount, setOverAllDiscount] = useState(0);
    const [lastOverAllDiscount, setLastOverAllDiscount] = useState(null);

    const [AdditionalCharge, setAdditionalCharge] = useState(0);
    const [lastAdditionalCharge, setLastAdditionalCharge] = useState(null);

    const [CoolyAmt, setCoolyAmt] = useState(0);
    const [lastCoolyAmt, setLastCoolyAmt] = useState(null);
    const [TCSAmt, setTCSAmt] = useState(0);
    const [lastTCSAmt, setLastTCSAmt] = useState(null);
    const [PackingAmt, setPackingAmt] = useState(0);
    const [lastPackingAmt, setLastPackingAmt] = useState(null);
    const [FreightAmt, setFreightAmt] = useState(0);
    const [lastFreightAmt, setLastFreightAmt] = useState(null);
    const [InsuranceAmt, setInsuranceAmt] = useState(0);
    const [lastInsuranceAmt, setLastInsuranceAmt] = useState(null);

    const [POItemDetails, setPOItemDetails] = useState({ OrderQTY: 0, ReceivedQTY: 0, BalanceQTY: 0 });

    const [highlightedRowIndex, setHighlightedRowIndex] = useState(null);
    const rowRefs = useRef([]);

    const PONumber = location.state && location.state.PONumber;

    const InvoiceImg = {
        onRemove: (file) => {
            setUploadInvoiceImg([]);
            const index = UploadInvoiceImg.indexOf(file);
            const newFileList = UploadInvoiceImg.slice();
            newFileList.splice(index, 1);
            setUploadInvoiceImg(newFileList);
        },
        beforeUpload: (file) => {
            setUploadInvoiceImg([]);
            const index = UploadInvoiceImg.indexOf(file);
            const newFileList = UploadInvoiceImg.slice();
            newFileList.splice(index, 1);
            setUploadInvoiceImg(newFileList);

            setUploadInvoiceImg([file]);
            message.success(`file uploaded successfully`)
            return false;
        },
        UploadInvoiceImg,
    };

    const [selectedRowIndex, setSelectedRowIndex] = useState(null);
    const [editingIndex, setEditingIndex] = useState(null);
    const tableRef = useRef(null);

    const nameRef = useRef();
    const mobileRef = useRef();
    const refInvDateRef = useRef();
    const refInvNoRef = useRef();
    const purchaseDateRef = useRef();
    const poNumberRef = useRef();
    const purchaseStatusRef = useRef();
    const purchaseTypeRef = useRef();
    const locationRef = useRef();
    const ItemRef = useRef();
    const QtyRef = useRef();
    const DiscountRef = useRef();
    const GSTRef = useRef();
    const AddBTnRef = useRef();
    const ROS_Ref = useRef();
    const ROV_Ref = useRef();
    const OAD_Ref = useRef();
    const ACR_Ref = useRef();
    const Cooly_Ref = useRef();
    const TCS_Ref = useRef();
    const Packing_Ref = useRef();
    const Freight_Ref = useRef();
    const Insurance_Ref = useRef();
    const SubmitBtn_Ref = useRef();

    // useEffect(() => {
    //     const handleKeyDown = (e) => {
    //         if (e.key === "F1") {
    //             e.preventDefault();
    //             if (rows.length > 0) setSelectedRowIndex(0); // Focus first row
    //         } else if (e.key === "ArrowDown" && selectedRowIndex !== null) {
    //             e.preventDefault();
    //             setSelectedRowIndex((prev) => (prev < rows.length - 1 ? prev + 1 : prev));
    //         } else if (e.key === "ArrowUp" && selectedRowIndex !== null) {
    //             e.preventDefault();
    //             setSelectedRowIndex((prev) => (prev > 0 ? prev - 1 : prev));
    //         } else if (e.key === "F2" && selectedRowIndex !== null) {
    //             e.preventDefault();
    //             setEditingIndex(selectedRowIndex);
    //         }
    //     };

    //     window.addEventListener("keydown", handleKeyDown);
    //     return () => {
    //         window.removeEventListener("keydown", handleKeyDown);
    //     };
    // }, [selectedRowIndex, rows.length]);

    useEffect(() => {
        PurchaseOrderLimit();
        ItemSupplierDataLoad();
        ItemLocationDataLoad();
        setRoundOf(0);
        setRoundOfSig('+');
        setLastRoundOf(0.00);
        setOverAllDiscount(0);
        setLastOverAllDiscount(0);
        setAdditionalCharge(0);
        setLastAdditionalCharge(0);
        setCoolyAmt(0);
        setLastCoolyAmt(0);
        setTCSAmt(0);
        setLastTCSAmt(0);
        setPackingAmt(0);
        setLastPackingAmt(0);
        setFreightAmt(0);
        setLastFreightAmt(0);
        setInsuranceAmt(0);
        setLastInsuranceAmt(0);

        if (PONumber) {
            PoDetailsLoad();
            refInvDateRef.current?.focus();
        } else {
            nameRef.current?.focus();
        }
    }, []);

    const PurchaseOrderLimit = () => {
        setSpinning(true);

        const datas = { type: "PurchaseOrderLimit" }

        axios.post(BASE_URL + '/PurchaseEntryApi', datas)
            .then(response => {
                if (response.data.message.CurrentAmt >= response.data.message.LimitAmt) {
                    Swal.fire({
                        icon: response.data.message.MSGIcon,
                        title: response.data.message.MSGTitle,
                        text: response.data.message.MSGBody,
                    });
                }

            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    }

    const TableTotal = rows.reduce((acc, row) => acc + row.Total, 0);
    useEffect(() => {
        if (rows.length > 0) {
            UpdateTotal();
        }
    }, [TableTotal]);

    const UpdateTotal = () => {
        let roundedValue;
        let roundOffSign;

        if (TableTotal % 1 > 0.50) {
            roundedValue = Math.ceil(TableTotal);
            roundOffSign = "+";
        } else {
            roundedValue = Math.floor(TableTotal);
            roundOffSign = "-";
        }

        const difference = parseFloat(Math.abs(roundedValue - TableTotal).toFixed(2));

        setRoundOfSig(roundOffSign);
        setBillTotal((Number(roundedValue) + Number(lastAdditionalCharge || AdditionalCharge)) - Number(lastOverAllDiscount || OverAllDiscount));
        setRoundOf(difference);
    }

    const PoDetailsLoad = () => {
        setSpinning(true);
        setRows([]);
        const data = {
            type: "PoDetailsLoad",
            PONumber: PONumber
        }

        axios.post(BASE_URL + '/PurchaseEntryApi', data)
            .then(response => {
                const POD = response.data.message.Header;
                // setPurchaseHeader({ ...PurchaseHeader, Name: value })
                setPurchaseHeader({ Name: Number(POD[0].Name), MobileNo: POD[0].MobileNo, GSTNo: POD[0].GSTNo, Address: POD[0].Address, PurchaseDate: POD[0].PurchaseDate, PONumber: PONumber, PurchaseStatus: "Completed", PurchaseType: "PlannedPurchase", Location: UserLocation });

                const POID = response.data.message.ItemDetails;
                setItemListData(POID);

                const TDList = response.data.message.TableDetails;
                if (!Array.isArray(TDList) || TDList.length === 0) {
                    console.error("TableDetails is missing or empty");
                    return;
                }

                let totalBillAmount = 0;
                let newRows = [];

                TDList.forEach(TD => {
                    // const discount_percentage = TD.discount ? parseFloat(TD.discount) : 0;
                    // const GST_percentage = TD.GST ? parseFloat(TD.GST) : 0;
                    // const quantity = TD.Qunatity || 0;
                    // const price = TD.Price || 0;
                    // // // excluding GST
                    // // const discount_val = (quantity * price) * (discount_percentage / 100);
                    // // const GST_val = (quantity * price * GST_percentage) / 100;
                    // // const total_val1 = (quantity * price) - discount_val;
                    // // const total_val = total_val1 + GST_val;

                    // // including GST
                    // const discount_val = (quantity * price) * (discount_percentage / 100);
                    // const GST_val_Cal = (quantity * price) / (1 + GST_percentage / 100);
                    // const GST_val = (quantity * price) - GST_val_Cal;
                    // const total_val = (quantity * price);
                    // totalBillAmount += total_val;

                    const discount_percentage = TD.discount ? parseFloat(TD.discount) : 0;
                    const GST_percentage = TD.GST ? parseFloat(TD.GST) : 0;
                    const quantity = TD.Qunatity || 0;
                    const price = TD.Price || 0;

                    const basePrice = quantity * price;
                    const discount_val = basePrice * (discount_percentage / 100);

                    let GST_val = 0;
                    let total_val = 0;

                    if (gstType === 'Includes') {
                        const GST_val_Cal = basePrice / (1 + GST_percentage / 100);
                        GST_val = basePrice - GST_val_Cal;
                        total_val = basePrice - discount_val;
                    } else {
                        GST_val = ((basePrice - discount_val) * GST_percentage) / 100;
                        total_val = (basePrice - discount_val) + GST_val;
                    }

                    totalBillAmount += total_val;



                    newRows.push({
                        itemCode: TD.ItemCode || "",
                        itemName: TD.ItemName || "",
                        quantity,
                        MRP: TD.MRP || 0,
                        BatchNo: TD.BatchNo || "-",
                        SerialNo: TD.SerialNo || "-",
                        price,
                        discount_val,
                        discount_per: discount_percentage,
                        GST_per: GST_percentage,
                        GST_val,
                        Total: total_val
                    });
                });

                setRows(prevRows => [...prevRows, ...newRows]);
                setBillTotal(prevTotal => (prevTotal || 0) + totalBillAmount);

            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    }

    const ItemSupplierDataLoad = () => {
        setSpinning(true);

        const datas = { type: "SupplierList" }

        axios.post(BASE_URL + '/CommonApi', datas)
            .then(response => {
                setSupplierListData(response.data.message);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    };

    const ItemLocationDataLoad = () => {
        setSpinning(true);

        const datas = { type: "LocationList" }

        axios.post(BASE_URL + '/CommonApi', datas)
            .then(response => {
                setLocationListData(response.data.message);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    };

    const ItemListDataLoad = () => {
        setSpinning(true);

        const data = { type: "ItemList" }

        axios.post(BASE_URL + '/CommonApi', data)
            .then(response => {
                setItemListData(response.data.message);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    };

    const SupplierChange = (value) => {
        setSpinning(true);
        setPurchaseHeader({ ...PurchaseHeader, Name: value })

        if (value) {
            const datas = { type: "SupplierDetailsLoad", SupplierID: value, UserLocation: locationValue }
            axios.post(BASE_URL + '/CommonApi', datas)
                .then(response => {
                    setPurchaseHeader(prevState => ({
                        ...prevState,
                        MobileNo: response.data.message.MobileNo,
                        GSTNo: response.data.message.GSTNo,
                        Address: response.data.message.Address
                    }));

                    if (!PONumber) {
                        setItemListData(response.data.message.ItemList);
                    }

                    setCreditLimit(prevState => ({
                        ...prevState,
                        Limit: response.data.message.CreditLimit,
                        PendingAmount: response.data.message.PendingAmount
                    }));

                    setCashPurchaseLimit(response.data.message.CashPurchaseLimit);

                }).catch(error => {
                    AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
                }).finally(() => {
                    setSpinning(false);
                });
        } else {
            setSpinning(false);
        }
    }

    const ItemChange = (value) => {
        setSpinning(true);
        setPurchaseBody({ ...PurchaseBody, itemName: value })

        if (value) {
            const datas = { type: "ItemDetailsLoad", ItemCode: value, PoNo: PONumber }
            axios.post(BASE_URL + '/PurchaseEntryApi', datas)
                .then(response => {
                    setPurchaseBody(prevState => ({
                        ...prevState,
                        GST: response.data.message.GST,
                        price: response.data.message.Price,
                        MRP: response.data.message.MRP,
                        quantity: response.data.message.Qunatity,
                    }));
                    setUOMandBoxQTY(prevState => ({
                        ...prevState,
                        UOM: response.data?.message?.UOM ?? null,
                        BoxQty: response.data?.message?.BOXQTY ?? null,
                        ItemStock: response.data?.message?.ItemStock ?? null,
                    }));
                    setPOItemDetails(prevState => ({
                        ...prevState,
                        OrderQTY: response.data.message.OrderQTY,
                        ReceivedQTY: response.data.message.ReceivedQTY,
                        BalanceQTY: response.data.message.BalanceQTY,
                    }))

                    setItemType(response.data.message.ItemType);
                }).catch(error => {
                    AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
                }).finally(() => {
                    setSpinning(false);
                });
        } else {
            setSpinning(false);
            setPOItemDetails({ OrderQTY: 0, ReceivedQTY: 0, BalanceQTY: 0 });
        }
    }

    const handleAddClick = () => {

        if (!PurchaseBody.itemName || !PurchaseBody.quantity) {
            AlertMsg("warning", "Fill All Fields Before Add Button Click.!", 1);
            return false;
        } else if (!PurchaseBody.price) {
            AlertMsg("info", "Price not updated for this item.!", 2);
            return false;
        }

        const itemName = PurchaseBody.itemName;
        const splitItemName = itemName.split("^");

        const existingItemIndex = rows.findIndex(row => row.itemCode === splitItemName[0]);
        if (existingItemIndex !== -1) {
            setHighlightedRowIndex(existingItemIndex);
            rowRefs.current[existingItemIndex]?.scrollIntoView({ behavior: "smooth", block: "center" });
            setTimeout(() => setHighlightedRowIndex(null), 2000);
            // setItemDetails({ Item: null, QTY: null, Price: null, discount: null, GST: null });
            AlertMsg("warning", "This item is already added.!", 1);
            return false;
        }

        const discount_percentage = PurchaseBody.discount ? parseFloat(PurchaseBody.discount) : 0;
        const GST_percentage = PurchaseBody.GST ? parseFloat(PurchaseBody.GST) : 0;
        const discount_val = (PurchaseBody.quantity * PurchaseBody.price) * (discount_percentage / 100);

        // // excluding GST
        // const GST_val = ((PurchaseBody.quantity * PurchaseBody.price) * GST_percentage) / 100;
        // const total_val1 = (PurchaseBody.quantity * PurchaseBody.price) - discount_val;
        // const total_val = total_val1 + GST_val;

        // including GST
        // const GST_val_Cal = (PurchaseBody.quantity * PurchaseBody.price) / (1 + GST_percentage / 100);
        // const GST_val = (PurchaseBody.quantity * PurchaseBody.price) - GST_val_Cal;
        // const total_val = (PurchaseBody.quantity * PurchaseBody.price);

        let GST_val = 0;
        let total_val = 0;
        const basePrice = (PurchaseBody.quantity * PurchaseBody.price);

        if (gstType === 'Includes') {
            const GST_val_Cal = basePrice / (1 + GST_percentage / 100);
            GST_val = basePrice - GST_val_Cal;
            total_val = basePrice - discount_val;
        } else {
            GST_val = (basePrice * GST_percentage) / 100;
            total_val = (basePrice - discount_val) + GST_val;
        }


        const FinalTotal = parseFloat((BillTotal + total_val).toFixed(2));
        setBillTotal(FinalTotal);

        if (CreditLimit.Limit <= (CreditLimit.PendingAmount + FinalTotal) && PurchaseHeader.Name) {
            AlertMsg("warning", "This Supplier Credit Limit is Reached.!!", 3);
        }

        const newRow = {
            itemCode: splitItemName[0],
            itemName: splitItemName[1],
            quantity: PurchaseBody.quantity || 0,
            MRP: PurchaseBody.MRP || 0,
            BatchNo: PurchaseBody.BatchNo || "-",
            SerialNo: PurchaseBody.SerialNo || "-",
            price: PurchaseBody.price || 0,
            discount_val: discount_val || 0,
            discount_per: discount_percentage || 0,
            GST_per: GST_percentage || 0,
            GST_val: GST_val || 0,
            Total: total_val
        };
        setRows([...rows, newRow]);
        AlertMsg("success", "Added.!", 1);
        setPurchaseBody((prevState) => ({ ...prevState, itemName: null, quantity: 0, price: 0, discount: 0, MRP: 0, BatchNo: null, SerialNo: null }));
    };

    const handleRemoveClick = (index) => {
        const updatedRows = rows.filter((row, i) => i !== index);
        setRows(updatedRows);

        const newBillTotal = updatedRows.reduce((acc, row) => acc + row.Total, 0);
        setBillTotal(newBillTotal);

        if (updatedRows.length === 0) {
            setRoundOf(0);
            setRoundOfSig('+');
            setLastRoundOf(0.00);
            setOverAllDiscount(0);
            setLastOverAllDiscount(0);
            setAdditionalCharge(0);
            setLastAdditionalCharge(0);
            setCoolyAmt(0);
            setLastCoolyAmt(0);
            setTCSAmt(0);
            setLastTCSAmt(0);
            setPackingAmt(0);
            setLastPackingAmt(0);
            setFreightAmt(0);
            setLastFreightAmt(0);
            setInsuranceAmt(0);
            setLastInsuranceAmt(0);
        }
    };

    const AlertMsg = (type, msg, duration) => {
        messageApi.open({
            type: type,
            content: msg,
            duration: duration,
        });
    };

    const handleOverAllDiscountChange = (e) => {
        const input = e.target.value;
        const numbersOnly = input.replace(/[^0-9.]/g, '');
        const truncatedInput = numbersOnly.slice(0, 10);

        if (numbersOnly.length > 10) {
            AlertMsg('warning', 'The input will only allow values up to 10 characters.', 1);
        }

        const currentValue = (parseFloat(truncatedInput || 0.00) || 0);
        setBillTotal(BillTotal + Number(lastOverAllDiscount) - Number(currentValue));
        setOverAllDiscount(truncatedInput);
        setLastOverAllDiscount(currentValue);
    };

    const handleAdditionalChargeChange = (e) => {
        const input = e.target.value;
        const numbersOnly = input.replace(/[^0-9.]/g, '');
        const truncatedInput = numbersOnly.slice(0, 10);

        if (numbersOnly.length > 10) {
            AlertMsg('warning', 'The input will only allow values up to 10 characters.', 1);
        }

        const currentValue = parseFloat(truncatedInput || 0.00, 10);
        setBillTotal(BillTotal - Number(lastAdditionalCharge) + Number(currentValue));
        setAdditionalCharge(truncatedInput);
        setLastAdditionalCharge(currentValue);
    };

    const handleCoolyChange = (e) => {
        const input = e.target.value;
        const numbersOnly = input.replace(/[^0-9.]/g, '');
        const truncatedInput = numbersOnly.slice(0, 10);

        if (numbersOnly.length > 10) {
            AlertMsg('warning', 'The input will only allow values up to 10 characters.', 1);
        }

        const currentValue = parseFloat(truncatedInput || 0.00, 10);
        setBillTotal(BillTotal - Number(lastCoolyAmt) + Number(currentValue));
        setCoolyAmt(truncatedInput);
        setLastCoolyAmt(currentValue);
    };

    const handleTCSChange = (e) => {
        const input = e.target.value;
        const numbersOnly = input.replace(/[^0-9.]/g, '');
        const truncatedInput = numbersOnly.slice(0, 10);

        if (numbersOnly.length > 10) {
            AlertMsg('warning', 'The input will only allow values up to 10 characters.', 1);
        }

        const currentValue = parseFloat(truncatedInput || 0.00, 10);
        setBillTotal(BillTotal - Number(lastTCSAmt) + Number(currentValue));
        setTCSAmt(truncatedInput);
        setLastTCSAmt(currentValue);
    };

    const handlePackingChange = (e) => {
        const input = e.target.value;
        const numbersOnly = input.replace(/[^0-9.]/g, '');
        const truncatedInput = numbersOnly.slice(0, 10);

        if (numbersOnly.length > 10) {
            AlertMsg('warning', 'The input will only allow values up to 10 characters.', 1);
        }

        const currentValue = parseFloat(truncatedInput || 0.00, 10);
        setBillTotal(BillTotal - Number(lastPackingAmt) + Number(currentValue));
        setPackingAmt(truncatedInput);
        setLastPackingAmt(currentValue);
    };

    const handleFreightChange = (e) => {
        const input = e.target.value;
        const numbersOnly = input.replace(/[^0-9.]/g, '');
        const truncatedInput = numbersOnly.slice(0, 10);

        if (numbersOnly.length > 10) {
            AlertMsg('warning', 'The input will only allow values up to 10 characters.', 1);
        }

        const currentValue = parseFloat(truncatedInput || 0.00, 10);
        setBillTotal(BillTotal - Number(lastFreightAmt) + Number(currentValue));
        setFreightAmt(truncatedInput);
        setLastFreightAmt(currentValue);
    };

    const handleInsuranceChange = (e) => {
        const input = e.target.value;
        const numbersOnly = input.replace(/[^0-9.]/g, '');
        const truncatedInput = numbersOnly.slice(0, 10);

        if (numbersOnly.length > 10) {
            AlertMsg('warning', 'The input will only allow values up to 10 characters.', 1);
        }

        const currentValue = parseFloat(truncatedInput || 0.00, 10);
        setBillTotal(BillTotal - Number(lastInsuranceAmt) + Number(currentValue));
        setInsuranceAmt(truncatedInput);
        setLastInsuranceAmt(currentValue);
    };

    const handleRoundOfChange = (e) => {
        let input = e.target.value;

        if (input.startsWith('.')) {
            input = '0' + input;
        }
        const numbersOnly = input.replace(/[^0-9.]/g, '');
        const truncatedInput = numbersOnly.slice(0, 10);

        if (numbersOnly.length > 10) {
            AlertMsg('warning', 'The input will only allow values up to 10 characters.', 1);
        }

        const currentValue = parseFloat(truncatedInput || 0.00, 10);

        let newTotal = BillTotal;
        if (RoundOfSig === '+') {
            newTotal = BillTotal - (parseFloat(lastRoundOf || 0.00) || 0) + Number(currentValue);
        } else {
            newTotal = BillTotal + (parseFloat(lastRoundOf || 0.00) || 0) - Number(currentValue);
        }

        setBillTotal(newTotal);
        setRoundOf(truncatedInput);
        setLastRoundOf(currentValue);
    };

    const handleRoundOfSignChange = (value) => {
        setRoundOfSig(value);

        const currentRoundOf = parseFloat(RoundOf || 0.00);
        let newTotal = BillTotal;
        if (value === '+') {
            newTotal = BillTotal + (currentRoundOf + (parseFloat(lastRoundOf || 0.00) || 0));
        } else {
            newTotal = BillTotal - (currentRoundOf + (parseFloat(lastRoundOf || 0.00) || 0));
        }

        setBillTotal(newTotal);
    };

    const PaymentTypeChange = (value) => {

        if (CreditLimit.Limit <= (CreditLimit.PendingAmount + BillTotal) && value === 'Credit' && CreditLimit.Limit !== "0") {
            AlertMsg("warning", "This Supplier Credit Limit is Reached.!!", 3);
        }

        if (value === "Bank") {
            setSpinning(true);
            const datas = { type: "BankList" }
            axios.post(BASE_URL + '/CommonApi', datas)
                .then(response => {
                    setBankList(response.data.message);
                }).catch(error => {
                    AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
                }).finally(() => {
                    setSpinning(false);
                });
        }
    }

    const SubmitBTNClick = () => {
        setSpinning(true);

        if (!PurchaseHeader.Name) {
            AlertMsg("info", "Select The Name.!", 3);
            nameRef.current?.focus();
            setSpinning(false);
            return false;
        } else if (!PurchaseHeader.MobileNo) {
            AlertMsg("info", "Enter The Mobile No.!", 3);
            mobileRef.current?.focus();
            setSpinning(false);
            return false;
        } else if (!PurchaseHeader.PurchaseDate) {
            AlertMsg("info", "Select The Purchase Date.!", 3);
            purchaseDateRef.current?.focus();
            setSpinning(false);
            return false;
        } else if (!PurchaseHeader.PurchaseStatus) {
            AlertMsg("info", "Select The Purchase Status.!", 3);
            purchaseStatusRef.current?.focus();
            setSpinning(false);
            return false;
        } else if (!PurchaseHeader.Location) {
            AlertMsg("info", "Select The Location.!", 3);
            locationRef.current?.focus();
            setSpinning(false);
            return false;
        } else if (!PurchaseHeader.RefInvDate) {
            AlertMsg("info", "Select The Reference Date.!", 3);
            refInvDateRef.current?.focus();
            setSpinning(false);
            return false;
        } else if (!PurchaseHeader.RefInvNo) {
            AlertMsg("info", "Select The Reference No.!", 3);
            refInvNoRef.current?.focus();
            setSpinning(false);
            return false;
        } else if (rows.length == 0) {
            AlertMsg("info", "Add Minimum One Before Submit Button Click.!!", 2);
            setSpinning(false);
            return false;
        } else if (!paymentRows) {
            AlertMsg("warning", "Payment Type is Required.!", 1);
            setSpinning(false);
            return false;
        } else if (totalEnteredAmount !== BillTotal) {
            AlertMsg("info", `Total entered amount ₹${totalEnteredAmount} does not match Bill Total ₹${BillTotal}`, 3);
            setSpinning(false);
            return false;
        }

        const formData = new FormData();
        UploadInvoiceImg.forEach((file) => {
            formData.append('InvoiceImg', file);
        });
        formData.append('Name', PurchaseHeader.Name);
        formData.append('MobileNo', PurchaseHeader.MobileNo);
        formData.append('GSTNo', PurchaseHeader.GSTNo);
        formData.append('Address', PurchaseHeader.Address);
        formData.append('RefInvDate', PurchaseHeader.RefInvDate);
        formData.append('RefInvNo', PurchaseHeader.RefInvNo);
        formData.append('PurchaseDate', PurchaseHeader.PurchaseDate);
        formData.append('PONumber', PurchaseHeader.PONumber);
        formData.append('PurchaseStatus', PurchaseHeader.PurchaseStatus);
        formData.append('PurchaseType', PurchaseHeader.PurchaseType);
        formData.append('Location', PurchaseHeader.Location);
        const serializedRows = JSON.stringify(rows);
        formData.append('TableRows', serializedRows);
        formData.append('RoundOf', RoundOf);
        formData.append('RoundOfSig', RoundOfSig);
        formData.append('OverAllDiscount', OverAllDiscount);
        formData.append('AdditionalCharge', AdditionalCharge);

        formData.append('CoolyAmt', CoolyAmt);
        formData.append('TCSAmt', TCSAmt);
        formData.append('PackingAmt', PackingAmt);
        formData.append('FreightAmt', FreightAmt);
        formData.append('InsuranceAmt', InsuranceAmt);

        formData.append('BillTotal', BillTotal);
        formData.append('LoginUserName', Name);
        const payment = JSON.stringify(paymentRows);
        formData.append('PaymentDetails', payment);
        // formData.append('PaymentType', PaymentType.PaymentType);
        // formData.append('ChequeNo', PaymentType.ChequeNo);
        // formData.append('ChequeDate', PaymentType.ChequeDate);
        // formData.append('BankName', PaymentType.BankName);
        // formData.append('TransactionID', PaymentType.TransactionID);
        // formData.append('CreditDays', PaymentType.CreditDays);
        formData.append('type', 'PurchaseEntrySubmit');

        axios.post(BASE_URL + '/PurchaseEntryApi', formData)
            .then(response => {
                setPurchaseHeader({ Name: null, MobileNo: null, GSTNo: null, Address: null, RefInvDate: null, RefInvNo: null, PurchaseDate: null, PONumber: null, PurchaseStatus: "Completed", PurchaseType: "PlannedPurchase", Location: UserLocation });
                // setPurchaseBody({ itemName: null, quantity: null, price: null, discount: null });
                setPurchaseBody({ itemName: null, quantity: 0, price: 0, MRP: 0, discount: 0, GST: null, BatchNo: null, SerialNo: null });
                setRows([]);
                setBillTotal(0.00);
                setRoundOf(0);
                setRoundOfSig('+');
                setLastRoundOf(0.00);
                setOverAllDiscount(0);
                setLastOverAllDiscount(0);
                setAdditionalCharge(0);
                setLastAdditionalCharge(0);
                setCoolyAmt(0);
                setLastCoolyAmt(0);
                setTCSAmt(0);
                setLastTCSAmt(0);
                setPackingAmt(0);
                setLastPackingAmt(0);
                setFreightAmt(0);
                setLastFreightAmt(0);
                setInsuranceAmt(0);
                setLastInsuranceAmt(0);
                AlertMsg('success', 'Data Added Successfully.!', 2);

                const currentReOrderCount = response.data.message || 0;
                localStorage.setItem('ReOrderList', currentReOrderCount);

                navigate('/PurchaseOrder')
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    }

    const handleKeyDown = (e, nextRef, prevRef, isButton) => {
        if (isButton) {
            if (e.key === 'ArrowRight' && nextRef) {
                e.preventDefault();
                nextRef.current?.focus();
            } else if (e.key === 'ArrowLeft' && prevRef) {
                e.preventDefault();
                prevRef.current?.focus();
            }
        } else {
            if (e.key === 'Enter' && !e.shiftKey && nextRef) {
                e.preventDefault();
                nextRef.current?.focus();
            } else if (e.key === 'Enter' && e.shiftKey && prevRef) {
                e.preventDefault();
                prevRef.current?.focus();
            }
        }
    };

    const handlePriceChange = (index, newPrice) => {
        const updatedRows = rows.map((row, i) => {
            if (i === index) {
                const newTotal = row.quantity * newPrice + row.GST_val - row.discount_val;
                return { ...row, price: newPrice, Total: newTotal };
            }
            return row;
        });

        setRows(updatedRows);
        setBillTotal(updatedRows.reduce((acc, row) => acc + row.Total, 0));
    };

    return (
        <>
            {contextHolder}
            <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={spinning} >
                <CircularProgress color="inherit" />
            </Backdrop>
            <div className="m-4">
                <Divider style={{ borderColor: '#1677ff' }}>
                    <b style={{ fontSize: '12px' }}>
                        <h6><b>Purchase Entry</b></h6>
                    </b>
                </Divider>
                <div className='row mt-3'>
                    <div className="col-md-3 mt-2">
                        {!PONumber ? (
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Text>Name <b className="text-danger"> *</b></Text>
                                <div>
                                    <Text onClick={ItemSupplierDataLoad}>
                                        <Tooltip title="Reload Supplier List" color={"blue"}>
                                            <b style={{ color: '#1677ff', fontSize: '12px', fontWeight: 'bold' }}><ReloadOutlined /> Reload </b>
                                        </Tooltip>
                                    </Text>
                                    &emsp;&nbsp;
                                    <Text onClick={() => setIsSupplierModalOpen(true)}>
                                        <Tooltip title="Add New Supplier" color={"blue"}>
                                            <b style={{ color: '#1677ff', fontSize: '12px', fontWeight: 'bold' }}><PlusOutlined /> Add </b>
                                        </Tooltip>
                                    </Text>
                                    &emsp;
                                </div>
                            </div>
                        ) : (
                            <Text>Name <b className="text-danger"> *</b></Text>
                        )}
                        <Select
                            style={{ width: '100%' }}
                            placeholder="Name"
                            showSearch
                            optionFilterProp="label"
                            value={PurchaseHeader.Name}
                            onChange={SupplierChange}
                            onSearch={(value) => setPurchaseHeader({ ...PurchaseHeader, Name: value })}
                            allowClear='true'
                            required
                            disabled={PONumber ? true : false}
                            ref={nameRef}
                            onKeyDown={(e) => handleKeyDown(e, mobileRef, null, false)}
                        >
                            {SupplierListData && SupplierListData.length > 0 ? (
                                SupplierListData.map((row) => (
                                    <Option key={row.Value} value={row.Value} label={row.Label}>
                                        {row.Label}
                                    </Option>
                                ))
                            ) : (
                                <></>
                            )}
                        </Select>
                    </div>
                    <div className="col-md-3 mt-2">
                        <Text>Mobile No <b className="text-danger"> *</b></Text>
                        <Input
                            placeholder="Mobile No"
                            value={PurchaseHeader.MobileNo}
                            onChange={(e) => {
                                const input = e.target.value;
                                const numbersOnly = input.replace(/\D/g, '');
                                const truncatedInput = numbersOnly.slice(0, 10);
                                if (numbersOnly.length > 10) {
                                    AlertMsg('warning', 'The input will only allow values up to 10 characters.', 1);
                                }
                                setPurchaseHeader({ ...PurchaseHeader, MobileNo: truncatedInput })
                            }}
                            allowClear='true'
                            disabled={PONumber ? true : false}
                            ref={mobileRef}
                            onKeyDown={(e) => handleKeyDown(e, refInvDateRef, nameRef, false)}
                        />
                    </div>
                    <div className="col-md-3 mt-2">
                        <Text>GST No <b className="text-danger"> *</b></Text>
                        <Input
                            placeholder="GST No"
                            value={PurchaseHeader.GSTNo}
                            onChange={(e) => {
                                const input = e.target.value.toUpperCase();
                                const truncatedInput = input.slice(0, 15);
                                if (input.length > 15) {
                                    AlertMsg('warning', 'The input will only allow values up to 15 characters.', 1);
                                }
                                setPurchaseHeader({ ...PurchaseHeader, GSTNo: truncatedInput })
                            }}
                            disabled
                            allowClear='true'
                        />
                    </div>
                    <div className="col-md-3 mt-2">
                        <Text>Address</Text>
                        <TextArea
                            rows={1}
                            placeholder="Address"
                            value={PurchaseHeader.Address}
                            onChange={(e) => setPurchaseHeader({ ...PurchaseHeader, Address: e.target.value })}
                            allowClear='true'
                            disabled
                        />
                    </div>
                    <div className="col-md-3 mt-2">
                        <Text>Reference Invoice Date <b className="text-danger"> *</b></Text>
                        <DatePicker
                            style={{ width: '100%' }}
                            placeholder="Reference Invoice Date"
                            value={PurchaseHeader.RefInvDate ? moment(PurchaseHeader.RefInvDate).startOf('day') : null}
                            onChange={(date) => setPurchaseHeader({ ...PurchaseHeader, RefInvDate: date ? date.format('YYYY-MM-DD') : null })}
                            allowClear='true'
                            ref={refInvDateRef}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    const currentDate = moment().format('YYYY-MM-DD');
                                    setPurchaseHeader({ ...PurchaseHeader, RefInvDate: currentDate });
                                    refInvNoRef.current?.focus();
                                } else {
                                    if (PONumber) {
                                        handleKeyDown(e, refInvNoRef, null, false);
                                    } else {
                                        handleKeyDown(e, refInvNoRef, mobileRef, false);
                                    }
                                }
                            }}
                        />
                    </div>
                    <div className="col-md-3 mt-2">
                        <Text>Reference Invoice No  <b className="text-danger"> *</b></Text>
                        <Input
                            placeholder="Reference Invoice No"
                            value={PurchaseHeader.RefInvNo}
                            onChange={(e) => setPurchaseHeader({ ...PurchaseHeader, RefInvNo: e.target.value.toUpperCase() })}
                            allowClear='true'
                            ref={refInvNoRef}
                            onKeyDown={(e) => handleKeyDown(e, purchaseDateRef, refInvDateRef, false)}
                        />
                    </div>
                    <div className="col-md-3 mt-2">
                        <Text>Purchase Date <b className="text-danger"> *</b></Text>
                        <DatePicker
                            style={{ width: '100%' }}
                            placeholder="Purchase Date"
                            value={PurchaseHeader.PurchaseDate ? moment(PurchaseHeader.PurchaseDate).startOf('day') : null}
                            onChange={(date) => setPurchaseHeader({ ...PurchaseHeader, PurchaseDate: date ? date.format('YYYY-MM-DD') : null })}
                            allowClear='true'
                            ref={purchaseDateRef}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    const currentDate = moment().format('YYYY-MM-DD');
                                    setPurchaseHeader({ ...PurchaseHeader, PurchaseDate: currentDate });
                                    if (PONumber) {
                                        locationRef.current?.focus();
                                    } else {
                                        poNumberRef.current?.focus();
                                    }
                                } else {
                                    if (PONumber) {
                                        handleKeyDown(e, locationRef, refInvNoRef, false);
                                    } else {
                                        handleKeyDown(e, poNumberRef, refInvNoRef, false);
                                    }
                                }
                            }}
                        />
                    </div>
                    <div className="col-md-3 mt-2">
                        <Text>PO Number </Text>
                        <Input
                            placeholder="PO Number"
                            value={PurchaseHeader.PONumber}
                            onChange={(e) => setPurchaseHeader({ ...PurchaseHeader, PONumber: e.target.value.toUpperCase() })}
                            allowClear='true'
                            disabled={PONumber ? true : false}
                            ref={poNumberRef}
                            onKeyDown={(e) => handleKeyDown(e, purchaseStatusRef, purchaseDateRef, false)}
                        />
                    </div>
                    <div className="col-md-3 mt-2">
                        <Text>Purchase Status <b className="text-danger"> *</b></Text>
                        <Select
                            style={{ width: '100%' }}
                            placeholder="Purchase Status"
                            showSearch
                            optionFilterProp="label"
                            value={PurchaseHeader.PurchaseStatus}
                            onChange={(value) => setPurchaseHeader({ ...PurchaseHeader, PurchaseStatus: value })}
                            onSearch={(value) => setPurchaseHeader({ ...PurchaseHeader, PurchaseStatus: value })}
                            allowClear='true'
                            options={[
                                { value: 'Pending', label: 'Pending' },
                                { value: 'Completed', label: 'Completed' },
                                { value: 'OnHold', label: 'On Hold' },
                                { value: 'Canceled', label: 'Canceled' },
                            ]}
                            disabled={PONumber ? true : false}
                            ref={purchaseStatusRef}
                            onKeyDown={(e) => handleKeyDown(e, purchaseTypeRef, poNumberRef, false)}
                        />
                    </div>
                    <div className="col-md-3 mt-2">
                        <Text>Purchase Type <b className="text-danger"> *</b></Text>
                        <Select
                            style={{ width: '100%' }}
                            placeholder="Purchase Type"
                            showSearch
                            optionFilterProp="label"
                            value={PurchaseHeader.PurchaseType}
                            onChange={(value) => setPurchaseHeader({ ...PurchaseHeader, PurchaseType: value })}
                            onSearch={(value) => setPurchaseHeader({ ...PurchaseHeader, PurchaseType: value })}
                            allowClear='true'
                            options={[
                                { value: 'PlannedPurchase', label: 'Planned Purchase' },
                                { value: 'RoutinePurchase', label: 'Routine Purchase' },
                                { value: 'EmergencyPurchase', label: 'Emergency Purchase' },
                            ]}
                            disabled={PONumber ? true : false}
                            ref={purchaseTypeRef}
                            onKeyDown={(e) => handleKeyDown(e, locationRef, purchaseStatusRef, false)}
                        />
                    </div>
                    <div className="col-md-3 mt-2">
                        <Text>Location <b className="text-danger"> *</b></Text>
                        <Select
                            style={{ width: '100%' }}
                            placeholder="Location"
                            showSearch
                            optionFilterProp="label"
                            value={PurchaseHeader.Location}
                            onChange={(value) => setPurchaseHeader({ ...PurchaseHeader, Location: value })}
                            onSearch={(value) => setPurchaseHeader({ ...PurchaseHeader, Location: value })}
                            allowClear='true'
                            required
                            ref={locationRef}
                            onKeyDown={(e) => {
                                if (PONumber) {
                                    handleKeyDown(e, ItemRef, locationRef, false);
                                } else {
                                    handleKeyDown(e, ItemRef, purchaseDateRef, false)
                                }
                            }}
                        >
                            {LocationListData && LocationListData.length > 0 ? (
                                LocationListData.map((row) => (
                                    <Option key={row.Value} value={row.Value} label={row.Label}>
                                        {row.Label}
                                    </Option>
                                ))
                            ) : (
                                <></>
                            )}
                        </Select>
                    </div>
                </div>
                <Divider style={{ borderColor: '#1677ff', }} ><b style={{ fontSize: '12px' }}>Item Details</b></Divider>
                <div className='row mt-3'>
                    <div className="col-md-4">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Text>Item Name <b className="text-danger"> *</b></Text>
                            <div>
                                {UOMandBoxQTY.UOM != null && (
                                    <>
                                        <b style={{ fontSize: '12px' }}>UOM: </b>
                                        <span style={{ color: '#1677ff', fontSize: '12px', fontWeight: 'bold' }}>{UOMandBoxQTY.UOM}</span>
                                    </>
                                )}
                                {UOMandBoxQTY.BoxQty != null && " | "}
                                {UOMandBoxQTY.BoxQty != null && (
                                    <>
                                        <b style={{ fontSize: '12px' }}>Box Qty: </b>
                                        <span style={{ color: '#1677ff', fontSize: '12px', fontWeight: 'bold' }}>{UOMandBoxQTY.BoxQty}</span>
                                    </>
                                )}
                                {UOMandBoxQTY.ItemStock != null && " | "}
                                {UOMandBoxQTY.ItemStock != null && (
                                    <>
                                        <b style={{ fontSize: '12px' }}>Stock: </b>
                                        <span style={{ color: '#1677ff', fontSize: '12px', fontWeight: 'bold' }}>{UOMandBoxQTY.ItemStock}</span>
                                    </>
                                )}
                            </div>
                            {/* <div>
                                <Text onClick={ItemListDataLoad}>
                                    <Tooltip title="Reload Item List" color={"blue"}>
                                        <b style={{ color: '#1677ff', fontSize: '12px', fontWeight: 'bold' }}><ReloadOutlined /> Reload </b>
                                    </Tooltip>
                                </Text>
                                &emsp;&nbsp;
                                <Text onClick={() => setIsItemModalOpen(true)}>
                                    <Tooltip title="Add New Item" color={"blue"}>
                                        <b style={{ color: '#1677ff', fontSize: '12px', fontWeight: 'bold' }}><PlusOutlined /> Add </b>
                                    </Tooltip>
                                </Text>
                                &emsp;
                            </div> */}

                            {PONumber && (
                                <>
                                    <Text>PO Order QTY:
                                        <Tooltip
                                            placement="leftBottom"
                                            color={"blue"}
                                            title={
                                                <>
                                                    <div style={{ fontSize: '12px', lineHeight: '1.5' }}>
                                                        <b>Order Quantity:</b> {POItemDetails.OrderQTY || 0}<br />
                                                        <b>Pending Quantity:</b> {POItemDetails.ReceivedQTY || 0}<br />
                                                        <b>Received Quantity:</b> {POItemDetails.BalanceQTY || 0}
                                                    </div>
                                                </>
                                            }
                                        >
                                            <ErrorIcon style={{ color: '#1677ff', fontSize: '17px', cursor: 'pointer' }} />
                                        </Tooltip>
                                    </Text>
                                </>
                            )}
                        </div>
                        <Select
                            style={{ width: '100%' }}
                            placeholder="Item Name"
                            showSearch
                            optionFilterProp="label"
                            value={PurchaseBody.itemName}
                            onChange={ItemChange}
                            onSearch={(value) => setPurchaseBody({ ...PurchaseBody, itemName: value })}
                            allowClear='true'
                            required
                            ref={ItemRef}
                            onKeyDown={(e) => handleKeyDown(e, QtyRef, locationRef, false)}
                        >
                            {ItemListData && ItemListData.length > 0 ? (
                                ItemListData.sort((a, b) => a.Label.localeCompare(b.Label)).map((row) => (
                                    <Option key={row.Value} value={row.Value + "^" + row.Label} label={row.Label}>
                                        {row.Label}
                                    </Option>
                                ))
                            ) : (
                                <></>
                            )}
                        </Select>
                        <span>{ }</span>
                    </div>
                    {ItemType === "batchwise" && (
                        <>
                            <div className="col-md-12">
                                <Text>Batch Number <b className="text-danger"> *</b></Text>
                                <Input
                                    style={{ width: '100%' }}
                                    placeholder="Batch Number"
                                    value={PurchaseBody.BatchNo}
                                    onChange={(e) => {
                                        const input = e.target.value.toUpperCase();
                                        const numbersOnly = input.replace(/\D/g, '');
                                        const truncatedInput = numbersOnly.slice(0, 10);
                                        if (numbersOnly.length > 10) {
                                            AlertMsg('warning', 'The input will only allow values up to 10 characters.', 1);
                                        }
                                        setPurchaseBody({ ...PurchaseBody, BatchNo: truncatedInput });
                                    }}
                                    allowClear='true'
                                />
                            </div>
                        </>
                    )}
                    {ItemType === "serialnowise" && (
                        <>
                            <div className="col-md-12">
                                <Text>Serial No <b className="text-danger"> *</b></Text>
                                <Input
                                    style={{ width: '100%' }}
                                    placeholder="Serial No"
                                    value={PurchaseBody.SerialNo}
                                    onChange={(e) => {
                                        const input = e.target.value.toUpperCase();
                                        const numbersOnly = input.replace(/\D/g, '');
                                        const truncatedInput = numbersOnly.slice(0, 10);
                                        if (numbersOnly.length > 10) {
                                            AlertMsg('warning', 'The input will only allow values up to 10 characters.', 1);
                                        }
                                        setPurchaseBody({ ...PurchaseBody, SerialNo: truncatedInput });
                                    }}
                                    allowClear='true'
                                />
                            </div>
                        </>
                    )}
                    <div className="col-md-3">
                        <Text>Quantity <b className="text-danger"> *</b></Text>
                        <Input
                            style={{ width: '100%' }}
                            placeholder="Quantity"
                            value={PurchaseBody.quantity}
                            onChange={(e) => {
                                const input = e.target.value.toUpperCase();
                                // const numbersOnly = input.replace(/\D/g, '');
                                let numbersOnly = input.replace(/[^0-9.]/g, '');
                                const truncatedInput = numbersOnly.slice(0, 10);
                                if (numbersOnly.length > 10) {
                                    AlertMsg('warning', 'The input will only allow values up to 10 characters.', 1);
                                }
                                setPurchaseBody((prev) => ({
                                    ...prev,
                                    quantity: ItemType === "serialnowise" ? 1 : truncatedInput,
                                }));

                                // setPurchaseBody({ ...PurchaseBody, quantity: truncatedInput });
                            }}
                            allowClear='true'
                            ref={QtyRef}
                            onKeyDown={(e) => handleKeyDown(e, DiscountRef, ItemRef, false)}
                        />
                    </div>
                    {/* <div className="col-md-3">
                        <Text>Price <b className="text-danger"> *</b></Text>
                        <Input
                            style={{ width: '100%' }}
                            placeholder="Price"
                            value={PurchaseBody.price}
                            onChange={(e) => {
                                const input = e.target.value.toUpperCase();
                                const numbersOnly = input.replace(/[^0-9.]/g, '');
                                const truncatedInput = numbersOnly.slice(0, 10);
                                const numericValue = parseInt(truncatedInput, 10);
                                if (numbersOnly.length > 10) {
                                    AlertMsg('warning', 'The input will only allow values up to 10 characters.', 1);
                                }
                                setPurchaseBody({ ...PurchaseBody, price: truncatedInput });
                            }}
                            allowClear='true'
                        />
                    </div>
                    <div className="col-md-3">
                        <Text>MRP</Text>
                        <Input
                            style={{ width: '100%' }}
                            placeholder="MRP"
                            value={PurchaseBody.MRP || 0}
                            onChange={(e) => {
                                const input = e.target.value.toUpperCase();
                                const numbersOnly = input.replace(/[^0-9.]/g, '');
                                const truncatedInput = numbersOnly.slice(0, 10);
                                const numericValue = parseInt(truncatedInput, 10);
                                if (numbersOnly.length > 10) {
                                    AlertMsg('warning', 'The input will only allow values up to 10 characters.', 1);
                                } else if (numericValue < PurchaseBody.price) {
                                    AlertMsg('info', 'MRP is Lower Then Purchase Price.!', 1);
                                }
                                setPurchaseBody({ ...PurchaseBody, MRP: numericValue });
                            }}
                            allowClear='true'
                        />
                    </div> */}
                    <div className="col-md-3">
                        <Text>Discount</Text>
                        <Input
                            placeholder="Discount"
                            value={PurchaseBody.discount}
                            onChange={(e) => {
                                const input = e.target.value;
                                const numericInput = input.replace(/[^0-9.]/g, '');
                                const numericValue = parseInt(numericInput, 10);
                                if (numericValue > 100) {
                                    AlertMsg('warning', 'The input will only allow values from 0 to 100.', 1);
                                    setPurchaseBody({ ...PurchaseBody, discount: null });
                                    return false;
                                }
                                const truncatedInput = numericInput.slice(0, 3);
                                setPurchaseBody({ ...PurchaseBody, discount: truncatedInput });
                            }}
                            suffix={"%"}
                            allowClear='true'
                            ref={DiscountRef}
                            onKeyDown={(e) => handleKeyDown(e, AddBTnRef, QtyRef, false)}
                        />
                    </div>
                    {/* <div className="col-md-3">
                        <Text>GST</Text>
                        <Input
                            placeholder="GST"
                            value={PurchaseBody.GST}
                            onChange={(e) => {
                                const input = e.target.value;
                                const numericInput = input.replace(/[^0-9.]/g, '');
                                const numericValue = parseInt(numericInput, 10);
                                if (numericValue > 100) {
                                    AlertMsg('warning', 'The input will only allow values from 0 to 100.', 1);
                                    setPurchaseBody({ ...PurchaseBody, GST: null });
                                    return false;
                                }
                                const truncatedInput = numericInput.slice(0, 3);
                                setPurchaseBody({ ...PurchaseBody, GST: truncatedInput });
                            }}
                            suffix={"%"}
                            allowClear='true'
                            ref={GSTRef}
                            onKeyDown={(e) => handleKeyDown(e, AddBTnRef, DiscountRef, false)}
                        />
                    </div> */}
                    <div className="col-md-2">
                        <br />
                        <Button
                            type="primary"
                            block
                            onClick={handleAddClick}
                            ref={AddBTnRef}
                            onKeyDown={(e) => handleKeyDown(e, ROS_Ref, DiscountRef, true)}
                        >
                            <b>Add</b>
                        </Button>
                    </div>
                </div>
                <hr />
                <TableContainer component={Paper} sx={{ boxShadow: 1, borderRadius: 2 }} ref={tableRef}>
                    <Table sx={{ minWidth: 650, tableLayout: 'auto' }} size="small" aria-label="a dense table">
                        <TableHead>
                            <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                                <TableCell sx={{ fontWeight: 'bold', color: '#333', fontSize: '0.875rem', padding: '4px 8px' }}>Item Name</TableCell>
                                {(ItemType === "batchwise" || ItemType === "serialnowise") && (
                                    <>
                                        <TableCell align="right" sx={{ fontWeight: 'bold', color: '#333', fontSize: '0.875rem', padding: '4px 8px' }}>Batch No</TableCell>
                                        <TableCell align="right" sx={{ fontWeight: 'bold', color: '#333', fontSize: '0.875rem', padding: '4px 8px' }}>Serial No</TableCell>
                                    </>
                                )}
                                <TableCell align="center" sx={{ fontWeight: 'bold', color: '#333', fontSize: '0.875rem', padding: '4px 8px' }}>Quantity</TableCell>
                                <TableCell align="center" sx={{ fontWeight: 'bold', color: '#333', fontSize: '0.875rem', padding: '4px 8px' }}>Price</TableCell>
                                <TableCell align="center" sx={{ fontWeight: 'bold', color: '#333', fontSize: '0.875rem', padding: '4px 8px' }}>MRP</TableCell>
                                <TableCell align="center" sx={{ fontWeight: 'bold', color: '#333', fontSize: '0.875rem', padding: '4px 8px' }}>Disc(%)</TableCell>
                                <TableCell align="right" sx={{ fontWeight: 'bold', color: '#333', fontSize: '0.875rem', padding: '4px 8px' }}>Disc(value)</TableCell>
                                <TableCell align="center" sx={{ fontWeight: 'bold', color: '#333', fontSize: '0.875rem', padding: '4px 8px' }}>GST(%)</TableCell>
                                <TableCell align="right" sx={{ fontWeight: 'bold', color: '#333', fontSize: '0.875rem', padding: '4px 8px' }}>GST(value)</TableCell>
                                <TableCell align="right" sx={{ fontWeight: 'bold', color: '#333', fontSize: '0.875rem', padding: '4px 8px' }}>Total</TableCell>
                                <TableCell align="center" sx={{ fontWeight: 'bold', color: '#333', fontSize: '0.875rem', padding: '4px 8px' }}>Action</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {rows.length > 0 ? (
                                <>
                                    {rows.map((row, index) => (
                                        <TableRow
                                            ref={(el) => rowRefs.current[index] = el}
                                            key={index}
                                            // sx={{ '&:hover': { backgroundColor: '#f1f1f1' }, borderBottom: '1px solid #ddd' }}
                                            // sx={{
                                            //     "&:hover": { backgroundColor: "#f1f1f1" },
                                            //     backgroundColor: selectedRowIndex === index ? "#d1e7fd" : "inherit",
                                            // }}
                                            sx={{
                                                cursor: 'move',
                                                "&:hover": { backgroundColor: "#f1f1f1" },
                                                backgroundColor:
                                                    highlightedRowIndex === index
                                                        ? "#ffcccb"
                                                        : selectedRowIndex === index
                                                            ? "#d1e7fd"
                                                            : "inherit",
                                                transition: "background-color 0.5s ease",
                                            }}
                                        >
                                            <TableCell sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>
                                                {row.itemName}
                                            </TableCell>
                                            {(ItemType === "batchwise" || ItemType === "serialnowise") && (
                                                <>
                                                    <TableCell align="center" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>
                                                        {row.BatchNo}
                                                    </TableCell>
                                                    <TableCell align="center" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>
                                                        {row.SerialNo}
                                                    </TableCell>
                                                </>
                                            )}
                                            <TableCell align="center" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>
                                                {row.quantity}
                                            </TableCell>
                                            <TableCell align="center" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>
                                                {/* {row.price} */}
                                                {editingIndex === index ? (
                                                    <TextField
                                                        type="number"
                                                        variant="outlined"
                                                        size="small"
                                                        value={row.price}
                                                        onChange={(e) => handlePriceChange(index, parseFloat(e.target.value) || 0)}
                                                        onBlur={() => setEditingIndex(null)}
                                                        autoFocus
                                                    />
                                                ) : (
                                                    <span>
                                                        {/* {row.price} */}
                                                        {gstType === 'Includes'
                                                            ? ((row.price) / (1 + row.GST_per / 100)).toFixed(2) || 0
                                                            : row.price.toFixed(2) || 0
                                                        }
                                                    </span>
                                                )}
                                            </TableCell>
                                            <TableCell align="center" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>
                                                {row.MRP}
                                            </TableCell>
                                            <TableCell align="center" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>
                                                {row.discount_per}%
                                            </TableCell>
                                            <TableCell align="right" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>
                                                {row.discount_val.toFixed(2)}
                                            </TableCell>
                                            <TableCell align="center" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>
                                                {row.GST_per}%
                                            </TableCell>
                                            <TableCell align="right" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>
                                                {/* <input
                                                    type="number"
                                                    step="0.01"
                                                    style={{ width: '120px', textAlign: 'right' }}
                                                    value={row.GST_val || 0}
                                                    onChange={(e) => {
                                                        const newGSTVal = parseFloat(e.target.value) || 0;
                                                        const updatedRows = rows.map((r, i) => {
                                                            if (i === index) {
                                                                const newTotal = (r.price * r.quantity) + (newGSTVal) - (r.discount_val);
                                                                return { ...r, GST_val: newGSTVal, Total: newTotal };
                                                            }
                                                            return r;
                                                        });
                                                        setRows(updatedRows);
                                                        const newBillTotal = updatedRows.reduce((acc, row) => acc + row.Total, 0);
                                                        setBillTotal(newBillTotal);
                                                    }}
                                                /> */}
                                                {(row.GST_val || 0).toFixed(2)}
                                            </TableCell>
                                            <TableCell align="right" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>
                                                {row.Total.toFixed(2)}
                                            </TableCell>
                                            <TableCell align="center" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>
                                                <IconButton color="error" onClick={() => handleRemoveClick(index)} size="small">
                                                    <DeleteOutlined />
                                                </IconButton>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                    <TableRow>
                                        <TableCell colSpan={(ItemType === "batchwise" || ItemType === "serialnowise") ? (7) : (5)}>
                                            <center>Total</center>
                                        </TableCell>
                                        <TableCell align="right" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>
                                            {rows.reduce((acc, row) => acc + row.discount_val, 0).toFixed(2)}
                                        </TableCell>
                                        <TableCell align="right" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}></TableCell>
                                        <TableCell align="right" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>
                                            {rows.reduce((acc, row) => acc + row.GST_val, 0).toFixed(2)}
                                        </TableCell>
                                        <TableCell align="right" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>
                                            {rows.reduce((acc, row) => acc + row.Total, 0).toFixed(2)}
                                        </TableCell>
                                        <TableCell />
                                    </TableRow>
                                </>
                            ) : (
                                <>
                                    <TableRow>
                                        <TableCell colSpan={20}>
                                            <center>
                                                <Text type="danger">
                                                    <b>Add Item Details.!</b>
                                                </Text>
                                            </center>
                                        </TableCell>
                                    </TableRow>
                                </>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
                <Divider style={{ borderColor: '#1677ff', }} />

                <div className='row'>
                    <div className="col-md-4 mt-2">
                        <div className="row">
                            <div className=" col-md-4">
                                <Text>Round Of</Text>
                                <div style={{ display: 'flex', alignItems: 'center' }}>
                                    <Select
                                        value={RoundOfSig}
                                        style={{ width: 80, marginRight: 8 }}
                                        onChange={handleRoundOfSignChange}
                                        ref={ROS_Ref}
                                        onKeyDown={(e) => handleKeyDown(e, ROV_Ref, AddBTnRef, false)}
                                    >
                                        <option value="+">+</option>
                                        <option value="-">-</option>
                                    </Select>
                                    <Input
                                        placeholder="Round Of"
                                        allowClear
                                        style={{ flexGrow: 1 }}
                                        value={RoundOf}
                                        onChange={handleRoundOfChange}
                                        ref={ROV_Ref}
                                        onKeyDown={(e) => handleKeyDown(e, OAD_Ref, ROS_Ref, false)}
                                    />
                                </div>
                            </div>
                            <div className="col-md-4">
                                <Text>Over All Discount</Text>
                                <Input
                                    placeholder="Over All Discount"
                                    allowClear='true'
                                    value={OverAllDiscount}
                                    onChange={handleOverAllDiscountChange}
                                    ref={OAD_Ref}
                                    onKeyDown={(e) => handleKeyDown(e, ACR_Ref, ROV_Ref, false)}
                                />
                            </div>
                            <div className="col-md-4">
                                <Text>Additional Charge</Text>
                                <Input
                                    placeholder="Additional Charge"
                                    allowClear='true'
                                    value={AdditionalCharge}
                                    onChange={handleAdditionalChargeChange}
                                    ref={ACR_Ref}
                                    onKeyDown={(e) => handleKeyDown(e, Cooly_Ref, OAD_Ref, false)}
                                />
                            </div>
                        </div>
                    </div>
                    <div className="col-md-4 mt-2">
                        <div className="row">
                            <div className="col-md-4">
                                <Text>Cooly</Text>
                                <Input
                                    placeholder="Additional Charge"
                                    allowClear='true'
                                    value={CoolyAmt}
                                    onChange={handleCoolyChange}
                                    ref={Cooly_Ref}
                                    onKeyDown={(e) => handleKeyDown(e, TCS_Ref, ACR_Ref, false)}
                                />
                            </div>
                            <div className="col-md-4">
                                <Text>T.D.S</Text>
                                <Input
                                    placeholder="Additional Charge"
                                    allowClear='true'
                                    value={TCSAmt}
                                    onChange={handleTCSChange}
                                    ref={TCS_Ref}
                                    onKeyDown={(e) => handleKeyDown(e, Packing_Ref, Cooly_Ref, false)}
                                />
                            </div>
                            <div className="col-md-4">
                                <Text>Packing</Text>
                                <Input
                                    placeholder="Additional Charge"
                                    allowClear='true'
                                    value={PackingAmt}
                                    onChange={handlePackingChange}
                                    ref={Packing_Ref}
                                    onKeyDown={(e) => handleKeyDown(e, Freight_Ref, TCS_Ref, false)}
                                />
                            </div>
                        </div>
                    </div>
                    <div className="col-md-4 mt-2">
                        <div className="row">
                            <div className="col-md-4">
                                <Text>Freight</Text>
                                <Input
                                    placeholder="Additional Charge"
                                    allowClear='true'
                                    value={FreightAmt}
                                    onChange={handleFreightChange}
                                    ref={Freight_Ref}
                                    onKeyDown={(e) => handleKeyDown(e, Insurance_Ref, Packing_Ref, false)}
                                />
                            </div>
                            <div className="col-md-4">
                                <Text>Insurance</Text>
                                <Input
                                    placeholder="Additional Charge"
                                    allowClear='true'
                                    value={InsuranceAmt}
                                    onChange={handleInsuranceChange}
                                    ref={Insurance_Ref}
                                    onKeyDown={(e) => handleKeyDown(e, SubmitBtn_Ref, Freight_Ref, false)}
                                />
                            </div>
                            <div className="col-md-4">
                                <Text>Total</Text>
                                <Input
                                    placeholder="Total"
                                    allowClear='true'
                                    value={BillTotal.toFixed(2)}
                                    readOnly
                                />
                            </div>
                        </div>
                    </div>
                    <div className="col-md-12 mt-4">
                        <center>
                            <Upload {...InvoiceImg}>
                                <Button icon={<UploadOutlined />}>Upload Bill Copy</Button>
                            </Upload>
                        </center>
                    </div>
                </div>
                <Divider style={{ borderColor: '#1677ff', }} />

                <PaymentPage
                    TotalAmount={BillTotal.toFixed(2)}
                    CashBlock={Number(CashPurchaseLimit) >= 250000}
                />
                <div className='row'>
                    <div className="col-md-12 mt-2">
                        <Button
                            type="primary"
                            block
                            onClick={SubmitBTNClick}
                            ref={SubmitBtn_Ref}
                            onKeyDown={(e) => {
                                handleKeyDown(e, null, Insurance_Ref, true)
                            }}
                        >
                            <b>Submit</b>
                        </Button>
                    </div>
                </div>
            </div>
            <br /><br /><br />

            <AddSupplierModal
                isModalOpen={isModalSupplierOpen}
                setIsModalOpen={setIsSupplierModalOpen}
                onSuccess={ItemSupplierDataLoad}
            />
            <AddItemModel
                isModalOpen={isModalItemOpen}
                setIsModalOpen={setIsItemModalOpen}
                onItemAdded={ItemListDataLoad}
            />
        </>
    );
};
