import React, { useEffect, useState, useRef } from 'react';
import { useNavigate, useLocation, Link } from "react-router-dom";
import { BASE_URL } from "../../App.js";
import axios from 'axios';
import { Input, Button, message, Select, Typography, Divider, Spin, DatePicker, Tooltip, Radio, Checkbox, Splitter, Modal } from 'antd';
import { Backdrop, Table, TableBody, TableFooter, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, CircularProgress, Chip } from '@mui/material';
import { DeleteOutlined, UploadOutlined, ReloadOutlined, PlusOutlined, PlusCircleOutlined } from '@ant-design/icons';
import moment from 'moment';
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import AddCustomerModel from '../Masters/AddCustomerModal.js';
import PaymentPage from "../Includes/PaymentPage.js";
import { usePayment } from "../Includes/PaymentContext.js";
import Swal from 'sweetalert2';
import GodownPassCreate from "./GodownPassCreate.js";
import ItemRateModel from "../Includes/ItemRateModel.js"
import ShortcutModel from "../Includes/ShortcutModel.js"
import ROLModel from "../Includes/ROLModel.js";
import PaginatedDropdown from '../Includes/DynamicSelectBox.js'

import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import VisibilityIcon from '@mui/icons-material/Visibility';
import FullscreenIcon from '@mui/icons-material/Fullscreen';
import FullscreenExitIcon from '@mui/icons-material/FullscreenExit';
import { Reply, Refresh, Home } from "@mui/icons-material";
import screenfull from 'screenfull';


const { Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;

export default function Sales() {
    const navigate = useNavigate();
    const location = useLocation();
    const [messageApi, contextHolder] = message.useMessage();
    const [spinning, setSpinning] = React.useState(false);
    const [ShowLoader, setShowLoader] = React.useState(false);
    const { paymentRows, totalEnteredAmount } = usePayment();

    const [isModalGPassOpen, setIsModalGPassOpen] = useState(false);
    const [checkedItems, setCheckedItems] = useState({});
    const [selectedRowIndex, setSelectedRowIndex] = useState(null);
    const [editingIndex, setEditingIndex] = useState(null);
    const tableRef = useRef(null);

    const nameRef = useRef();
    const E_nameRef = useRef();
    const mobileRef = useRef();
    const GSTRef = useRef();
    const AddressRef = useRef();
    const BillTypeRef = useRef();
    const locationRef = useRef();
    const refNoRef = useRef();
    const productRef = useRef();
    const QtyRef = useRef();
    const DiscountRef = useRef();
    const AddBTnRef = useRef();
    const ROS_Ref = useRef();
    const ROV_Ref = useRef();
    const OAD_Ref = useRef();
    const ACR_Ref = useRef();
    const EsstimateBtn_Ref = useRef();
    const SubmitBtn_Ref = useRef();

    const [ViewAllHeaders, setViewAllHeaders] = useState(false);

    const [isModalCustomerOpen, setIsCustomerModalOpen] = useState(false);
    const [isModalItemOpen, setIsItemModalOpen] = useState(false);
    const [CashPurchaseLimit, setCashPurchaseLimit] = useState(0);
    const [BalanceAmount, setBalanceAmount] = useState(0);

    const AppBase = localStorage.getItem('Base') || '';
    const UserID = localStorage.getItem('UserID');
    const locationValue = localStorage.getItem('UserLocation');
    const gstType = localStorage.getItem('gstType');
    const gstEnabled = localStorage.getItem('gstEnabled');
    const UserLocation = Number(locationValue);

    const [UOMandBoxQTY, setUOMandBoxQTY] = useState({ UOM: null, BoxQty: null, ItemStock: null });

    const [QuotationPrintType, setQuotationPrintType] = useState('NEW');
    const [EnteredDetails, setEnteredDetails] = useState({ MobileNumber: '-', Name: 'New', NewName: '-', GSTNO: '-', Location: UserLocation, ReferenceNo: '-', Address: '-', BillType: 'CASH_BILL' });
    const [ItemDetails, setItemDetails] = useState({ Item: null, QTY: null, Price: null, discount: null, GST: null, ItemReference: null, HSNCODE: null, UOM: null, GodownPass: null });

    const [ItemType, setItemType] = useState(null);
    const [ItemStockDetails, setItemStockDetails] = useState(null);
    const [Conversion_Available, setConversion_Available] = useState(0);
    const [ItemReference, setItemReference] = useState([]);
    const [LastBillNo, setLastBillNo] = useState(0);

    const [BankList, setBankList] = useState([]);
    const [CustomersListData, setCustomersListData] = useState([]);
    const [LocationListData, setLocationListData] = useState([]);
    const [ProductListData, setProductListData] = useState([]);
    const [rows, setRows] = useState([]);
    const [BillTotal, setBillTotal] = useState(0.00);

    const [RoundOf, setRoundOf] = useState(0);
    const [RoundOfSig, setRoundOfSig] = useState('+');
    const [lastRoundOf, setLastRoundOf] = useState(0);

    const [OverAllDiscount, setOverAllDiscount] = useState(0);
    const [lastOverAllDiscount, setLastOverAllDiscount] = useState(0);

    const [AdditionalCharge, setAdditionalCharge] = useState(0);
    const [lastAdditionalCharge, setLastAdditionalCharge] = useState(0);

    const [QUOTATIONOverAllDiscount, setQUOTATIONOverAllDiscount] = useState(0);
    const [QUOTATIONAdditionalCharge, setQUOTATIONAdditionalCharge] = useState(0);
    const [QUOTATIONBillTotal, setQUOTATIONBillTotal] = useState(0);

    const [CustomerRateType, setCustomerRateType] = useState(null);
    const [DefaultRate, setDefaultRate] = useState(null);
    const [highlightedRowIndex, setHighlightedRowIndex] = useState(null);
    const rowRefs = useRef([]);
    const qtyInputRefs = useRef([]);

    const TempSalesNo = location.state && location.state.TSalesNumber;
    const PreviousBillNo = location.state && location.state.BillNo;

    const [priceMapping, setPriceMapping] = useState({});
    const [tableFocused, setTableFocused] = useState(false);
    const [ZeroStockAddedTable, setZeroStockAddedTable] = useState(false);
    const F12ValidationRef = useRef(null);

    const [SelectIsOpen, setSelectIsOpen] = useState(true);
    const isQuotation = ['QUOTATION_Cash', 'QUOTATION_Invoice'].includes(EnteredDetails.BillType);

    useEffect(() => {

        if (PreviousBillNo) {
            const data = {
                type: "SalesEditDataLoad",
                PreviousBillNo: PreviousBillNo,
            };

            axios.post(BASE_URL + "/SalesEntryApi", data)
                .then(response => {
                    const Header = response.data.message.Header[0];
                    const Trailer = response.data.message.Trailer;

                    setEnteredDetails({
                        MobileNumber: Header.MobileNo,
                        Name: Number(Header.Name) || Header.Name,
                        NewName: Header.FullName,
                        GSTNO: Header.GSTNo,
                        Location: Number(Header.Location),
                        ReferenceNo: Header.RefNo,
                        BillType: Header.BillType,
                        Address: Header.Address || '-',
                    });

                    const dataArray = Array.isArray(Trailer) ? Trailer : [Trailer];
                    dataArray.forEach((data) => {

                        const newRow = {
                            itemCode: data.ItemCode,
                            itemName: data.itemName,
                            quantity: data.Qunatity || 0,
                            HSNCODE: data.HSN || '-',
                            UOM: data.UOM || '-',
                            ItemReference: data.References || '*',
                            price: data.Price || 0,
                            PriceType: data.RateType,
                            checked: ItemDetails.GodownPass == 1 ? 1 : 0,
                            GodownPass: ItemDetails.GodownPass,
                            discount_val: data.Discount_Value || 0,
                            discount_per: data.Discount_Percentage || 0,
                            GST_per: data.IGST_percentage || 0,
                            GST_val: data.IGST_value || 0,
                            Total: data.TOTAL || 0
                        };
                        setBillTotal((prevTotal) => prevTotal + data.TOTAL);
                        setRows((prevRows) => [...prevRows, newRow]);
                    });

                    setRoundOf((prevState) => prevState + dataArray[0].RoundOff_Value);
                    setOverAllDiscount((prevState) => prevState + dataArray[0].Over_All_Discount);
                    setAdditionalCharge((prevState) => prevState + dataArray[0].Additional_Charge);

                    if (dataArray[0].RoundOff_Sign === "+") {
                        setRoundOfSig(dataArray[0].RoundOff_Sign);
                        setBillTotal((prevState) => prevState + (dataArray[0].RoundOff_Value + dataArray[0].Additional_Charge - dataArray[0].Over_All_Discount));
                    } else {
                        setRoundOfSig(dataArray[0].RoundOff_Sign);
                        setBillTotal((prevState) => prevState + dataArray[0].Additional_Charge - (dataArray[0].Over_All_Discount - dataArray[0].RoundOff_Value));
                    }

                })
                .catch(error => {
                    AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
                })
                .finally(() => {
                    setSpinning(false);
                });
        } else {
            Swal.fire({
                title: "Bill Number Not Found.!",
                icon: "info",
            });
            navigate(-1);
        }
    }, [PreviousBillNo]);

    useEffect(() => {
        if (selectedRowIndex !== null && rows[selectedRowIndex]?.itemCode) {
            const SelectedItemCode = rows[selectedRowIndex].itemCode;
            const data = { type: "SalesAddedItemDetails", ItemCode: SelectedItemCode, Location: UserLocation };

            axios.post(BASE_URL + "/SalesEntryApi", data)
                .then(response => {
                    setPriceMapping({
                        F1: response.data?.message?.Price ?? 0,
                        F2: response.data?.message?.Price2 ?? 0,
                        F3: response.data?.message?.Price3 ?? 0,
                        F4: response.data?.message?.Price4 ?? 0,
                    });
                })
                .catch(error => {
                    AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
                })
                .finally(() => {
                    setSpinning(false);
                });
        }
    }, [selectedRowIndex]);

    const updateRowPrice = (newPrice, priceType) => {
        if (selectedRowIndex === null) return;

        const updatedRows = rows.map((row, i) =>
            i === selectedRowIndex
                ? {
                    ...row,
                    price: newPrice,
                    PriceType: priceType,
                    discount_per: parseFloat(row.discount_per) || 0,
                    GST_per: parseFloat(row.GST_per) || 0,
                    discount_val: (row.quantity * newPrice * (parseFloat(row.discount_per) || 0)) / 100,
                    GST_val: (row.quantity * newPrice * (parseFloat(row.GST_per) || 0)) / 100,
                    Total:
                        row.quantity * newPrice -
                        (row.quantity * newPrice * (parseFloat(row.discount_per) || 0)) / 100 +
                        (row.quantity * newPrice * (parseFloat(row.GST_per) || 0)) / 100,
                }
                : row
        );

        setRows(updatedRows);
        setBillTotal(updatedRows.reduce((acc, row) => acc + row.Total, 0));
        setRoundOf(0);
        setOverAllDiscount(0);
        setAdditionalCharge(0);
    };

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "F6") {
                e.preventDefault();
                if (tableFocused) {
                    setSelectedRowIndex(null);
                    productRef.current?.focus();
                    setSelectIsOpen(true);
                } else if (rows.length > 0) {
                    productRef.current?.blur();
                    setSelectIsOpen(false);
                    setSelectedRowIndex(0);
                }
                setTableFocused(!tableFocused);
                setItemDetails({ ...ItemDetails, Item: null });
            } else if (e.key === "ArrowDown" && selectedRowIndex !== null) {
                e.preventDefault();
                setEditingIndex(null);
                // setSelectedRowIndex((prev) => (prev < rows.length - 1 ? prev + 1 : prev));
                setSelectedRowIndex((prev) => {
                    const newIndex = prev < rows.length - 1 ? prev + 1 : prev;
                    rowRefs.current[newIndex]?.scrollIntoView({ behavior: "smooth", block: "center" });
                    return newIndex;
                });
            } else if (e.key === "ArrowUp" && selectedRowIndex !== null) {
                e.preventDefault();
                setEditingIndex(null);
                // setSelectedRowIndex((prev) => (prev > 0 ? prev - 1 : prev));
                setSelectedRowIndex((prev) => {
                    const newIndex = prev > 0 ? prev - 1 : prev;
                    rowRefs.current[newIndex]?.scrollIntoView({ behavior: "smooth", block: "center" });
                    return newIndex;
                });
            } else if (priceMapping[e.key] !== undefined && selectedRowIndex !== null) {
                e.preventDefault();
                setEditingIndex(null);
                updateRowPrice(priceMapping[e.key], e.key);
            } else if (e.key === "F5" && selectedRowIndex !== null) {
                e.preventDefault();
                setEditingIndex(selectedRowIndex);
            } else if (e.key === "F7" && selectedRowIndex !== null) {
                e.preventDefault();
                qtyInputRefs.current[selectedRowIndex]?.focus();
            } else if (e.key === "F11") {

                Swal.fire({
                    title: "Do you want Create Estimate Or Quotation.?",
                    showCancelButton: true,
                    confirmButtonText: "Create",
                }).then((result) => {
                    if (result.isConfirmed) {
                        // Swal.fire("Saved!", "", "success");
                        // generatePDF();
                        PrintGodownPass();
                    }
                });

            } else if (e.key === "F12") {
                F12ValidationRef.current = 1;
                Swal.fire({
                    title: "Do you want Submit This Bill.?",
                    showCancelButton: true,
                    confirmButtonText: "Submit",
                }).then((result) => {
                    if (result.isConfirmed) {
                        // Swal.fire("Saved!", "", "success");
                        SubmitBTNClick();
                    }
                });
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [selectedRowIndex, rows, priceMapping, tableFocused]);

    useEffect(() => {
        setItemDetails({ Item: null, QTY: null, Price: null, discount: null, GST: null, ItemReference: null });
        setRows([]);
        setBillTotal(0.00);
        setRoundOf(0);
        setRoundOfSig('+');
        setLastRoundOf(0.00);
        setOverAllDiscount(0);
        setLastOverAllDiscount(0);
        setAdditionalCharge(0);
        setLastAdditionalCharge(0);

        nameRef.current?.focus();
        SalesDataLoad();
        setQuotationPrintType('NEW');

        if (TempSalesNo) {
            LoadTempSalesDetails();
            setTimeout(() => {
                productRef.current?.focus();
                setSelectIsOpen(true);
            }, 1500);
        } else {
            nameRef.current?.focus();
        }
    }, []);

    const TableTotal = rows.reduce((acc, row) => acc + row.Total, 0);

    useEffect(() => {

        if (isQuotation) {
            UpdateTotal();
        } else {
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
            setBillTotal(roundedValue);
            setRoundOf(difference);
            setQUOTATIONBillTotal(roundedValue);
        }
    }, [isQuotation]);

    useEffect(() => {
        const hasZeroStock = rows.some(row => row.Stock <= "0.00");
        if (hasZeroStock) {
            setZeroStockAddedTable(true);
            AlertMsg("info", "The item has zero stock and is available for quotation only.!", 4);

        } else {
            setZeroStockAddedTable(false);
        }
    }, [rows]);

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

    useEffect(() => {
        setCustomerRateType(DefaultRate);

        if (EnteredDetails.Name === "New") {
            setEnteredDetails(prevState => ({
                ...prevState,
                NewName: 'Customer',
                MobileNumber: '-',
                GSTNO: '33',
                Address: '-',
            }))
        }

    }, [EnteredDetails.Name]);

    const LoadTempSalesDetails = () => {
        setSpinning(true);
        setShowLoader(true);
        setRows([]);

        const data = { type: "LoadTempSalesDetails", TBillNo: TempSalesNo }

        axios.post(BASE_URL + '/SalesEntryApi', data)
            .then(response => {

                const Header = response.data.message.Header[0];
                const Trailer = response.data.message.Trailer;

                setEnteredDetails({
                    MobileNumber: Header.MobileNo,
                    Name: Number(Header.Name) || Header.Name,
                    NewName: Header.FullName,
                    GSTNO: Header.GSTNo,
                    Location: Number(Header.Location),
                    ReferenceNo: Header.RefNo,
                    BillType: Header.BillType,
                    Address: Header.Address || '-',
                });

                setLastBillNo(Header.SalesNo)

                const dataArray = Array.isArray(Trailer) ? Trailer : [Trailer];

                const newRows = [];
                let updatedTotal = BillTotal;

                dataArray.forEach((data) => {
                    const quantity = parseFloat(data.Qunatity) || 0;
                    const price = parseFloat(data.Price) || 0;
                    const discountVal = parseFloat(data.Discount_Value) || 0;
                    const gstVal = parseFloat(data.IGST_value) || 0;

                    const newRow = {
                        itemCode: data.ItemCode,
                        itemName: data.itemName,
                        quantity: quantity,
                        ItemReference: data.References || "*",
                        price: price,
                        UOM: data.UOM || '-',
                        PriceType: data.RateType || "F4",
                        discount_val: discountVal,
                        discount_per: parseFloat(data.Discount_Percentage) || 0,
                        GST_per: parseFloat(data.IGST_percentage) || 0,
                        GST_val: gstVal,
                        GodownPass: data.GodownPass,
                        checked: 1,
                        Total: (quantity * price) + gstVal - discountVal
                    };

                    updatedTotal += newRow.Total;
                    newRows.push(newRow);
                });

                setRows((prevRows) => [...prevRows, ...newRows]);
                setRoundOf((prevState) => prevState + dataArray[0].RoundOff_Value);
                setLastRoundOf((prevState) => prevState + dataArray[0].RoundOff_Value);
                setOverAllDiscount((prevState) => prevState + dataArray[0].Over_All_Discount);
                setLastOverAllDiscount((prevState) => prevState + dataArray[0].Over_All_Discount);
                setAdditionalCharge((prevState) => prevState + dataArray[0].Additional_Charge);
                setLastAdditionalCharge((prevState) => prevState + dataArray[0].Additional_Charge);

                if (dataArray[0].RoundOff_Sign === "+") {
                    setRoundOfSig(dataArray[0].RoundOff_Sign);
                    setBillTotal(updatedTotal + (dataArray[0].RoundOff_Value + dataArray[0].Additional_Charge - dataArray[0].Over_All_Discount));
                } else {
                    setRoundOfSig(dataArray[0].RoundOff_Sign);
                    setBillTotal(updatedTotal + dataArray[0].Additional_Charge - (dataArray[0].Over_All_Discount - dataArray[0].RoundOff_Value));
                }


            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
                setShowLoader(false);
            });
    }

    const SalesDataLoad = () => {
        setSpinning(true);
        const data = { type: "SalesDataLoad", Location: UserLocation, Base: AppBase }

        axios.post(BASE_URL + '/SalesEntryApi', data)
            .then(response => {
                setProductListData(response.data.message.Product);
                setLocationListData(response.data.message.Location);
                setCustomersListData(response.data.message.Customers);
                if (!TempSalesNo) {
                    setLastBillNo(response.data.message.LastBillNo);
                }
                setCustomerRateType(response.data.message.RateType);
                setDefaultRate(response.data.message.RateType);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    };

    const CustomerDetailsLoad = (value, InputType) => {
        setSpinning(true);

        if (!value) {
            setSpinning(false);
            return;
        }

        const data = {
            type: "CustomerDetailsLoad",
            CustomerID: value,
            TextBox: InputType === "CustomerID" ? "CustomerID" : "CustomerMobileNo"
        };

        axios.post(`${BASE_URL}/SalesEntryApi`, data)
            .then(response => {
                const customer = response.data?.message?.[0];
                if (customer && response.data?.message.length > 0) {
                    if (customer.Name === null) {
                        setEnteredDetails(prevState => ({
                            ...prevState,
                            MobileNumber: customer.MobileNo ?? (InputType === "CustomerMobileNo" ? value : '-'),
                            GSTNO: customer.GSTNo ?? '-',
                            Address: customer.address ?? '-',
                            Name: Number(customer.CustName) ?? 'New',
                            NewName: customer.Name ?? '-',
                        }));
                    } else {
                        setEnteredDetails(prevState => ({
                            ...prevState,
                            MobileNumber: customer.MobileNo ?? (InputType === "CustomerMobileNo" ? value : '-'),
                            GSTNO: customer.GSTNo ?? '-',
                            Address: customer.address ?? '-',
                            Name: isNaN(Number(customer.Name)) ? customer.CustName : Number(customer.Name),
                            NewName: customer.Name ?? '-',
                        }));
                    }
                    setCustomerRateType(customer.RateMapping ?? CustomerRateType)
                    refNoRef.current?.focus();
                } else {
                    setEnteredDetails(prevState => ({
                        ...prevState,
                        MobileNumber: InputType === "CustomerMobileNo" ? value : '-',
                        GSTNO: '-',
                        Address: '-',
                        Name: 'New',
                        NewName: 'Customer',
                    }));
                    setCustomerRateType(CustomerRateType)
                }
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    };

    const AlertMsg = (type, msg, duration) => {
        messageApi.open({
            type: type,
            content: msg,
            duration: duration,
        });
    };

    const ItemChange = (value) => {
        setSpinning(true);
        setItemDetails(prevState => ({
            ...prevState,
            Item: value,
            ItemReference: null
        }))

        if (value) {
            const data = { type: "SalesAddedItemDetails", ItemCode: value, Location: UserLocation }
            axios.post(BASE_URL + '/SalesEntryApi', data)
                .then(response => {

                    const message = response.data?.message || {};
                    const priceMap = {
                        F1: message.Price,
                        F2: message.Price2,
                        F3: message.Price3,
                        F4: message.Price4
                    };

                    setItemDetails(prevState => ({
                        ...prevState,
                        GST: message.GST ?? 0,
                        Price: priceMap[CustomerRateType] ?? 0,
                        RateType: message.RateType ?? 0,
                        HSNCODE: message.HSNCODE ?? 0,
                        UOM: message.UOM ?? 0,
                        GodownPass: message.GodownPass ?? 0
                    }));
                    setUOMandBoxQTY(prevState => ({
                        ...prevState,
                        UOM: message.UOM ?? null,
                        BoxQty: message.BoxQty ?? null,
                        ItemStock: message.Available_Stock ?? null,
                    }));

                    // setItemDetails(prevState => ({
                    //     ...prevState,
                    //     GST: response.data?.message?.GST ?? 0,
                    //     Price: response.data?.message?.Price ?? 0,
                    //     RateType: response.data?.message?.RateType ?? 0
                    // }));
                    setItemType(response.data.message.ItemType);
                    setItemStockDetails(response.data.message.Available_Stock);
                    setConversion_Available(response.data.message.Conversion_Available);
                    if (response.data.message.ItemType !== "nonserialnumber") {
                        setItemReference(response.data.message.Reference);
                    }

                }).catch(error => {
                    AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
                }).finally(() => {
                    setSpinning(false);
                });
        } else {
            setSpinning(false);
        }
    }

    const LocationChange = (value) => {
        setEnteredDetails(prevDetails => ({ ...prevDetails, Location: value }));

        if (value) {
            setSpinning(true);
            const data = { type: "SalesLocationWiseItemLoad", Location: value }

            axios.post(BASE_URL + '/SalesEntryApi', data)
                .then(response => {
                    setProductListData(response.data.message.Product);
                    setCustomersListData(response.data.message.Customers);
                }).catch(error => {
                    AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
                }).finally(() => {
                    setSpinning(false);
                });
        }
    }

    const AddBtnClick = () => {
        if (!ItemDetails.Item || !ItemDetails.QTY) {
            AlertMsg("info", "Enter Product & Quantity Before Add Button Click.!", 2);
            return false;
        }

        if (!ItemDetails.Price) {
            AlertMsg("info", "Price not updated for this item.!", 3);
            return false;
        }

        const SelecteditemName = ItemDetails.Item;
        const splitItem = SelecteditemName.split("^");

        const existingItemIndex = rows.findIndex(row => row.itemCode === splitItem[0]);
        if (existingItemIndex !== -1) {
            setHighlightedRowIndex(existingItemIndex);
            rowRefs.current[existingItemIndex]?.scrollIntoView({ behavior: "smooth", block: "center" });
            setTimeout(() => { qtyInputRefs.current[existingItemIndex]?.focus(); }, 300);
            // setTimeout(() => setHighlightedRowIndex(null), 2000);
            setItemDetails({ Item: null, QTY: null, Price: null, discount: null, GST: null });
            AlertMsg("warning", "This item is already added.!", 1);
            return false;
        }


        if (ItemType === "nonserialnumber") {
            const discount_percentage = ItemDetails.discount ? parseFloat(ItemDetails.discount) : 0;
            const GST_percentage = ItemDetails.GST ? parseFloat(ItemDetails.GST) : 0;
            const discount_val = (ItemDetails.QTY * ItemDetails.Price) * (discount_percentage / 100);
            const GST_val = ((ItemDetails.QTY * ItemDetails.Price) * GST_percentage) / 100;
            const total_val1 = (ItemDetails.QTY * ItemDetails.Price) - discount_val;
            const total_val = total_val1 + GST_val;
            const FinalTotal = BillTotal + total_val;
            setBillTotal(FinalTotal);

            const itemName = ItemDetails.Item;
            const splitItemName = itemName.split("^");

            const newRow = {
                itemCode: splitItemName[0],
                itemName: splitItemName[1],
                quantity: ItemDetails.QTY || 0,
                HSNCODE: ItemDetails.HSNCODE || '-',
                UOM: ItemDetails.UOM || '-',
                ItemReference: ItemDetails.ItemReference || '*',
                price: ItemDetails.Price || 0,
                PriceType: CustomerRateType,
                checked: ItemDetails.GodownPass == 1 ? 1 : 0,
                GodownPass: ItemDetails.GodownPass,
                discount_val: discount_val || 0,
                discount_per: ItemDetails.discount || 0,
                GST_per: GST_percentage || 0,
                GST_val: GST_val || 0,
                Total: total_val || 0
            };

            AlertMsg("success", "Added.!", 1);

            setCheckedItems((prevCheckedItems) => ({
                ...prevCheckedItems,
                [newRow.length - 1]: true,
            }));

            setRows([...rows, newRow]);
            setItemDetails({ Item: null, QTY: null, Price: null, discount: null, GST: null });
        } else {

            setSpinning(true);
            const data = {
                type: "SalesItemAddValidation",
                Item: ItemDetails.Item,
                Qty: ItemDetails.QTY,
                Price: ItemDetails.Price,
                Discount: ItemDetails.discount,
                GST: ItemDetails.GST,
                ItemType: ItemType
            }

            axios.post(BASE_URL + '/SalesEntryApi', data)
                .then(response => {
                    const res_data = response.data.message;
                    const dataArray = Array.isArray(res_data) ? res_data : [res_data];
                    dataArray.forEach((data) => {
                        const newRow = {
                            itemCode: data.itemCode,
                            itemName: data.itemName,
                            quantity: data.quantity || 0,
                            PriceType: "F4",
                            checked: 1,
                            ItemReference: data.ItemReference || "*",
                            price: data.price || 0,
                            discount_val: data.discount_val || 0,
                            discount_per: data.discount_per || 0,
                            GST_per: data.GST_per || 0,
                            GST_val: data.GST_val || 0,
                            Total: data.Total || 0
                        };
                        setBillTotal((prevTotal) => prevTotal + data.Total);
                        setRows((prevRows) => [...prevRows, newRow]);
                    });

                    AlertMsg("success", "Added.!", 1);
                    setItemDetails({ Item: null, QTY: null, Price: null, discount: null, GST: null });

                }).catch(error => {
                    AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
                }).finally(() => {
                    setSpinning(false);
                });

        }
        // productRef.current?.focus();
        setTimeout(() => {
            const newRowIndex = rows.length; // Index of the newly added row
            rowRefs.current[newRowIndex]?.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 200);

        productRef.current?.focus();
        setSelectIsOpen(true);
    }

    const handleRemoveClick = (index) => {
        const updatedRows = rows.filter((row, i) => i !== index);
        setRows(updatedRows);

        const newBillTotal = updatedRows.reduce((acc, row) => acc + row.Total, 0);
        setBillTotal(newBillTotal);

        // if (updatedRows.length === 0) {
        //     setRoundOf(null);
        //     setRoundOfSig('+');
        //     setLastRoundOf(0.00);
        //     setOverAllDiscount(null);
        //     setLastOverAllDiscount(null);
        //     setAdditionalCharge(null);
        //     setLastAdditionalCharge(null);
        // }
    }

    const handleOverAllDiscountChange = (e) => {
        const input = e.target.value;
        const numbersOnly = input.replace(/[^0-9.]/g, '');
        const truncatedInput = numbersOnly.slice(0, 10);

        if (numbersOnly.length > 10) {
            AlertMsg('warning', 'The input will only allow values up to 10 characters.', 1);
        }

        const currentValue = (parseFloat(truncatedInput || '0.00') || 0);
        setBillTotal(BillTotal + lastOverAllDiscount - currentValue);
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

        const currentValue = parseInt(truncatedInput || '0', 10);
        setBillTotal(BillTotal - lastAdditionalCharge + currentValue);
        setAdditionalCharge(truncatedInput);
        setLastAdditionalCharge(currentValue);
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

        const currentValue = parseFloat(truncatedInput || '0', 10);

        let newTotal = BillTotal;
        if (RoundOfSig === '+') {
            newTotal = BillTotal - (parseFloat(lastRoundOf || '0.00') || 0) + currentValue;
        } else {
            newTotal = BillTotal + (parseFloat(lastRoundOf || '0.00') || 0) - currentValue;
        }

        setBillTotal(newTotal);
        setRoundOf(truncatedInput);
        setLastRoundOf(currentValue);
    };

    const handleRoundOfSignChange = (value) => {
        setRoundOfSig(value);

        const currentRoundOf = parseFloat(RoundOf || '0.00');
        let newTotal = BillTotal;
        if (value === '+') {
            newTotal = BillTotal + (currentRoundOf + (parseFloat(lastRoundOf || '0.00') || 0));
        } else {
            newTotal = BillTotal - (currentRoundOf + (parseFloat(lastRoundOf || '0.00') || 0));
        }

        setBillTotal(newTotal);
    };

    const SubmitBTNClick = () => {
        setSpinning(true);
        if (EnteredDetails.BillType === "INVOICE_BILL" || EnteredDetails.BillType === "QUOTATION_Invoice" || EnteredDetails.BillType === "QUOTATION_Cash") {
            if (!EnteredDetails.MobileNumber) {
                AlertMsg("info", "Enter Mobile Number.!", 3);
                mobileRef.current?.focus();
                setSpinning(false);
                return false;
            }
        }
        if (!EnteredDetails.Name) {
            AlertMsg("info", "Select The Customer.!", 3);
            nameRef.current?.focus();
            setSpinning(false);
            return false;
        } else if (EnteredDetails.Name === "New" && !EnteredDetails.NewName) {
            AlertMsg("info", "Enter The Walk-In Customer Name.!", 3);
            E_nameRef.current?.focus();
            setSpinning(false);
            return false;
        } else if (!EnteredDetails.GSTNO) {
            AlertMsg("info", "Enter GST Number.!", 3);
            GSTRef.current?.focus();
            setSpinning(false);
            return false;
        } else if (!EnteredDetails.Location) {
            AlertMsg("info", "Select The Stock Location.!", 3);
            locationRef.current?.focus();
            setSpinning(false);
            return false;
        } else if (!EnteredDetails.Address) {
            AlertMsg("info", "Enter Address.!", 3);
            AddressRef.current?.focus();
            setSpinning(false);
            return false;
            // } else if (!EnteredDetails.ReferenceNo) {
            //     AlertMsg("info", "Enter Reference Number.!", 3);
            //     refNoRef.current?.focus();
            //     setSpinning(false);
            //     return false;
        } else if (!EnteredDetails.BillType) {
            AlertMsg("info", "Select The Bill Type.!", 3);
            BillTypeRef.current?.focus();
            setSpinning(false);
            return false;
        }

        if (rows.length == 0) {
            AlertMsg("info", "Add Minimum One Item Before Submit Button Click.!!", 3);
            productRef.current?.focus();
            setSelectIsOpen(true);
            setSpinning(false);
            return false;
        } else if (!paymentRows) {
            AlertMsg("warning", "Payment Type is Required.!", 1);
            setSpinning(false);
            return false;
        }
        if (F12ValidationRef.current === 0) {
            if (totalEnteredAmount.toFixed(2) !== BillTotal.toFixed(2)) {
                AlertMsg("info", `Total entered amount ₹${totalEnteredAmount.toFixed(2)} does not match Bill Total ₹${BillTotal.toFixed(2)}`, 3);
                setSpinning(false);
                return false;
            }
        }

        const checkedRows = rows.filter(row => row.checked === 1);

        if (checkedRows.length > 0) {
            setSpinning(false);
            Swal.fire({
                title: "Do you want Print The Godown Pass.?",
                showCancelButton: true,
                confirmButtonText: "Print",
            }).then((result) => {
                if (result.isConfirmed) {
                    GodownPassPrint();
                }
                CallSubmitAPI();
            });
        } else {
            CallSubmitAPI();
        }
    };

    const CallSubmitAPI = () => {
        setSpinning(true);
        const datas = {
            type: "SalesBillUpdate",
            MobileNumber: EnteredDetails.MobileNumber,
            Name: EnteredDetails.Name,
            NewName: EnteredDetails.NewName,
            GSTNO: EnteredDetails.GSTNO,
            Location: EnteredDetails.Location,
            ReferenceNo: EnteredDetails.ReferenceNo,
            Address: EnteredDetails.Address,
            BillType: EnteredDetails.BillType,
            rows: rows,
            PaymentDetails: paymentRows,
            RoundOf: RoundOf || 0,
            RoundOfSig: RoundOfSig || "+",
            OverAllDiscount: OverAllDiscount || 0,
            AdditionalCharge: AdditionalCharge || 0,
            BillTotal: BillTotal,
            UserID: UserID,
            TempSalesNo: TempSalesNo,
            BillNo: PreviousBillNo
        }
        axios.post(BASE_URL + '/SalesEntryApi', datas)
            .then(response => {

                AlertMsg("success", "Sales Completed Successfully.!", 3);

                setEnteredDetails({ MobileNumber: null, Name: null, NewName: null, GSTNO: '-', Location: UserLocation, ReferenceNo: '-', Address: '-', BillType: null });
                setItemDetails({ Item: null, QTY: null, Price: null, discount: null, GST: null, ItemReference: null });
                setRows([]);
                setBillTotal(0.00);
                setRoundOf(0);
                setRoundOfSig('+');
                setLastRoundOf(0.00);
                setOverAllDiscount(0);
                setLastOverAllDiscount(0);
                setAdditionalCharge(0);
                setLastAdditionalCharge(0);

                const CompanyDetails = response.data.message.CompanyDetails[0];
                const BankDetails = response.data.message.BankDetails;
                const Header = response.data.message.Header[0];
                const Trailer = response.data.message.Trailer;
                const gstData = response.data.message.gstData;
                const BillType = response.data.message.BillType;
                const BillNo = response.data.message.BillNo;
                const dataArray = Array.isArray(Trailer) ? Trailer : [Trailer];

                if (BillType === "CASH_BILL") {
                    CashBill(BillNo, CompanyDetails, Header, dataArray, gstData, BankDetails);
                } else if (BillType === "INVOICE_BILL") {
                    InvoiceBill(BillNo, CompanyDetails, Header, dataArray, gstData, BankDetails);
                }
                navigate('/SalesBills');
                setIsModalGPassOpen(true);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    };

    const generatePDF = () => {
        setSpinning(true);

        if (EnteredDetails.BillType === "INVOICE_BILL" || EnteredDetails.BillType === "QUOTATION_Invoice" || EnteredDetails.BillType === "QUOTATION_Cash") {
            if (!EnteredDetails.MobileNumber) {
                AlertMsg("info", "Enter Mobile Number.!", 3);
                mobileRef.current?.focus();
                setSpinning(false);
                return false;
            }
        }
        if (!EnteredDetails.Name) {
            AlertMsg("info", "Select The Customer.!", 3);
            nameRef.current?.focus();
            setSpinning(false);
            return false;
        } else if (EnteredDetails.Name === "New" && !EnteredDetails.NewName) {
            AlertMsg("info", "Enter The Walk-In Customer Name.!", 3);
            E_nameRef.current?.focus();
            setSpinning(false);
            return false;
        } else if (!EnteredDetails.GSTNO) {
            AlertMsg("info", "Enter GST Number.!", 3);
            GSTRef.current?.focus();
            setSpinning(false);
            return false;
        } else if (!EnteredDetails.Location) {
            AlertMsg("info", "Select The Stock Location.!", 3);
            locationRef.current?.focus();
            setSpinning(false);
            return false;
        } else if (!EnteredDetails.Address) {
            AlertMsg("info", "Enter Address.!", 3);
            AddressRef.current?.focus();
            setSpinning(false);
            return false;
            // } else if (!EnteredDetails.ReferenceNo) {
            //     AlertMsg("info", "Enter Reference Number.!", 3);
            //     refNoRef.current?.focus();
            //     setSpinning(false);
            //     return false;
        } else if (!EnteredDetails.BillType) {
            AlertMsg("info", "Select The Bill Type.!", 3);
            BillTypeRef.current?.focus();
            setSpinning(false);
            return false;
        }

        if (rows.length == 0) {
            AlertMsg("info", "Add Minimum One Item Before Creating Quotation.!", 3);
            productRef.current?.focus();
            setSelectIsOpen(true);
            setSpinning(false);
            return false;
        }

        const datas = {
            type: "TempSalesInsert",

            MobileNumber: EnteredDetails.MobileNumber,
            Name: EnteredDetails.Name,
            NewName: EnteredDetails.NewName,
            GSTNO: EnteredDetails.GSTNO,
            Location: EnteredDetails.Location,
            ReferenceNo: EnteredDetails.ReferenceNo,
            Address: EnteredDetails.Address,
            BillType: EnteredDetails.BillType,
            PaymentDetails: paymentRows,
            rows: rows,
            RoundOf: RoundOf || 0,
            RoundOfSig: RoundOfSig || "+",
            OverAllDiscount: OverAllDiscount || 0,
            AdditionalCharge: AdditionalCharge || 0,
            BillTotal: BillTotal,
            UserID: UserID,


        }
        axios.post(BASE_URL + '/SalesEntryApi', datas)
            .then(response => {

                AlertMsg("success", "Sales Completed Successfully.!", 3);

                setEnteredDetails({ MobileNumber: null, Name: 'New', NewName: null, GSTNO: null, Location: UserLocation, ReferenceNo: null, PaymentType: "Cash" });
                setItemDetails({ Item: null, QTY: null, Price: null, discount: null, GST: null, ItemReference: null });
                setRows([]);
                setBillTotal(0.00);
                setRoundOf(0);
                setRoundOfSig('+');
                setLastRoundOf(0.00);
                setOverAllDiscount(0);
                setLastOverAllDiscount(0);
                setAdditionalCharge(0);
                setLastAdditionalCharge(0);

                const storedReOrderList = parseInt(localStorage.getItem('ReOrderList')) || 0;
                const currentReOrderCount = response.data.message.ROL_DETAILS?.length || 0;
                if (currentReOrderCount > storedReOrderList) {
                    AlertMsg("info", "Item ROL Reached.!", 1);
                    localStorage.setItem('ReOrderList', currentReOrderCount);
                }

                const CompanyDetails = response.data.message.CompanyDetails[0];
                const BankDetails = response.data.message.BankDetails;
                const Header = response.data.message.Header[0];
                const Trailer = response.data.message.Trailer;
                const gstData = response.data.message.gstData;
                const BillType = response.data.message.BillType;
                const BillNo = response.data.message.BillNo;
                const dataArray = Array.isArray(Trailer) ? Trailer : [Trailer];

                if (EnteredDetails.BillType === "QUOTATION_Cash") {
                    QuotationCashBill(BillNo, CompanyDetails, Header, dataArray, gstData, BankDetails);
                } else if (EnteredDetails.BillType === "QUOTATION_Invoice") {
                    QuotationInvoiceBill(BillNo, CompanyDetails, Header, dataArray, gstData, BankDetails);
                } else if (BillType === "CASH_BILL") {
                    CashBill(BillNo, CompanyDetails, Header, dataArray, gstData, BankDetails);
                } else if (BillType === "INVOICE_BILL") {
                    InvoiceBill(BillNo, CompanyDetails, Header, dataArray, gstData, BankDetails);
                }

                navigate('/SalesBills');

            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });

    };

    const PrintQuotation = () => {
        setSpinning(true);
        const datas = {
            type: "SalesQuotationReprint",
            BillType: EnteredDetails.BillType,
            BillNo: TempSalesNo,
        }

        axios.post(BASE_URL + '/SalesEntryApi', datas)
            .then(response => {
                const CompanyDetails = response.data.message.CompanyDetails[0];
                const BankDetails = response.data.message.BankDetails;
                const Header = response.data.message.Header[0];
                const Trailer = response.data.message.Trailer;
                const gstData = response.data.message.gstData;
                const BillType = response.data.message.BillType;
                const BillNo = response.data.message.BillNo;
                const dataArray = Array.isArray(Trailer) ? Trailer : [Trailer];

                if (EnteredDetails.BillType === "QUOTATION_Cash") {
                    QuotationCashBill(BillNo, CompanyDetails, Header, dataArray, gstData, BankDetails);
                } else if (BillType === "CASH_BILL") {
                    CashBill(BillNo, CompanyDetails, Header, dataArray, gstData, BankDetails);
                } else if (BillType === "INVOICE_BILL") {
                    InvoiceBill(BillNo, CompanyDetails, Header, dataArray, gstData, BankDetails);
                }

            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    }

    const GodownPassPrint = () => {
        // if () {

        // }
        PrintGodownPass();
    }

    const PrintGodownPass = () => {
        setSpinning(true);
        const datas = {
            type: "GodownPassCompanyDetailsLoad",
            TableRows: rows,
            CustomerDetails: EnteredDetails,
            BillNo: LastBillNo,
            UserLocation: UserLocation,
            UserID: UserID,
        }

        axios.post(BASE_URL + '/CommonApi', datas)
            .then(response => {

                const CompanyDetails = response.data.message.CompanyDetails[0];
                const Header = response.data.message.Header[0];
                const Trailer = response.data.message.Trailer;
                const dataArray = Array.isArray(Trailer) ? Trailer : [Trailer];
                GodownPassBill(CompanyDetails, Header, dataArray);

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
                const newdiscount_percentage = row.discount_per ? parseFloat(row.discount_per) : 0;
                const newGST_percentage = row.GST_per ? parseFloat(row.GST_per) : 0;
                const newdiscount_val = (row.quantity * newPrice) * (newdiscount_percentage / 100);
                const newGST_val = ((row.quantity * newPrice) * newGST_percentage) / 100;
                const newtotal_val1 = (row.quantity * newPrice) - newdiscount_val;
                const newtotal_val = newtotal_val1 + newGST_val;

                return {
                    ...row,
                    price: newPrice,
                    PriceType: "F5",
                    discount_val: newdiscount_val,
                    discount_per: newdiscount_percentage,
                    GST_per: newGST_percentage,
                    GST_val: newGST_val,
                    Total: newtotal_val
                };
            }
            return row;
        });

        setRows(updatedRows);
        setBillTotal(updatedRows.reduce((acc, row) => acc + row.Total, 0));
        setRoundOf(0);
        setOverAllDiscount(0);
        setAdditionalCharge(0);
    };

    const CashBill = (BillNo, CompanyDetails, Header, dataArray, gstData, BankDetails) => {
        const doc = new jsPDF();

        doc.setDrawColor(0, 0, 0);
        doc.setLineWidth(0.2);

        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        doc.text(CompanyDetails.Company_Name || '-', 105, 10, { align: "center" });

        doc.setFontSize(7);
        doc.setFont("helvetica", "normal");
        doc.text(`${CompanyDetails.Address || '-'}, Ph.No: ${CompanyDetails.Phone || '-'} / ${CompanyDetails.Mobile || '-'}`, 105, 15, { align: "center" });
        doc.text(`GST In: ${CompanyDetails.GST_No || '-'}`, 105, 20, { align: "center" });
        doc.setDrawColor(0, 0, 0).setLineWidth(0.5).line(10, 25, 200, 25);

        doc.text(`Customer: ${Header.FullName}`, 15, 30);
        doc.text(`Bill No: ${Header.SalesNo}`, 160, 30);
        doc.text(`GSTIN No./Ph.no: ${Header.GSTNo} / ${Header.MobileNo}`, 15, 35);
        let salesDate = new Date(Header.SalesDate);
        let formattedDate = salesDate.toLocaleDateString('en-GB');
        formattedDate = formattedDate.replace(/\//g, '-');
        doc.text(`Date: ${formattedDate}`, 160, 35);
        // doc.text(`Date: ${Header.SalesDate}`, 160, 35);
        doc.setDrawColor(0, 0, 0).setLineWidth(0.5).line(10, 40, 200, 40);

        // Draw Table Headers
        doc.setLineWidth(0.5).line(10, 40, 200, 40);
        doc.setFont("helvetica", "bold").text("SNO.", 12, 45);
        doc.text("HSN/SAC", 25, 45);
        doc.text("DESCRIPTION", 50, 45);
        doc.text("QTY", 120, 45);
        doc.text("UOM", 135, 45);
        doc.text("PRICE", 152, 45);
        doc.text("GST", 170, 45);
        doc.text("TOTAL", 192, 45);
        doc.line(10, 48, 200, 48);

        // Invoice Items
        let y = 52;
        let subtotal = 0;
        dataArray.forEach((item, index) => {
            doc.setFont("helvetica", "normal");
            doc.text(`${index + 1}`, 12, y);
            doc.text(`${item.HSN || '-'}`, 25, y);
            doc.text(`${item.itemName || '-'}`, 50, y);
            doc.text(`${item.Qunatity || 0}`, 120, y);
            doc.text(`${item.UOM || '-'}`, 135, y);
            let priceX = 160 - doc.getTextWidth(`${item.Price}`);
            let totalX = 200 - doc.getTextWidth(`${item.TOTAL}`);
            doc.text(`${item.Price || '-'}`, priceX, y);
            doc.text(`${item.IGST_percentage + "%" || '-'}`, 170, y);
            doc.text(`${item.TOTAL || '-'}`, totalX, y);
            y += 6;
            subtotal += item.TOTAL;
        });

        doc.line(10, y - 4, 200, y - 4);
        y += 2;

        let Ry = y;
        //Round-Off & Grand Total Section

        let RoundOff_Sign = dataArray[0].RoundOff_Sign;
        let RoundOff_Value = Number(dataArray[0].RoundOff_Value) || 0;
        let Over_All_Discount = Number(dataArray[0].Over_All_Discount) || 0;
        let Additional_Charge = Number(dataArray[0].Additional_Charge) || 0;
        let Final_Total = 0;

        Final_Total = (RoundOff_Sign === "+")
            ? (subtotal + (RoundOff_Value + Additional_Charge - Over_All_Discount))
            : (subtotal + (Additional_Charge - (RoundOff_Value + Over_All_Discount)));

        Final_Total = Final_Total.toFixed(2); // Convert to string only at the end

        // Round-off display
        doc.setFont("helvetica", "bold").text("RoundOff", 150, Ry);
        doc.setFont("helvetica", "normal").text(`(${RoundOff_Sign})  ${RoundOff_Value.toFixed(2)}`,
            200 - doc.getTextWidth(`(${RoundOff_Sign})  ${RoundOff_Value.toFixed(2)}`), Ry);
        Ry += 5;

        // Over All Discount display
        doc.setFont("helvetica", "bold").text("Over All Discount", 150, Ry);
        doc.setFont("helvetica", "normal").text(Over_All_Discount.toFixed(2),
            200 - doc.getTextWidth(Over_All_Discount.toFixed(2)), Ry);
        Ry += 5;

        // Other Charges display
        doc.setFont("helvetica", "bold").text("Other Charges", 150, Ry);
        doc.setFont("helvetica", "normal").text(Additional_Charge.toFixed(2),
            200 - doc.getTextWidth(Additional_Charge.toFixed(2)), Ry);
        Ry += 5;

        // Grand Total display
        doc.setFont("helvetica", "bold").text("Grand Total", 150, Ry);
        doc.setFont("helvetica", "normal").text(Final_Total,
            200 - doc.getTextWidth(Final_Total), Ry);


        // Define Table Widths
        const columnWidths = [20, 15, 20, 15, 20, 15];
        const tableWidth = columnWidths.reduce((a, b) => a + b, 0);

        doc.roundedRect(15, y - 3, tableWidth, 5 + gstData.length * 4, 2, 2);
        doc.setFont("helvetica", "bold");

        const headers = ["CGST %", "Value", "SGST %", "Value", "IGST %", "Value"];
        let x = 12;

        headers.forEach((header, index) => {
            doc.text(header, x + columnWidths[index] / 2, y, { align: "center" });
            x += columnWidths[index];
        });

        doc.setFont("helvetica", "normal");
        let dataY = y + 5;

        gstData.forEach((item) => {
            let x = 12;
            const values = [
                `${item.cgst}` + "%",
                `${(item.cgstValue || 0).toFixed(2)}`,
                `${item.sgst}` + "%",
                `${(item.sgstValue || 0).toFixed(2)}`,
                `${item.igst}` + "%",
                `${(item.igstValue || 0).toFixed(2)}`
            ]
            values.forEach((value, index) => {
                const alignOption = index % 2 === 0 ? "center" : "right";
                doc.text(value.toString(), x + columnWidths[index] / (alignOption === "center" ? 2 : 1.1), dataY, { align: alignOption });
                x += columnWidths[index];
            });
            dataY += 3;
            y += 3;
        });

        // Amount in Words
        y += 10;
        const amountInWords = numberToWords(`${Final_Total}`);

        doc.setFont("helvetica", "bold").text("Amount in Words:", 12, y);
        doc.setFont("helvetica", "normal").text(amountInWords, 40, y);

        y += 10;
        doc.text("Billed By / Packed By", 15, y);
        doc.setFont("helvetica", "normal");
        // doc.text("For", 210 / 2, y, { align: "center" });
        doc.text("For", 210 - 65, y);
        doc.setFont("helvetica", "bold");
        doc.text(CompanyDetails.Company_Name || '-', 210 - 60, y);
        // y += 10;
        //doc.text(BillNo, 15, y);
        y += 15;
        doc.setFont("helvetica", "normal");
        doc.text("Authorised Signatory", 210 - 60, y);
        y += 10;
        doc.text("Thank You Visit Again", 210 / 2, y, { align: "center" });

        // doc.save("document.pdf");
        // window.open(doc.output("bloburl"), "_blank");
        window.open(doc.output("bloburl"), "_blank", "width=900,height=900," + "resizable=yes,scrollbars=yes");
    };

    const InvoiceBill = (BillNo, CompanyDetails, Header, dataArray, gstData, BankDetails) => {
        const doc = new jsPDF();

        const pageWidth = 210;
        const pageHeight = 297;
        const margin = 5;

        // Draw border
        doc.setDrawColor(0);
        doc.setLineWidth(0.3);
        doc.rect(margin, margin, pageWidth - 2 * margin, pageHeight - 2 * margin);

        // FIRST ROW BOX
        doc.rect(5, 5, 130, 35);
        doc.rect(135, 5, 70, 35);
        doc.rect(135, 5, 70, 10);
        doc.rect(135, 15, 30, 25);

        // SECOND ROW BOX
        doc.rect(5, 40, 200, 25);
        doc.rect(5, 40, 200 / 2, 25);

        // THIRD ROW BOX
        doc.rect(5, 75, 200, 135);

        // FOURTH ROW BOX
        doc.rect(5, 235, 200, 50);

        // TABLE BOXS
        doc.rect(5, 65, 10, 145);
        doc.rect(5, 65, 30, 145);
        doc.rect(5, 65, 90, 145);
        doc.rect(5, 65, 105, 145);
        doc.rect(5, 65, 118, 145);
        doc.rect(5, 65, 133, 170);
        doc.rect(5, 65, 153, 170);
        doc.rect(5, 65, 163, 145);
        doc.rect(5, 65, 179, 170);

        // Add some text
        doc.setFontSize(14);
        doc.setFont("helvetica", "bold");
        doc.text(CompanyDetails.Company_Name || '-', 8, 13);
        doc.setFontSize(8);
        doc.setFont("helvetica", "normal");
        doc.text(`${CompanyDetails.Address || '-'}`, 8, 20);
        doc.text(`Ph.No: ${CompanyDetails.Phone || '-'} / ${CompanyDetails.Mobile || '-'}`, 8, 25);
        doc.text(`Email Id: ${CompanyDetails.Email || '-'}`, 8, 30);
        doc.text(`GSTIN: ${CompanyDetails.GST_No || '-'}`, 8, 35);

        doc.setFontSize(12);
        doc.text("INVOICE", 170, 11, { align: "center" });

        doc.setFontSize(8);
        doc.text("Invoice #", 163, 20, { align: "right" });
        doc.text("Date", 163, 26, { align: "right" });
        doc.text("Payment Terms", 163, 32, { align: "right" });
        doc.text("Ref No", 163, 38, { align: "right" });

        let salesDate = new Date(Header.SalesDate);
        let formattedDate = salesDate.toLocaleDateString('en-GB');
        formattedDate = formattedDate.replace(/\//g, '-');

        doc.text(`${Header.SalesNo}`, 167, 20, { align: "left" });
        doc.text(`${formattedDate}`, 167, 26, { align: "left" });
        // doc.text(`${Header.SalesDate}`, 167, 26, { align: "left" });
        doc.text(`${Header.PaymentType}`, 167, 32, { align: "left" });
        doc.text(`${Header.RefNo}`, 167, 38, { align: "left" });


        // BILL TO
        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        doc.text("Bill To", 8, 45);
        doc.setFontSize(8);
        doc.text(`Mr/Ms ${Header.FullName}`, 8, 50);
        doc.setFont("helvetica", "normal");
        doc.text(`${Header.Address}. Phno : ${Header.MobileNo}`, 8, 55);
        doc.text(`GSTIN: ${Header.GSTNo}`, 8, 60);

        // SHIP TO
        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        doc.text("Ship To", 108, 45);
        doc.setFontSize(8);
        doc.text(`Mr/Ms ${Header.ShippingName || '-'}`, 108, 50);
        doc.setFont("helvetica", "normal");
        doc.text(`${Header.ShippingAddress || '-'}. Phno : ${Header.ShippingMobile || '-'}`, 108, 55);


        // TABLE DATA 
        doc.setFontSize(7);
        let startX = 5;
        let startY = 60 + 5;
        let rowHeight = 5;
        let columnWidths = [10, 20, 60, 15, 13, 15, 20, 10, 15, 20];

        // Draw table borders
        let currentX = startX;
        let currentY = startY;
        let VALUEtotal = 0;
        let GSTtotal = 0;
        let subtotal = 0;

        const headers = ["S.No", "HSN/SAC", "DESCRIPTION", "QTY", "UOM", "PRICE", "VALUE", "GST", "GSTV", "TOTAL"];
        headers.forEach((header, i) => {
            let textX = currentX + (i === 2 ? 2 : columnWidths[i] / 2);
            let alignment = i === 2 ? "left" : (i >= 5 && [5, 6, 8, 9].includes(i)) ? "right" : "center";
            doc.text(header, alignment === "right" ? currentX + columnWidths[i] - 2 : textX, currentY + 7, { align: alignment });
            currentX += columnWidths[i];
        });

        let data = [];

        dataArray.forEach((item, index) => {
            data.push([
                `${(data.length + 1).toString()}`,
                `${item.HSN || '-'}`,
                `${item.itemName || '-'}`,
                `${(item.Qunatity || 0).toString()}`,
                `${item.UOM || '-'}`,
                `${(item.Price || 0).toFixed(2)}`,
                `${((item.Price || 0) * (item.Qunatity || 0)).toFixed(2)}`,
                `${item.IGST_percentage !== undefined ? item.IGST_percentage + '%' : '-'}`,
                `${(item.IGST_value || 0).toFixed(2)}`,
                `${(item.TOTAL || 0).toFixed(2)}`
            ]);
        });

        currentY += 10;
        data.forEach((row) => {
            currentX = startX;
            let rowHeightDynamic = rowHeight;

            row.forEach((cell, i) => {
                let textX = currentX + (i === 2 ? 2 : columnWidths[i] / 2);
                let alignment = i === 2 ? "left" : [5, 6, 8, 9].includes(i) ? "right" : "center";

                if (i === 2) {
                    let wrappedText = doc.splitTextToSize(cell, columnWidths[i] - 4);
                    doc.text(wrappedText, textX, currentY + 5, { align: "left" });
                    rowHeightDynamic = Math.max(rowHeightDynamic, wrappedText.length * rowHeight - 3);
                } else {
                    doc.text(cell, alignment === "right" ? currentX + columnWidths[i] - 2 : textX, currentY + 5, { align: alignment });
                }

                currentX += columnWidths[i];
            });

            currentY += rowHeightDynamic;

            VALUEtotal += parseFloat(row[6]) || 0;
            GSTtotal += parseFloat(row[8]) || 0;
            subtotal += parseFloat(row[9]) || 0;
        });


        let RoundOff_Sign = dataArray[0].RoundOff_Sign;
        let RoundOff_Value = Number(dataArray[0].RoundOff_Value) || 0;
        let Over_All_Discount = Number(dataArray[0].Over_All_Discount) || 0;
        let Additional_Charge = Number(dataArray[0].Additional_Charge) || 0;
        let Final_Total = 0;

        Final_Total = (RoundOff_Sign === "+")
            ? (subtotal + (RoundOff_Value + Additional_Charge - Over_All_Discount))
            : (subtotal + (Additional_Charge - (RoundOff_Value + Over_All_Discount)));


        VALUEtotal = VALUEtotal.toFixed(2);
        GSTtotal = GSTtotal.toFixed(2);
        subtotal = subtotal.toFixed(2);
        Final_Total = Final_Total.toFixed(2);

        doc.setFontSize(9);
        doc.text("Round Off:", 137, 215, { align: "right" });
        doc.text("Discount:", 137, 221, { align: "right" });
        doc.text("Other Charges:", 137, 227, { align: "right" });

        // VALUE TOTAL 
        doc.setFontSize(7);
        doc.text(`${VALUEtotal}`, 157, 233, { align: "right" });

        // GST TOTAL 
        doc.setFontSize(7);
        doc.text(`${GSTtotal}`, 182, 233, { align: "right" });

        // FINAL TOTAL 
        doc.setFontSize(7);
        doc.text(`(${RoundOff_Sign})  ${RoundOff_Value.toFixed(2)}`, 203, 215, { align: "right" });
        doc.text(Over_All_Discount.toFixed(2), 203, 221, { align: "right" });
        doc.text(Additional_Charge.toFixed(2), 203, 227, { align: "right" });
        doc.text(Final_Total, 203, 233, { align: "right" });

        // Amount in Words
        doc.setFontSize(8);
        const amountInWords = numberToWords(`${Final_Total}`);
        doc.setFont("helvetica", "bold").text("Amount in Words:", 8, 233);
        doc.setFont("helvetica", "normal").text(amountInWords, 33, 233);

        // GST BOX 
        // doc.roundedRect(12, 243, 90, 20, 2, 2);
        // BANK DETAILS BOX
        doc.roundedRect(130, 243, 70, 20, 2, 2);

        // GST DETAILS
        let GSTcolumnWidths = [13, 18, 13, 18, 13, 18];
        let GSTtableWidth = GSTcolumnWidths.reduce((a, b) => a + b, 0);

        let x = 15;
        let y = 243;

        // Draw rounded box
        doc.roundedRect(12, y, GSTtableWidth, 7 + gstData.length * 6, 2, 2);

        doc.setFont("helvetica", "bold");
        let GSTheaders = ["CGST %", "Value", "SGST %", "Value", "IGST %", "Value"];
        let headerX = 12;
        let headerY = y + 5;

        GSTheaders.forEach((header, index) => {
            doc.text(header, headerX + GSTcolumnWidths[index] / 2, headerY, { align: "center" });
            headerX += GSTcolumnWidths[index];
        });

        // Print data inside the box
        doc.setFont("helvetica", "normal");
        let dataY = y + 10;

        gstData.forEach((item) => {
            let x = 12;
            const values = [
                `${item.cgst}%`,
                `${(item.cgstValue || 0).toFixed(2)}`,
                `${item.sgst}%`,
                `${(item.sgstValue || 0).toFixed(2)}`,
                `${item.igst}%`,
                `${(item.igstValue || 0).toFixed(2)}`
            ];

            values.forEach((value, index) => {
                let alignOption = index % 2 === 0 ? "center" : "right";
                let textX = alignOption === "right"
                    ? x + GSTcolumnWidths[index] - 3
                    : x + GSTcolumnWidths[index] / 2;
                doc.text(value, textX, dataY, { align: alignOption });
                x += GSTcolumnWidths[index];
            });

            dataY += 6;
        });


        // BANK DETAILS
        doc.text("Bank   :", 132, 248);
        doc.text("Acc.No :", 132, 254);
        doc.text("IFSC   :", 132, 260);
        doc.text(`${BankDetails.BankName}`, 145, 248);
        doc.text(`${BankDetails.AccCode}`, 145, 254);
        doc.text(`${BankDetails.IFSC}`, 145, 260);

        // DECLARATION
        doc.setFontSize(8);
        doc.text("DECLARATION", 10, 273);
        doc.text("We declare that this invoice shows the actual price of the", 10, 278);
        doc.text("goods described and that all particulars are true and correct", 10, 283);

        // doc.text("For", 115, 273);
        // doc.text(CompanyDetails.Company_Name || '-', 145, 273);
        doc.text("For", 140, 269);
        doc.setFont("helvetica", "bold");
        doc.text(CompanyDetails.Company_Name || '-', 145, 269);
        doc.setFont("helvetica", "normal");

        doc.text("AUTHORIZED SIGNATORY", 170, 283, { align: "center" });

        doc.setFontSize(8);
        doc.text("This is Computer Generated Invoice", 105, 289, { align: "center" });

        // doc.save("invoice.pdf");
        // window.open(doc.output("bloburl"), "_blank");
        window.open(doc.output("bloburl"), "_blank", "width=900,height=900," + "resizable=yes,scrollbars=yes");
    };

    const QuotationCashBill = (BillNo, CompanyDetails, Header, dataArray, gstData, BankDetails) => {
        const doc = new jsPDF();

        doc.setDrawColor(0, 0, 0);
        doc.setLineWidth(0.2);

        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        doc.text(CompanyDetails.Company_Name || '-', 105, 10, { align: "center" });

        doc.setFontSize(7);
        doc.setFont("helvetica", "normal");
        doc.text(`${CompanyDetails.Address || '-'}, Ph.No: ${CompanyDetails.Phone || '-'} / ${CompanyDetails.Mobile || '-'}`, 105, 15, { align: "center" });
        doc.text(`GST In: ${CompanyDetails.GST_No || '-'}`, 105, 20, { align: "center" });
        doc.setDrawColor(0, 0, 0).setLineWidth(0.5).line(10, 25, 200, 25);

        doc.text(`Customer: ${Header.FullName}`, 15, 30);
        doc.text(`Bill No: ${Header.SalesNo}`, 160, 30);
        doc.text(`GSTIN No./Ph.no: ${Header.GSTNo} / ${Header.MobileNo}`, 15, 35);
        let salesDate = new Date(Header.SalesDate);
        let formattedDate = salesDate.toLocaleDateString('en-GB');
        formattedDate = formattedDate.replace(/\//g, '-');
        doc.text(`Date: ${formattedDate}`, 160, 35);
        // doc.text(`Date: ${Header.SalesDate}`, 160, 35);
        doc.setDrawColor(0, 0, 0).setLineWidth(0.5).line(10, 40, 200, 40);

        // Draw Table Headers
        doc.setLineWidth(0.5).line(10, 40, 200, 40);
        doc.setFont("helvetica", "bold").text("SNO.", 12, 45);
        doc.text("HSN/SAC", 25, 45);
        doc.text("DESCRIPTION", 50, 45);
        doc.text("QTY", 152, 45);
        doc.text("UOM", 192, 45);
        doc.line(10, 48, 200, 48);

        // Invoice Items
        let y = 52;
        let subtotal = 0;

        dataArray.forEach((item, index) => {
            doc.setFont("helvetica", "normal");
            doc.text(`${index + 1}`, 12, y);
            doc.text(`${item.HSN || '-'}`, 25, y);
            doc.text(`${item.itemName || '-'}`, 50, y);
            doc.text(`${item.Qunatity || 0}`, 152, y);
            doc.text(`${item.UOM || '-'}`, 192, y);
            y += 6;
            subtotal += item.TOTAL;
        });

        doc.line(10, y - 4, 200, y - 4);
        y += 2;

        let Ry = y;
        //Round-Off & Grand Total Section

        let RoundOff_Sign = dataArray[0].RoundOff_Sign;
        let RoundOff_Value = Number(dataArray[0].RoundOff_Value) || 0;
        let Over_All_Discount = Number(dataArray[0].Over_All_Discount) || 0;
        let Additional_Charge = Number(dataArray[0].Additional_Charge) || 0;
        let Final_Total = 0;

        Final_Total = (RoundOff_Sign === "+")
            ? (subtotal + (RoundOff_Value + Additional_Charge - Over_All_Discount))
            : (subtotal + (Additional_Charge - (RoundOff_Value + Over_All_Discount)));

        Final_Total = Final_Total.toFixed(2); // Convert to string only at the end

        // Grand Total display
        doc.setFont("helvetica", "bold").text("Grand Total", 150, Ry);
        doc.setFont("helvetica", "normal").text(Final_Total, 200 - doc.getTextWidth(Final_Total), Ry);


        doc.setFont("helvetica", "normal");
        // Amount in Words
        const amountInWords = numberToWords(`${Final_Total}`);

        doc.setFont("helvetica", "bold").text("Amount in Words:", 12, y);
        doc.setFont("helvetica", "normal").text(amountInWords, 40, y);

        y += 10;
        doc.text("Billed By / Packed By", 15, y);
        doc.setFont("helvetica", "normal");
        // doc.text("For", 210 / 2, y, { align: "center" });
        doc.text("For", 210 - 65, y);
        doc.setFont("helvetica", "bold");
        doc.text(CompanyDetails.Company_Name || '-', 210 - 60, y);
        // y += 10;
        //doc.text(BillNo, 15, y);
        y += 15;
        doc.setFont("helvetica", "normal");
        doc.text("Authorised Signatory", 210 - 60, y);
        y += 10;
        doc.text("Thank You Visit Again", 210 / 2, y, { align: "center" });

        // doc.save("document.pdf");
        // window.open(doc.output("bloburl"), "_blank");
        window.open(doc.output("bloburl"), "_blank", "width=900,height=900," + "resizable=yes,scrollbars=yes");
    };

    const QuotationInvoiceBill = (TSno, CompanyDetails, Header, dataArray, gstData, BankDetails) => {
        const doc = new jsPDF();

        const pageWidth = 210;
        const pageHeight = 297;
        const margin = 5;

        // Draw border
        doc.setDrawColor(0);
        doc.setLineWidth(0.3);
        doc.rect(margin, margin, pageWidth - 2 * margin, pageHeight - 2 * margin);

        // FIRST ROW BOX
        doc.rect(5, 5, 130, 35);
        doc.rect(135, 5, 70, 35);
        doc.rect(135, 5, 70, 10);
        doc.rect(135, 15, 30, 25);

        // SECOND ROW BOX
        doc.rect(5, 40, 200, 25);
        doc.rect(5, 40, 200 / 2, 25);

        // THIRD ROW BOX
        doc.rect(5, 75, 200, 135);

        // FOURTH ROW BOX
        doc.rect(5, 235, 200, 50);

        // TABLE BOXS
        doc.rect(5, 65, 10, 145);
        doc.rect(5, 65, 30, 145);
        doc.rect(5, 65, 90, 145);
        doc.rect(5, 65, 105, 145);
        doc.rect(5, 65, 118, 145);
        doc.rect(5, 65, 133, 170);
        doc.rect(5, 65, 153, 170);
        doc.rect(5, 65, 163, 145);
        doc.rect(5, 65, 179, 170);

        // Add some text
        doc.setFontSize(14);
        doc.setFont("helvetica", "bold");
        doc.text(CompanyDetails.Company_Name || '-', 8, 13);
        doc.setFontSize(8);
        doc.setFont("helvetica", "normal");
        doc.text(`${CompanyDetails.Address || '-'}`, 8, 20);
        doc.text(`Ph.No: ${CompanyDetails.Phone || '-'} / ${CompanyDetails.Mobile || '-'}`, 8, 25);
        doc.text(`Email Id: ${CompanyDetails.Email || '-'}`, 8, 30);
        doc.text(`GSTIN: ${CompanyDetails.GST_No || '-'}`, 8, 35);

        doc.setFontSize(12);
        doc.text("INVOICE", 170, 11, { align: "center" });

        doc.setFontSize(8);
        doc.text("Invoice #", 163, 20, { align: "right" });
        doc.text("Date", 163, 26, { align: "right" });
        doc.text("Payment Terms", 163, 32, { align: "right" });
        doc.text("Ref No", 163, 38, { align: "right" });

        let salesDate = new Date(Header.SalesDate);
        let formattedDate = salesDate.toLocaleDateString('en-GB');
        formattedDate = formattedDate.replace(/\//g, '-');

        doc.text(`${Header.SalesNo}`, 167, 20, { align: "left" });
        doc.text(`${formattedDate}`, 167, 26, { align: "left" });
        // doc.text(`${Header.SalesDate}`, 167, 26, { align: "left" });
        doc.text(`${Header.PaymentType}`, 167, 32, { align: "left" });
        doc.text(`${Header.RefNo}`, 167, 38, { align: "left" });


        // BILL TO
        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        doc.text("Bill To", 8, 45);
        doc.setFontSize(8);
        doc.text(`Mr/Ms ${Header.FullName}`, 8, 50);
        doc.setFont("helvetica", "normal");
        doc.text(`${Header.Address}. Phno : ${Header.MobileNo}`, 8, 55);
        doc.text(`GSTIN: ${Header.GSTNo}`, 8, 60);

        // SHIP TO
        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        doc.text("Ship To", 108, 45);
        doc.setFontSize(8);
        doc.text(`Mr/Ms ${Header.ShippingName || '-'}`, 108, 50);
        doc.setFont("helvetica", "normal");
        doc.text(`${Header.ShippingAddress || '-'}. Phno : ${Header.ShippingMobile || '-'}`, 108, 55);


        // TABLE DATA 
        doc.setFontSize(7);
        let startX = 5;
        let startY = 60 + 5;
        let rowHeight = 5;
        let columnWidths = [10, 20, 60, 15, 13, 15, 20, 10, 15, 20];

        // Draw table borders
        let currentX = startX;
        let currentY = startY;
        let VALUEtotal = 0;
        let GSTtotal = 0;
        let subtotal = 0;

        const headers = ["S.No", "HSN/SAC", "DESCRIPTION", "QTY", "UOM", "PRICE", "VALUE", "GST", "GSTV", "TOTAL"];
        headers.forEach((header, i) => {
            let textX = currentX + (i === 2 ? 2 : columnWidths[i] / 2);
            let alignment = i === 2 ? "left" : (i >= 5 && [5, 6, 8, 9].includes(i)) ? "right" : "center";
            doc.text(header, alignment === "right" ? currentX + columnWidths[i] - 2 : textX, currentY + 7, { align: alignment });
            currentX += columnWidths[i];
        });

        let data = [];

        dataArray.forEach((item, index) => {
            data.push([
                `${(data.length + 1).toString()}`,
                `${item.HSN || '-'}`,
                `${item.itemName || '-'}`,
                `${(item.Qunatity || 0).toString()}`,
                `${item.UOM || '-'}`,
                `${('-' || 0)}`,
                `${('-' || 0)}`,
                `${('-' || 0)}`,
                `${('-' || 0)}`,
                `${('-' || 0)}`,
                // `${(item.Price || 0).toFixed(2)}`,
                // `${((item.Price || 0) * (item.Qunatity || 0)).toFixed(2)}`,
                // `${item.IGST_percentage !== undefined ? item.IGST_percentage + '%' : '-'}`,
                // `${(item.IGST_value || 0).toFixed(2)}`,
                // `${(item.TOTAL || 0).toFixed(2)}`

            ]);
        });

        currentY += 10;
        data.forEach((row) => {
            currentX = startX;
            let rowHeightDynamic = rowHeight;

            row.forEach((cell, i) => {
                let textX = currentX + (i === 2 ? 2 : columnWidths[i] / 2);
                let alignment = i === 2 ? "left" : [5, 6, 8, 9].includes(i) ? "right" : "center";

                if (i === 2) {
                    let wrappedText = doc.splitTextToSize(cell, columnWidths[i] - 4);
                    doc.text(wrappedText, textX, currentY + 5, { align: "left" });
                    rowHeightDynamic = Math.max(rowHeightDynamic, wrappedText.length * rowHeight - 3);
                } else {
                    doc.text(cell, alignment === "right" ? currentX + columnWidths[i] - 2 : textX, currentY + 5, { align: alignment });
                }

                currentX += columnWidths[i];
            });

            currentY += rowHeightDynamic;

            VALUEtotal += parseFloat(row[6]) || 0;
            GSTtotal += parseFloat(row[8]) || 0;
            // subtotal += parseFloat(row[9]) || 0;
        });

        subtotal = 0;
        dataArray.forEach(item => {
            subtotal += parseFloat(item.TOTAL) || 0;
        });


        let RoundOff_Sign = dataArray[0].RoundOff_Sign;
        let RoundOff_Value = Number(dataArray[0].RoundOff_Value) || 0;
        let Over_All_Discount = Number(dataArray[0].Over_All_Discount) || 0;
        let Additional_Charge = Number(dataArray[0].Additional_Charge) || 0;
        let Final_Total = 0;

        Final_Total = (RoundOff_Sign === "+")
            ? (subtotal + (RoundOff_Value + Additional_Charge - Over_All_Discount))
            : (subtotal + (Additional_Charge - (RoundOff_Value + Over_All_Discount)));


        VALUEtotal = VALUEtotal.toFixed(2);
        GSTtotal = GSTtotal.toFixed(2);
        subtotal = subtotal.toFixed(2);
        Final_Total = Final_Total.toFixed(2);

        doc.setFontSize(9);
        doc.text("Round Off:", 137, 215, { align: "right" });
        doc.text("Discount:", 137, 220, { align: "right" });
        doc.text("Other Charges:", 137, 225, { align: "right" });

        // VALUE TOTAL 
        doc.setFontSize(7);
        doc.text(`${VALUEtotal}`, 157, 233, { align: "right" });

        // GST TOTAL 
        doc.setFontSize(7);
        doc.text(`${GSTtotal}`, 182, 233, { align: "right" });

        // FINAL TOTAL 
        doc.setFontSize(7);
        doc.text(`-`, 203, 215, { align: "right" });
        doc.text(`-`, 203, 220, { align: "right" });
        doc.text(`-`, 203, 225, { align: "right" });
        doc.text(Final_Total, 203, 233, { align: "right" });


        // doc.text("Amount in Words: Three Thousand Three Hundred Forty Five Only", 8, 233);

        doc.setFontSize(8);
        const amountInWords = numberToWords(`${Final_Total}`);
        doc.setFont("helvetica", "bold").text("Amount in Words:", 8, 233);
        doc.setFont("helvetica", "normal").text(amountInWords, 33, 233);

        // GST BOX 
        // doc.roundedRect(12, 243, 90, 20, 2, 2);
        // BANK DETAILS BOX
        doc.roundedRect(130, 243, 70, 20, 2, 2);

        // GST DETAILS
        let GSTcolumnWidths = [13, 18, 13, 18, 13, 18];
        let GSTtableWidth = GSTcolumnWidths.reduce((a, b) => a + b, 0);

        let x = 15;
        let y = 243;

        // Draw rounded box
        doc.roundedRect(12, y, GSTtableWidth, 7 + gstData.length * 6, 2, 2);

        doc.setFont("helvetica", "bold");
        let GSTheaders = ["CGST %", "Value", "SGST %", "Value", "IGST %", "Value"];
        let headerX = 12;
        let headerY = y + 5;

        GSTheaders.forEach((header, index) => {
            doc.text(header, headerX + GSTcolumnWidths[index] / 2, headerY, { align: "center" });
            headerX += GSTcolumnWidths[index];
        });

        // Print data inside the box
        doc.setFont("helvetica", "normal");
        let dataY = y + 10;

        gstData.forEach((item) => {
            let x = 12;
            const values = [
                `${item.cgst}%`,
                `${(item.cgstValue || 0).toFixed(2)}`,
                `${item.sgst}%`,
                `${(item.sgstValue || 0).toFixed(2)}`,
                `${item.igst}%`,
                `${(item.igstValue || 0).toFixed(2)}`
            ];

            values.forEach((value, index) => {
                let alignOption = index % 2 === 0 ? "center" : "right";
                let textX = alignOption === "right"
                    ? x + GSTcolumnWidths[index] - 3
                    : x + GSTcolumnWidths[index] / 2;
                doc.text(value, textX, dataY, { align: alignOption });
                x += GSTcolumnWidths[index];
            });

            dataY += 6;
        });


        // BANK DETAILS
        doc.text("Bank   :", 132, 248);
        doc.text("Acc.No :", 132, 254);
        doc.text("IFSC   :", 132, 260);
        doc.text(`${BankDetails.BankName}`, 145, 248);
        doc.text(`${BankDetails.AccCode}`, 145, 254);
        doc.text(`${BankDetails.IFSC}`, 145, 260);

        // DECLARATION
        doc.setFontSize(8);
        doc.text("DECLARATION", 10, 273);
        doc.text("We declare that this invoice shows the actual price of the", 10, 278);
        doc.text("goods described and that all particulars are true and correct", 10, 283);

        // doc.text("For", 115, 273);
        // doc.text(CompanyDetails.Company_Name || '-', 145, 273);
        doc.text("For", 140, 269);
        doc.setFont("helvetica", "bold");
        doc.text(CompanyDetails.Company_Name || '-', 145, 269);
        doc.setFont("helvetica", "normal");

        doc.text("AUTHORIZED SIGNATORY", 170, 283, { align: "center" });

        doc.setFontSize(8);
        doc.text("This is Computer Generated Invoice", 105, 289, { align: "center" });

        // doc.save("invoice.pdf");
        // window.open(doc.output("bloburl"), "_blank");
        window.open(doc.output("bloburl"), "_blank", "width=900,height=900," + "resizable=yes,scrollbars=yes");
    };

    const GodownPassBill = (CompanyDetails, Header, dataArray) => {
        const doc = new jsPDF();

        doc.setDrawColor(0, 0, 0);
        doc.setLineWidth(0.2);

        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        doc.text(CompanyDetails.Company_Name || '-', 105, 10, { align: "center" });

        doc.setFontSize(7);
        doc.setFont("helvetica", "normal");
        doc.text(`${CompanyDetails.Address || '-'}, Ph.No: ${CompanyDetails.Phone || '-'} / ${CompanyDetails.Mobile || '-'}`, 105, 15, { align: "center" });
        doc.text(`GST In: ${CompanyDetails.GST_No || '-'}`, 105, 20, { align: "center" });

        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        doc.text('Godown Pass', 105, 27, { align: "center" });
        doc.setDrawColor(0, 0, 0).setLineWidth(0.5).line(10, 29, 200, 29);

        doc.setFontSize(7);
        doc.setFont("helvetica", "normal");
        doc.text(`Customer: ${Header.FullName}`, 15, 33);
        doc.text(`Bill No: ${Header.SalesNo}`, 160, 33);
        doc.text(`Mobile No: ${Header.MobileNo}`, 15, 38);
        doc.text(`GPass No: ${(Header.GodownPassNo || '-')}`, 160, 38);
        doc.setDrawColor(0, 0, 0).setLineWidth(0.5).line(10, 40, 200, 40);

        doc.setLineWidth(0.5).line(10, 40, 200, 40);
        doc.setFont("helvetica", "bold").text("SNO.", 12, 45);
        doc.text("REQUEST LOC", 25, 45);
        doc.text("SENDING LOC", 50, 45);
        doc.text("DESCRIPTION", 80, 45);
        doc.text("QTY", 160, 45);
        doc.text("UOM", 180, 45);
        doc.line(10, 48, 200, 48);

        // Invoice Items
        let y = 52;
        dataArray.forEach((item, index) => {
            doc.setFont("helvetica", "normal");
            doc.text(`${index + 1}`, 12, y);
            doc.text(`${item.RequestLoc || '-'}`, 25, y);
            doc.text(`${item.SendLoc || '-'}`, 50, y);
            // doc.text(`${item.HSN || '-'}`, 30, y);
            doc.text(`${item.itemName || '-'}`, 80, y);
            doc.text(`${item.Qunatity || 0}`, 160, y);
            doc.text(`${item.UOM || '-'}`, 180, y);
            y += 6;
        });

        doc.line(10, y - 4, 200, y - 4);

        y += 10;
        doc.text("Billed By / Packed By", 15, y);
        doc.setFont("helvetica", "normal");
        doc.text("Authorised Signatory", 210 - 60, y);

        // doc.save("document.pdf");
        // window.open(doc.output("bloburl"), "_blank");
        window.open(doc.output("bloburl"), "_blank", "width=900,height=900," + "resizable=yes,scrollbars=yes");
    };

    const numberToWords = (num) => {
        const ones = [
            "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
            "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"
        ];
        const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

        if (num === 0) return "Zero Rupees Only";

        const convert = (n) => {
            if (n < 20) return ones[n];
            if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? " " + ones[n % 10] : "");
            if (n < 1000) return ones[Math.floor(n / 100)] + " Hundred" + (n % 100 ? " and " + convert(n % 100) : "");
            if (n < 100000) return convert(Math.floor(n / 1000)) + " Thousand" + (n % 1000 ? " " + convert(n % 1000) : "");
            if (n < 10000000) return convert(Math.floor(n / 100000)) + " Lakh" + (n % 100000 ? " " + convert(n % 100000) : "");
            return convert(Math.floor(n / 10000000)) + " Crore" + (n % 10000000 ? " " + convert(n % 10000000) : "");
        };

        // Handling decimal values (paise)
        let [rupees, paise] = num.toString().split(".");
        rupees = parseInt(rupees);
        paise = paise ? parseInt(paise.padEnd(2, "0")) : 0; // Convert paise to 2 digits

        let words = convert(rupees) + " Rupees";
        if (paise > 0) {
            words += " and " + convert(paise) + " Paise";
        }

        return words + " Only";
    };

    const BillTypeChange = (value) => {
        setShowLoader(true);
        if (value === "INVOICE_BILL" || value === "QUOTATION_Cash") {
            if (EnteredDetails.MobileNumber === null || EnteredDetails.MobileNumber === '-' || EnteredDetails.MobileNumber.length < 5) {
                AlertMsg("info", "Please enter a valid mobile number to change the bill type.!", 3);
                mobileRef.current.focus();
                setShowLoader(false);
                return false;
            }
        }
        setEnteredDetails(prevDetails => ({ ...prevDetails, BillType: value, }));
        if (value) {
            const data = { type: "BillNumberLoad", BillType: value }
            axios.post(BASE_URL + '/SalesEntryApi', data)
                .then(response => {
                    setLastBillNo(response.data.message.LastBillNo);
                }).catch(error => {
                    AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
                }).finally(() => {
                    setShowLoader(false);
                });
        } else {
            setShowLoader(false);
        }
    }

    const handleQuotationTypeChange = (e) => {
        const selectedValue = e.target.value;
        setEnteredDetails(prevDetails => ({ ...prevDetails, BillType: selectedValue }));
    };

    const handleQuotationPrintTypeChange = (e) => {
        const selectedValue = e.target.value;
        setQuotationPrintType(selectedValue);
    };

    const [draggedRowIndex, setDraggedRowIndex] = useState(null);

    const handleDragStart = (index) => {
        setDraggedRowIndex(index);
    };

    const handleDragOver = (e) => {
        e.preventDefault(); // Required to allow dropping
    };

    const handleDrop = (index) => {
        if (draggedRowIndex === null || draggedRowIndex === index) return;

        const updatedRows = [...rows];
        const [movedRow] = updatedRows.splice(draggedRowIndex, 1);
        updatedRows.splice(index, 0, movedRow);

        setRows(updatedRows);
        setDraggedRowIndex(null);
    };

    const handleCheckboxChange = (index) => {
        setCheckedItems((prevCheckedItems) => {
            const newCheckedItems = { ...prevCheckedItems, [index]: !prevCheckedItems[index] };
            const newRows = rows.map((row, i) => {
                if (i === index) {
                    const updatedRow = {
                        ...row,
                        checked: newCheckedItems[i] ? 1 : 0,
                    };
                    return updatedRow;
                }
                return row;
            });
            setRows(newRows);
            return newCheckedItems;
        });
    };

    const [isFullScreen, setIsFullScreen] = useState(false);

    const toggleFullScreen = () => {
        if (screenfull.isEnabled) {
            screenfull.toggle();
            setIsFullScreen(!isFullScreen);
        }
    };

    const ItemQtyConvertion = () => {
        setSpinning(true);

        const data = {
            type: "ItemQuantityTransfer",
            Location: EnteredDetails.Location,
            ItemCode: ItemDetails.Item,
            UserID: UserID,

        }
        axios.post(BASE_URL + '/CommonApi', data)
            .then(response => {
                AlertMsg("success", response?.data?.message.msg || "Item quantity successfully converted.!", 2);
                setProductListData(response.data.message.Product);
                productRef?.current?.focus();
                setItemDetails({ ...ItemDetails, Item: null, QTY: null })
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    };

    const [ShippingAddressModalOpen, setShippingAddressModalOpen] = useState(false);

    const ShipingAddress = (e) => {
        const selectedValue = e.target.value;
        if (selectedValue === "NEW") {
            setShippingAddressModalOpen(true);
        }
    };
    const scrollRef = useRef(null);
    const visibleItems = 500;
    const scrollStep = 15 * 32;

    const handleDropdownVisibleChange = (open) => {
        if (open) {
            setTimeout(() => {
                const container = document.querySelector('.rc-virtual-list-holder');
                if (container) {
                    scrollRef.current = container;
                }

                document.addEventListener('keydown', handleGlobalKeyDown);
            }, 100);
        } else {
            document.removeEventListener('keydown', handleGlobalKeyDown);
        }
    };

    const handleGlobalKeyDown = (e) => {
        if (!scrollRef.current) return;

        if (e.key === 'PageDown') {
            e.preventDefault();
            scrollRef.current.scrollTop += scrollStep;
        } else if (e.key === 'PageUp') {
            e.preventDefault();
            scrollRef.current.scrollTop -= scrollStep;
        }
    };



    return (
        <>
            {contextHolder}
            <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={spinning} >
                <CircularProgress color="inherit" />
            </Backdrop>
            <ItemRateModel />
            <ShortcutModel />
            <ROLModel />

            <div style={{ backgroundColor: '#F4F4F4', margin: '0' }}>
                {/* HEADING SECTION */}
                {!isFullScreen && (
                    <>
                        <div style={{ float: "left", marginBottom: "0.5%", marginTop: "0.5%" }}>
                            &emsp;
                            <Chip size="small" icon={<Reply />} label="Back" onClick={() => navigate(-1)} />
                            &emsp;
                            <Chip size="small" icon={<Refresh />} label="Refresh" onClick={() => window.location.reload()} />
                            &emsp;
                            <Chip size="small" icon={<Home />} label="Home" onClick={() => navigate("/Dashboard")} />
                        </div>
                        <div>
                            <div style={{ position: 'absolute', top: '3%', right: '47%', display: 'flex', flexDirection: 'column', alignItems: 'center', fontSize: '10px', color: '#555', }}>
                                <center>
                                    <b style={{ fontSize: '12px' }}>
                                        <h6><b>Sales Entry</b></h6>
                                    </b>
                                </center>
                            </div>
                        </div>
                        <Divider variant="dashed" style={{ borderColor: '#1677ff', marginBottom: '1px', boxShadow: '0 2px 4px rgba(0, 0, 0, 1)' }} />
                    </>
                )}

                {/* CUSTOMER DETAILS HEADING SECTION */}
                <div style={{ padding: '5px', backgroundColor: '#F4F4F4', margin: '0 7px' }}>
                    <div className='row'>
                        <div className='col-sm-3'>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <small style={{ color: "#000000" }}>
                                    <b>Ledger Name</b>
                                </small>
                                &nbsp;
                                <Text onClick={SalesDataLoad}>
                                    <Tooltip title="Reload Customer List" color={"blue"}>
                                        <small style={{ color: "#1677ff" }}><b><ReloadOutlined /> Reload</b></small>
                                    </Tooltip>
                                </Text>
                                &emsp;
                                <Text onClick={() => setIsCustomerModalOpen(true)}>
                                    <Tooltip title="Add New Customer" color={"blue"}>
                                        <small style={{ color: "#1677ff" }}><b><PlusOutlined /> Add </b></small>
                                    </Tooltip>
                                </Text>
                                &nbsp;
                            </div>
                            <Select
                                style={{ width: '100%' }}
                                dropdownStyle={{ minWidth: 400 }}
                                placeholder="Customer Name"
                                showSearch
                                optionFilterProp="label"
                                value={EnteredDetails.Name}
                                onChange={(value) => {
                                    if (value && value !== "New") {
                                        CustomerDetailsLoad(value, 'CustomerID');
                                    } else if (value && value === "New") {
                                        E_nameRef.current?.focus();
                                        setEnteredDetails(prevDetails => ({ ...prevDetails, Name: value }))
                                    }
                                }}
                                allowClear
                                required
                                // onBlur={() => {}}
                                ref={nameRef}
                                onKeyDown={(e) => {
                                    if (EnteredDetails.Name && EnteredDetails.Name !== "New") {
                                        handleKeyDown(e, refNoRef, null, false)
                                    } else {
                                        handleKeyDown(e, E_nameRef, null, false)
                                    }
                                }}
                            >
                                <Option value={"New"} label="Walk-In Customer">Walk-In Customer</Option>
                                {CustomersListData && CustomersListData.length > 0 ? (
                                    CustomersListData.map((row) => (
                                        <Option 
                                            key={row.Value} 
                                            value={row.Value} 
                                            label={`${row.Code || ''} ${row.Name || ''} ${row.Mobile && String(row.Mobile).toUpperCase() !== 'NULL' ? row.Mobile : ''} ${row.Address1 && String(row.Address1).toUpperCase() !== 'NULL' ? row.Address1 : ''}`}
                                        >
                                            <div style={{ display: 'flex', flexDirection: 'column', padding: '2px 0' }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                    <span style={{ fontWeight: 'bold', color: '#111' }}>
                                                        {row.Code && String(row.Code).trim() !== '' && String(row.Code).toUpperCase() !== 'NULL' ? `${row.Code} - ` : ''}
                                                        {row.Name}
                                                    </span>
                                                    <span style={{ color: '#1677ff', fontSize: '11px' }}>{row.Mobile && String(row.Mobile).trim() !== '' && String(row.Mobile).toUpperCase() !== 'NULL' ? row.Mobile : '-'}</span>
                                                </div>
                                                <div style={{ color: '#666', fontSize: '11px', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                    {row.Address1 && String(row.Address1).trim() !== '' && String(row.Address1).toUpperCase() !== 'NULL' ? row.Address1 : '-'}
                                                </div>
                                            </div>
                                        </Option>
                                    ))
                                ) : null}
                            </Select>
                        </div>
                        {EnteredDetails.Name === "New" && (
                            <div className="col-sm-2">
                                <small style={{ color: "#000000" }}><b>Enter Name</b></small>
                                <Input
                                    placeholder="Name"
                                    allowClear='true'
                                    value={EnteredDetails.NewName}
                                    onChange={(e) => {
                                        const input = e.target.value.toUpperCase();
                                        const truncatedInput = input.slice(0, 30);
                                        if (truncatedInput.length > 30) {
                                            AlertMsg('warning', 'The input will only allow values up to 30 characters.', 1);
                                        }
                                        setEnteredDetails({ ...EnteredDetails, NewName: truncatedInput })
                                    }}
                                    // onBlur={(e) => {
                                    //     const trimmedValue = e.target.value.trim();
                                    //     if (trimmedValue) {
                                    //         CustomerDetailsLoad(trimmedValue, 'CustomerName');
                                    //     }
                                    // }}
                                    ref={E_nameRef}
                                    onKeyDown={(e) => handleKeyDown(e, mobileRef, nameRef, false)}
                                />
                            </div>
                        )}
                        <div className="col-sm-7">
                            <div className='row'>
                                <div className="col-sm-6">
                                    <div className="row">
                                        <div className="col-md-4 col-4">
                                            <small style={{ color: "#000000" }}><b>Mobile No</b></small>
                                            <br />
                                            <Input
                                                style={{ width: "100%" }}
                                                placeholder="Mobile Number"
                                                allowClear='true'
                                                value={EnteredDetails.MobileNumber}
                                                onChange={(e) => {
                                                    const input = e.target.value;
                                                    const numbersOnly = input.replace(/\D/g, '');
                                                    const truncatedInput = numbersOnly.slice(0, 10);
                                                    if (numbersOnly.length > 10) {
                                                        AlertMsg('warning', 'The input will only allow values up to 10 characters.', 1);
                                                    }
                                                    setEnteredDetails({ ...EnteredDetails, MobileNumber: truncatedInput })
                                                }}
                                                ref={mobileRef}
                                                onKeyDown={(e) => {
                                                    if (EnteredDetails.Name && EnteredDetails.Name !== "New") {
                                                        handleKeyDown(e, GSTRef, nameRef, false)
                                                    } else {
                                                        handleKeyDown(e, GSTRef, E_nameRef, false)
                                                    }
                                                }}
                                                onBlur={(e) => {
                                                    const trimmedValue = e.target.value.trim();
                                                    if (trimmedValue && trimmedValue.length === 10) {
                                                        CustomerDetailsLoad(trimmedValue, 'CustomerMobileNo');
                                                    }
                                                }}
                                            />
                                        </div>
                                        <div className="col-md-4 col-4">
                                            <small style={{ color: "#000000" }}><b>GST NO</b></small>
                                            <br />
                                            <Input
                                                style={{ width: "100%" }}
                                                placeholder="GST NO"
                                                allowClear='true'
                                                value={EnteredDetails.GSTNO}
                                                onChange={(e) => {
                                                    const input = e.target.value.toUpperCase();
                                                    const truncatedInput = input.slice(0, 15);
                                                    if (input.length > 15) {
                                                        AlertMsg('warning', 'The input will only allow values up to 15 characters.', 1);
                                                    }
                                                    setEnteredDetails({ ...EnteredDetails, GSTNO: truncatedInput })
                                                }}
                                                ref={GSTRef}
                                                onKeyDown={(e) => handleKeyDown(e, AddressRef, mobileRef, false)}
                                                onBlur={(e) => {
                                                    const input = e.target.value.toUpperCase();
                                                    const truncatedInput = input.slice(0, 15);

                                                    if (truncatedInput) {
                                                        if (gstEnabled === "true") {
                                                            AlertMsg('info', 'Calling GST Details Getting API', 3);
                                                        }
                                                    }
                                                }}
                                            />
                                        </div>
                                        <div className="col-md-4 col-4">
                                            <small style={{ color: "#000000" }}><b>Bill Type</b></small>
                                            <br />
                                            <Select
                                                style={{ width: "100%" }}
                                                placeholder="Bill Type"
                                                showSearch
                                                optionFilterProp="label"
                                                value={isQuotation ? 'QUOTATION' : EnteredDetails.BillType}
                                                onChange={(value) => {
                                                    if (value === 'QUOTATION') {
                                                        BillTypeChange('QUOTATION_Cash', 'True');
                                                    } else {
                                                        BillTypeChange(value, 'True');
                                                    }
                                                }}
                                                allowClear
                                                ref={BillTypeRef}
                                                onKeyDown={(e) => handleKeyDown(e, productRef, refNoRef, false)}
                                                disabled={ZeroStockAddedTable}
                                            >
                                                <Option value="CASH_BILL">Cash Bill</Option>
                                                <Option value="INVOICE_BILL">Invoice Bill</Option>
                                                <Option value="QUOTATION">Quotation</Option>
                                            </Select>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-6">
                                    <div className="row">
                                        {(EnteredDetails.BillType === 'QUOTATION_Cash' || EnteredDetails.BillType === 'QUOTATION_Invoice') && (
                                            <>
                                                <div className="col-sm-3 col-4">
                                                    <small style={{ color: "#000000" }}><b>Quotation Type</b></small>
                                                    <br />
                                                    <Radio.Group
                                                        // style={{ display: 'flex', gap: 2 }}
                                                        onChange={handleQuotationTypeChange}
                                                        defaultValue={EnteredDetails.BillType}
                                                    >
                                                        <Radio value="QUOTATION_Cash">cash</Radio>
                                                        <Radio value="QUOTATION_Invoice">invoice</Radio>
                                                    </Radio.Group>
                                                </div>
                                                {TempSalesNo && (
                                                    <div className="col-sm-3 col-4">
                                                        <small style={{ color: "#000000" }}><b>Quo Print Type</b></small>
                                                        <br />
                                                        <Radio.Group
                                                            // style={{ display: 'flex', gap: 16 }}
                                                            onChange={handleQuotationPrintTypeChange}
                                                            defaultValue="REPRINT"
                                                        >
                                                            <Radio value="NEW">New</Radio>
                                                            <Radio value="REPRINT">Re Print</Radio>
                                                        </Radio.Group>
                                                    </div>
                                                )}
                                            </>
                                        )}
                                        {(EnteredDetails.BillType === 'INVOICE_BILL' || EnteredDetails.BillType === 'QUOTATION_Invoice') && (
                                            <div className="col-sm-3 col-4">
                                                <small style={{ color: "#000000" }}><b>Shiping Address</b></small>
                                                <br />
                                                <Radio.Group
                                                    onChange={ShipingAddress}
                                                    defaultValue={"SAME"}
                                                >
                                                    <Radio value="SAME">Same</Radio>
                                                    <Radio value="NEW" onClick={() => setShippingAddressModalOpen(true)}>New</Radio>
                                                </Radio.Group>
                                            </div>
                                        )}
                                        <div className="col-sm-3">
                                            <br />
                                            <Button
                                                color="cyan"
                                                variant="solid"
                                                shape="round"
                                                onClick={() => setViewAllHeaders(!ViewAllHeaders)}
                                            >
                                                {!ViewAllHeaders ? (
                                                    <>
                                                        <VisibilityIcon />{" "}View All
                                                    </>
                                                ) : (
                                                    <>
                                                        <VisibilityOffIcon />{" "}Hide All
                                                    </>
                                                )}
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className='row'>
                        {ViewAllHeaders && (
                            <>
                                <div className="col-sm-2">
                                    <small style={{ color: "#000000" }}><b>Address</b></small>
                                    <TextArea
                                        rows={1}
                                        placeholder="Address"
                                        value={EnteredDetails.Address}
                                        onChange={(e) => {
                                            const input = e.target.value;
                                            setEnteredDetails({ ...EnteredDetails, Address: input })
                                        }}
                                        ref={AddressRef}
                                        onKeyDown={(e) => handleKeyDown(e, locationRef, GSTRef, false)}
                                    />
                                </div>
                                <div className="col-sm-2 col-4">
                                    <small style={{ color: "#000000" }}><b>Location</b></small>
                                    <Select
                                        style={{ width: '100%' }}
                                        placeholder="Location"
                                        showSearch
                                        optionFilterProp="label"
                                        value={EnteredDetails.Location}
                                        // onChange={(value) => setEnteredDetails(prevDetails => ({ ...prevDetails, Location: value })) }
                                        onChange={LocationChange}
                                        allowClear
                                        required
                                        ref={locationRef}
                                        onKeyDown={(e) => handleKeyDown(e, refNoRef, AddressRef, false)}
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
                                <div className="col-sm-2 col-4">
                                    <small style={{ color: "#000000" }}><b>Reference No</b></small>
                                    <Input
                                        placeholder="Reference No"
                                        allowClear='true'
                                        value={EnteredDetails.ReferenceNo}
                                        onChange={(e) => setEnteredDetails({ ...EnteredDetails, ReferenceNo: e.target.value.toUpperCase() })}
                                        ref={refNoRef}
                                        onKeyDown={(e) => handleKeyDown(e, BillTypeRef, locationRef, false)}
                                    />
                                </div>
                            </>
                        )}
                    </div>
                </div>

                <div style={{ padding: '5px', backgroundColor: '#F4F4F4', margin: '0 7px' }}>
                    <div className='row'>
                        <div className='col-md-10'>
                            {/* PRODUCT ADDING SECTION */}
                            <div>
                                {QuotationPrintType == "NEW" && (
                                    <div className='row mb-3'>
                                        <div className="col-md-7 col-8">
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <small style={{ color: "#000000" }}><b>Product <b className="text-danger"> *</b></b></small>

                                                {(ItemDetails.Item || selectedRowIndex !== null) && (
                                                    <>
                                                        <div>
                                                            <b style={{ fontSize: '12px' }}>F1: </b>
                                                            <span style={{ color: '#ff4500', fontSize: '12px', fontWeight: 'bold' }}>
                                                                {(ItemDetails.Price1 || priceMapping['F1']) || <Spin spinning={true} size="small" />}
                                                            </span>
                                                            {" | "}
                                                            <b style={{ fontSize: '12px' }}>F2: </b>
                                                            <span style={{ color: '#ff4500', fontSize: '12px', fontWeight: 'bold' }}>
                                                                {(ItemDetails.Price2 || priceMapping['F2']) || <Spin spinning={true} size="small" />}
                                                            </span>
                                                            {" | "}
                                                            <b style={{ fontSize: '12px' }}>F3: </b>
                                                            <span style={{ color: '#ff4500', fontSize: '12px', fontWeight: 'bold' }}>
                                                                {(ItemDetails.Price3 || priceMapping['F3']) || <Spin spinning={true} size="small" />}
                                                            </span>
                                                            {" | "}
                                                            <b style={{ fontSize: '12px' }}>F4: </b>
                                                            <span style={{ color: '#ff4500', fontSize: '12px', fontWeight: 'bold' }}>
                                                                {(ItemDetails.Price4 || priceMapping['F4']) || <Spin spinning={true} size="small" />}
                                                            </span>
                                                        </div>
                                                    </>
                                                )}

                                                {ItemDetails.Item && (
                                                    <>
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
                                                    </>
                                                )}
                                            </div>
                                            {/* <Select
                                                        listHeight={visibleItems}
                                                        onDropdownVisibleChange={handleDropdownVisibleChange}
                                                        filterOption={(input, option) =>
                                                            (option?.children ?? '').toLowerCase().includes(input.toLowerCase())
                                                        }
                                                        style={{ width: '100%' }}
                                                        placeholder="Product"
                                                        value={ItemDetails.Item}
                                                        onChange={ItemChange}
                                                        onSearch={(value) => setItemDetails({ ...ItemDetails, Item: value })}
                                                        showSearch
                                                        optionFilterProp="label"
                                                        allowClear='true'
                                                        required
                                                        ref={productRef}
                                                        onKeyDown={(e) => {
                                                            if (e.ctrlKey && e.key === 'ArrowRight') {
                                                                QtyRef.current.focus();
                                                            } else if (e.ctrlKey && e.key === 'ArrowLeft') {
                                                                BillTypeRef.current.focus();
                                                            } else {
                                                                handleKeyDown(e, QtyRef, BillTypeRef, false)
                                                            }
                                                        }}
                                                    >
                                                        {ProductListData && ProductListData.length > 0 ? (
                                                            ProductListData.sort((a, b) => a.Label.localeCompare(b.Label)).map((row) => (
                                                                <Option key={row.Value} value={row.Value} label={row.Label}>
                                                                    {row.Label}
                                                                </Option>
                                                            ))
                                                        ) : (
                                                            <></>
                                                        )}
                                                    </Select> */}

                                            <PaginatedDropdown
                                                placeholder="Product"
                                                value={ItemDetails.Item}
                                                onChange={ItemChange}
                                                onSearch={(val) => setItemDetails({ ...ItemDetails, Item: val })}
                                                ItemList={ProductListData}
                                                nextRef={QtyRef}
                                                SelectIsOpen={SelectIsOpen}
                                                onKeyDown={(e) => {
                                                    if (e.ctrlKey && e.key === "ArrowRight") {
                                                        e.preventDefault();
                                                        QtyRef.current?.focus();
                                                        setSelectIsOpen(false);
                                                    } else if (e.ctrlKey && e.key === "ArrowLeft") {
                                                        e.preventDefault();
                                                        BillTypeRef.current?.focus();
                                                        setSelectIsOpen(false);
                                                    } else {
                                                        productRef.current?.handleKeyDownInternal?.(e);
                                                        setSelectIsOpen(true);
                                                        // OR if you keep handleKeyDown in parent:
                                                        handleKeyDown(e, QtyRef, BillTypeRef, false);
                                                    }
                                                }}
                                                ref={productRef}
                                            />
                                        </div>
                                        <div className="col-md-3 col-4">
                                            <small style={{ color: "#000000" }}><b>Quantity <b className="text-danger"> *</b></b></small>
                                            <Input
                                                style={{ width: '100%' }}
                                                placeholder="Quantity"
                                                value={ItemDetails.QTY}
                                                onChange={(e) => {
                                                    const input = e.target.value.toUpperCase();
                                                    // const numbersOnly = input.replace(/\D/g, '');
                                                    let numbersOnly = input.replace(/[^0-9.]/g, '');
                                                    const truncatedInput = numbersOnly.slice(0, 10);
                                                    if (numbersOnly.length > 10) {
                                                        AlertMsg('warning', 'The input will only allow values up to 10 characters.', 1);
                                                    } else if (truncatedInput > Number(ItemStockDetails)) {
                                                        if (!['QUOTATION_Cash', 'QUOTATION_Invoice'].includes(EnteredDetails.BillType)) {
                                                            if (Conversion_Available === 1) {
                                                                Swal.fire({
                                                                    icon: 'question',
                                                                    text: "Do you  want Convert this item's quantity from the this item other UOM to this UOM.?",
                                                                    showCancelButton: true,
                                                                    confirmButtonText: "Convert",
                                                                }).then((result) => {
                                                                    if (result.isConfirmed) {
                                                                        ItemQtyConvertion();
                                                                    }
                                                                });
                                                                return false;
                                                            } else {
                                                                AlertMsg('warning', 'Entered quantity is greater than available stock!', 2);
                                                                setItemDetails({ ...ItemDetails, QTY: null });
                                                                return false;
                                                            }
                                                        }
                                                    } else if (truncatedInput === "0") {
                                                        AlertMsg('warning', 'Enter Minimum One Quantity.!', 2);
                                                        setItemDetails({ ...ItemDetails, QTY: null });
                                                        return false;
                                                    }
                                                    setItemDetails({ ...ItemDetails, QTY: truncatedInput });
                                                }}
                                                allowClear='true'
                                                ref={QtyRef}
                                                onKeyDown={(e) => {
                                                    handleKeyDown(e, AddBTnRef, productRef, false)
                                                    if (e.ctrlKey && e.key === 'ArrowRight') {
                                                        AddBTnRef.current.focus();
                                                    } else if (e.ctrlKey && e.key === 'ArrowLeft') {
                                                        productRef.current.focus();
                                                        setSelectIsOpen(true);
                                                    } else if (e.key === 'Enter') {
                                                        AddBtnClick();
                                                    }
                                                    // handleKeyDown(e, AddBTnRef, productRef, true);
                                                }}
                                            />
                                        </div>
                                        <div className="col-md-2">
                                            <br />
                                            <Button
                                                type="primary"
                                                block
                                                onClick={AddBtnClick}
                                                ref={AddBTnRef}
                                                onKeyDown={(e) => {
                                                    if (e.ctrlKey && e.key === 'ArrowRight') {
                                                        ROS_Ref.current.focus();
                                                    } else if (e.ctrlKey && e.key === 'ArrowLeft') {
                                                        QtyRef.current.focus();
                                                    } else {
                                                        handleKeyDown(e, ROS_Ref, QtyRef, true);
                                                    }
                                                }}
                                            >
                                                <b>Add</b>
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* TABLE SECTION */}
                            <div style={{ background: '#fff', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.50)', marginTop: '2px', }}>
                                <TableContainer component={Paper}
                                    sx={{
                                        boxShadow: 1,
                                        borderRadius: 2,
                                        height: 'calc(80vh - 130px)',
                                        display: 'flex',
                                        flexDirection: 'column'
                                    }}
                                    ref={tableRef}>
                                    <div style={{ flex: 1, overflowY: 'auto' }}>
                                        <Table stickyHeader size="small" aria-label="a dense table" sx={{ flex: 1 }}>
                                            <TableHead sx={{ '& .MuiTableCell-head': { background: '#95D07C', color: '#171717', position: 'sticky', top: 0, zIndex: 2 } }}>
                                                <TableRow>
                                                    <TableCell align="center" sx={{ fontWeight: 'bold', fontSize: '0.750rem', padding: '1px 6px' }}>S.No</TableCell>
                                                    <TableCell sx={{ fontWeight: 'bold', fontSize: '0.750rem', padding: '1px 6px' }}>Item Name</TableCell>
                                                    <TableCell align="center" sx={{ fontWeight: 'bold', fontSize: '0.750rem', padding: '1px 6px' }}>HSN</TableCell>
                                                    <TableCell align="center" sx={{ fontWeight: 'bold', fontSize: '0.750rem', padding: '1px 6px' }}>UOM</TableCell>
                                                    <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: '0.750rem', padding: '1px 6px' }}>Quantity</TableCell>
                                                    <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: '0.750rem', padding: '1px 6px' }}>Price</TableCell>
                                                    <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: '0.750rem', padding: '1px 6px' }}>Value</TableCell>
                                                    <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: '0.750rem', padding: '1px 6px' }}>GST %</TableCell>
                                                    <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: '0.750rem', padding: '1px 6px' }}>GST</TableCell>
                                                    <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: '0.750rem', padding: '1px 6px' }}>Total</TableCell>
                                                    <TableCell align="center" sx={{ fontWeight: 'bold', fontSize: '0.750rem', padding: '1px 6px' }}>Price Type</TableCell>
                                                    <TableCell align="center" sx={{ fontWeight: 'bold', fontSize: '0.750rem', padding: '1px 6px' }}>Print GP</TableCell>
                                                    <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: '0.750rem', padding: '1px 6px' }}>Action</TableCell>
                                                </TableRow>
                                            </TableHead>

                                            <TableBody sx={{ flex: 1 }}>
                                                {rows.length > 0 ? (
                                                    <>
                                                        {rows.map((row, index) => (
                                                            <TableRow
                                                                key={index}
                                                                ref={(el) => rowRefs.current[index] = el}
                                                                draggable
                                                                onDragStart={() => handleDragStart(index)}
                                                                onDragOver={handleDragOver}
                                                                onDrop={() => handleDrop(index)}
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
                                                                <TableCell align="center" sx={{ fontSize: '0.750rem', padding: '1px 6px' }}>
                                                                    <b>{index + 1}</b>
                                                                </TableCell>
                                                                <TableCell sx={{ fontSize: '0.750rem', padding: '1px 6px' }}>
                                                                    <b>{row.itemName}</b>
                                                                </TableCell>
                                                                <TableCell align="center" sx={{ fontSize: '0.750rem', padding: '1px 6px' }}>
                                                                    <b>{row.HSNCODE || '-'}</b>
                                                                </TableCell>
                                                                <TableCell align="center" sx={{ fontSize: '0.750rem', padding: '1px 6px' }}>
                                                                    <b>{row.UOM || '-'}</b>
                                                                </TableCell>
                                                                <TableCell align="right" sx={{ fontSize: '0.750rem', padding: '1px 6px' }}>
                                                                    <input
                                                                        type="number"
                                                                        style={{ width: '70px', textAlign: 'right' }}
                                                                        value={row.quantity}
                                                                        ref={(el) => qtyInputRefs.current[index] = el}
                                                                        onChange={(e) => {
                                                                            let newQuantity = parseFloat(e.target.value) || 0;
                                                                            let newDiscountVal = 0;
                                                                            let newGSTVal = 0;
                                                                            let newTotal = 0;

                                                                            const basePrice = row.price * newQuantity;
                                                                            newDiscountVal = (basePrice * row.discount_per) / 100;

                                                                            {
                                                                                row.PriceInputType === 'AutoPriceInput' ? (
                                                                                    gstType === 'Includes' ? (
                                                                                        (() => {
                                                                                            const discountedBase = basePrice - newDiscountVal;
                                                                                            const GST_val_Cal = discountedBase / (1 + row.GST_per / 100);
                                                                                            newGSTVal = discountedBase - GST_val_Cal;
                                                                                            newTotal = discountedBase;
                                                                                        })()
                                                                                    ) : (
                                                                                        (() => {
                                                                                            const discountedBase = basePrice - newDiscountVal;
                                                                                            newGSTVal = (discountedBase * row.GST_per) / 100;
                                                                                            newTotal = discountedBase + newGSTVal;
                                                                                        })()
                                                                                    )
                                                                                ) : (
                                                                                    (() => {
                                                                                        const discountedBase = basePrice - newDiscountVal;
                                                                                        newGSTVal = (discountedBase * row.GST_per) / 100;
                                                                                        newTotal = discountedBase + newGSTVal;
                                                                                    })()
                                                                                )
                                                                            }


                                                                            // if (gstType === 'Includes') {
                                                                            //     // GST included in price
                                                                            //     const discountedBase = basePrice - newDiscountVal;
                                                                            //     const GST_val_Cal = discountedBase / (1 + row.GST_per / 100);
                                                                            //     newGSTVal = discountedBase - GST_val_Cal;
                                                                            //     newTotal = discountedBase;
                                                                            // } else {
                                                                            //     // GST excluded from price
                                                                            //     const discountedBase = basePrice - newDiscountVal;
                                                                            //     newGSTVal = (discountedBase * row.GST_per) / 100;
                                                                            //     newTotal = discountedBase + newGSTVal;
                                                                            // }

                                                                            const updatedRows = rows.map((r, i) =>
                                                                                i === index
                                                                                    ? {
                                                                                        ...r,
                                                                                        quantity: newQuantity,
                                                                                        discount_val: newDiscountVal,
                                                                                        GST_val: newGSTVal,
                                                                                        Total: newTotal
                                                                                    }
                                                                                    : r
                                                                            );

                                                                            setRows(updatedRows);

                                                                            const newBillTotal = updatedRows.reduce((acc, row) => acc + row.Total, 0);
                                                                            setBillTotal(newBillTotal);

                                                                            setRoundOf(0);
                                                                            setOverAllDiscount(0);
                                                                            setAdditionalCharge(0);
                                                                        }}
                                                                        onKeyDown={(e) => {
                                                                            if (e.key === "Enter") {
                                                                                e.preventDefault();
                                                                                productRef.current?.focus();
                                                                                setSelectIsOpen(true);
                                                                            } else if (e.key === "ArrowRight" && selectedRowIndex !== null) {
                                                                                e.preventDefault();
                                                                                setEditingIndex(selectedRowIndex);
                                                                            }
                                                                        }}
                                                                    />
                                                                </TableCell>
                                                                <TableCell align="right" sx={{ fontSize: '0.750rem', padding: '1px 6px' }}>
                                                                    {editingIndex === index ? (
                                                                        <input
                                                                            type="number"
                                                                            step="0.01"
                                                                            style={{ width: '100px', textAlign: 'right' }}
                                                                            // value={row.price || 0}
                                                                            value={
                                                                                row.PriceInputType === 'AutoPriceInput'
                                                                                    ? (
                                                                                        gstType === 'Includes'
                                                                                            ? Math.round((row.price / (1 + row.GST_per / 100)) * 100) / 100
                                                                                            : Math.round(row.price * 100) / 100
                                                                                    )
                                                                                    : (row.price ?? '')
                                                                            }
                                                                            onChange={(e) => handlePriceChange(index, parseFloat(e.target.value) || 0)}
                                                                            onBlur={() => setEditingIndex(null)}
                                                                            autoFocus
                                                                            onKeyDown={(e) => {
                                                                                if (e.key === "Enter" && selectedRowIndex !== null) {
                                                                                    e.preventDefault();
                                                                                    setEditingIndex(null);
                                                                                    setSelectedRowIndex((prev) => (prev < rows.length - 1 ? prev + 1 : prev));
                                                                                } else if (e.key === "ArrowLeft" && selectedRowIndex !== null) {
                                                                                    e.preventDefault();
                                                                                    setEditingIndex(null);
                                                                                    qtyInputRefs.current[selectedRowIndex]?.focus();
                                                                                }
                                                                            }}
                                                                        />

                                                                    ) : (
                                                                        <b>
                                                                            {row.PriceInputType == 'AutoPriceInput' ? (
                                                                                <>
                                                                                    {gstType === 'Includes'
                                                                                        ? ((row.price) / (1 + row.GST_per / 100)).toFixed(2) || 0
                                                                                        : row.price.toFixed(2) || 0
                                                                                    }
                                                                                </>
                                                                            ) : (
                                                                                <>
                                                                                    {row.price.toFixed(2) || 0}
                                                                                </>
                                                                            )}
                                                                            {/* <b>{row.price.toFixed(2) || 0}</b> */}
                                                                        </b>
                                                                    )}
                                                                </TableCell>
                                                                <TableCell align="right" sx={{ fontSize: '0.750rem', padding: '1px 6px' }}>
                                                                    {/* <b>{(row.price * row.quantity || 0).toFixed(2)}</b> */}
                                                                    <b>
                                                                        {row.PriceInputType === 'AutoPriceInput' ? (
                                                                            (gstType === 'Includes'
                                                                                ? ((row.price * row.quantity) - row.GST_val).toFixed(2) || 0
                                                                                : (row.price * row.quantity || 0).toFixed(2) || 0
                                                                            )
                                                                        ) : (
                                                                            (row.price * row.quantity || 0).toFixed(2) || 0
                                                                        )}
                                                                    </b>
                                                                </TableCell>
                                                                <TableCell align="right" sx={{ fontSize: '0.750rem', padding: '1px 6px' }}>
                                                                    <b>{row.GST_per}%</b>
                                                                </TableCell>
                                                                <TableCell align="right" sx={{ fontSize: '0.750rem', padding: '1px 6px' }}>
                                                                    <b>{(row.GST_val || 0).toFixed(2)}</b>
                                                                </TableCell>
                                                                <TableCell align="right" sx={{ fontSize: '0.750rem', padding: '1px 6px' }}>
                                                                    <b>{row.Total.toFixed(2)}</b>
                                                                </TableCell>
                                                                <TableCell align="center" sx={{ fontSize: '0.750rem', padding: '1px 6px' }}>
                                                                    <b>{row.PriceType}</b>
                                                                </TableCell>
                                                                <TableCell align="center" sx={{ fontSize: '0.750rem', padding: '1px 6px' }}>
                                                                    {row.GodownPass === 1 ? (
                                                                        <Checkbox
                                                                            checked={row.checked === 1 || 0}
                                                                            onChange={() => handleCheckboxChange(index)}
                                                                        />
                                                                    ) : (
                                                                        <b>-</b>
                                                                    )}
                                                                </TableCell>
                                                                <TableCell align="right" sx={{ fontSize: '0.750rem', padding: '1px 6px' }}>
                                                                    <IconButton color="error" onClick={() => handleRemoveClick(index)} size="small">
                                                                        <DeleteOutlined />
                                                                    </IconButton>
                                                                </TableCell>
                                                            </TableRow>
                                                        ))}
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

                                            <TableFooter>
                                                <TableRow>
                                                    <TableCell sx={{ position: 'sticky', bottom: 0, background: '#95D07C', color: '#171717', padding: '1px 6px' }} colSpan={6}><center><b>Total</b></center></TableCell>
                                                    <TableCell sx={{ position: 'sticky', bottom: 0, background: '#95D07C', color: '#171717', padding: '1px 6px' }} align="right">
                                                        {/* {gstType === 'Includes'
                                                                    ? rows.reduce((acc, r) => acc + ((r.price * r.quantity) - r.GST_val), 0).toFixed(2)
                                                                    : rows.reduce((acc, r) => acc + (r.price * r.quantity), 0).toFixed(2)
                                                                } */}

                                                        <b>{gstType === 'Includes'
                                                            ? rows.reduce((acc, r) => acc + (
                                                                r.PriceInputType === 'AutoPriceInput'
                                                                    ? ((r.price * r.quantity) - r.GST_val)
                                                                    : (r.price * r.quantity)
                                                            ), 0).toFixed(2)
                                                            : rows.reduce((acc, r) => acc + (r.price * r.quantity), 0).toFixed(2)}</b>
                                                    </TableCell>
                                                    <TableCell sx={{ position: 'sticky', bottom: 0, background: '#95D07C', color: '#171717', padding: '1px 6px' }}></TableCell>
                                                    <TableCell sx={{ position: 'sticky', bottom: 0, background: '#95D07C', color: '#171717', padding: '1px 6px' }} align="right"><b>{rows.reduce((acc, r) => acc + r.GST_val, 0).toFixed(2)}</b></TableCell>
                                                    <TableCell sx={{ position: 'sticky', bottom: 0, background: '#95D07C', color: '#171717', padding: '1px 6px' }} align="right"><b>{rows.reduce((acc, r) => acc + r.Total, 0).toFixed(2)}</b></TableCell>
                                                    <TableCell sx={{ position: 'sticky', bottom: 0, background: '#95D07C', color: '#171717', padding: '1px 6px' }}></TableCell>
                                                    <TableCell sx={{ position: 'sticky', bottom: 0, background: '#95D07C', color: '#171717', padding: '1px 6px' }}></TableCell>
                                                    <TableCell sx={{ position: 'sticky', bottom: 0, background: '#95D07C', color: '#171717', padding: '1px 6px' }}></TableCell>
                                                </TableRow>
                                            </TableFooter>

                                        </Table>
                                    </div>
                                </TableContainer>
                            </div>

                            {/* PAYMENT INPUT SECTION */}
                            <PaymentPage
                                TotalAmount={BillTotal.toFixed(2)}
                                BillType={EnteredDetails.BillType}
                                CashBlock={Number(CashPurchaseLimit) >= 250000}
                            />
                        </div>
                        <div className='col-md-2 mt-4'>
                            <div className="row" style={{
                                background: '#fff',
                                padding: '8px 10px',
                                borderRadius: '12px',
                                boxShadow: '0 4px 15px rgba(0,0,0,0.15)',
                                marginTop: '10px',
                                margin: '3px',
                                fontSize: '12px', // ↓ decreased font size
                            }}
                            >
                                <div className="col-md-12 mb-2">
                                    <center>
                                        <Chip
                                            color="error"
                                            size='small'
                                            label={
                                                <>
                                                    <span style={{ fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>
                                                        {!isFullScreen ? 'Go Fullscreen' : 'Exit Fullscreen'}
                                                    </span>
                                                    {!isFullScreen ? (
                                                        <FullscreenIcon fontSize="small" />
                                                    ) : (
                                                        <FullscreenExitIcon fontSize="small" />
                                                    )}
                                                </>
                                            }
                                            onClick={toggleFullScreen}
                                        />
                                    </center>
                                </div>
                                <Divider variant="dashed" style={{ borderColor: '#1677ff', marginBottom: '10px', boxShadow: '0 2px 4px rgba(0, 0, 0, 1)' }} />
                                {EnteredDetails.Name !== "New" && (
                                    <div className="col-md-12 mb-2">
                                        <span>
                                            <b className="text-primary">
                                                Pending Amount:
                                            </b>
                                            <b style={{
                                                background: 'linear-gradient(90deg, #f80000ff, #c70a0aff)',
                                                WebkitBackgroundClip: 'text',
                                                WebkitTextFillColor: 'transparent',
                                                marginRight: '6px',
                                            }}>&#8377; {BalanceAmount.toFixed(2)}</b>
                                        </span>
                                    </div>
                                )}
                                {TempSalesNo && (
                                    <div className="col-md-12 mb-2 ">
                                        <b
                                            className="text-primary"
                                            style={{
                                                background: 'linear-gradient(90deg, #7b81ec, #3bd1d3)',
                                                WebkitBackgroundClip: 'text',
                                                WebkitTextFillColor: 'transparent',
                                                marginRight: '6px',
                                            }}
                                        >
                                            Current Quo No:
                                        </b>
                                        <b>{TempSalesNo}</b>
                                    </div>
                                )}
                                <div className="col-md-12">
                                    <b
                                        className="text-primary"
                                        style={{
                                            background: 'linear-gradient(90deg, #7b81ec, #3bd1d3)',
                                            WebkitBackgroundClip: 'text',
                                            WebkitTextFillColor: 'transparent',
                                            marginRight: '6px',
                                        }}
                                    >
                                        Bill Number:
                                    </b>
                                    <b>{LastBillNo}</b> <Spin spinning={ShowLoader} size="small" />
                                </div>
                                <div className="col-md-12 mt-2">
                                    <b
                                        className="text-primary"
                                        style={{
                                            background: 'linear-gradient(90deg, #7b81ec, #3bd1d3)',
                                            WebkitBackgroundClip: 'text',
                                            WebkitTextFillColor: 'transparent',
                                            marginRight: '6px',
                                        }}
                                    >
                                        Mapped Rate:
                                    </b>
                                    <b>{CustomerRateType}</b>
                                </div>
                            </div>
                            <div className='row'>
                                <div className="col-md-12 col-6 mt-3">
                                    <small style={{ color: "#000000" }}><b>Round Of <b className="text-danger"> *</b></b></small>
                                    <div style={{ display: 'flex', alignItems: 'center' }}>
                                        <Select
                                            value={RoundOfSig}
                                            style={{ width: 80, marginRight: 8 }}
                                            onChange={handleRoundOfSignChange}
                                            ref={ROS_Ref}
                                            onKeyDown={(e) => {
                                                handleKeyDown(e, ROV_Ref, AddBTnRef, false)
                                            }}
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
                                            onKeyDown={(e) => {
                                                handleKeyDown(e, OAD_Ref, ROS_Ref, false)
                                            }}
                                        />
                                    </div>
                                </div>
                                {isQuotation ? (
                                    <>
                                        <div className="col-md-12 col-6 mt-3">
                                            <small style={{ color: "#000000" }}><b>Over All Discount <b className="text-danger"> *</b></b></small>
                                            <Input
                                                placeholder="Over All Discount"
                                                allowClear='true'
                                                value={OverAllDiscount}
                                                onChange={handleOverAllDiscountChange}
                                                ref={OAD_Ref}
                                                onKeyDown={(e) => {
                                                    handleKeyDown(e, ACR_Ref, ROV_Ref, false)
                                                }}
                                            />
                                        </div>
                                        <div className="col-md-12 col-6 mt-3">
                                            <small style={{ color: "#000000" }}><b>Additional Charge <b className="text-danger"> *</b></b></small>
                                            <Input
                                                placeholder="Additional Charge"
                                                allowClear='true'
                                                value={AdditionalCharge}
                                                onChange={handleAdditionalChargeChange}
                                                ref={ACR_Ref}
                                                onKeyDown={(e) => {
                                                    handleKeyDown(e, SubmitBtn_Ref, OAD_Ref, false)
                                                }}
                                            />
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div className="col-md-12 col-6 mt-3">
                                            <small style={{ color: "#000000" }}><b>Over All Discount For Quo:</b></small>
                                            <b style={{ color: "#0180ffff" }}>{" "}{QUOTATIONOverAllDiscount}</b>
                                        </div>
                                        <div className="col-md-12 col-6 mt-3">
                                            <small style={{ color: "#000000" }}><b>Additional Charge For Quo:</b></small>
                                            <b style={{ color: "#0180ffff" }}>{" "}{QUOTATIONAdditionalCharge}</b>
                                        </div>
                                        <div className="col-md-12 col-6 mt-3">
                                            <small style={{ color: "#000000" }}><b>Quotation Bill Total:</b></small>
                                            <b style={{ color: "#0180ffff" }}>{" "}{QUOTATIONBillTotal + QUOTATIONAdditionalCharge - QUOTATIONOverAllDiscount}</b>
                                        </div>
                                    </>
                                )}
                                <div className="col-md-12 col-6 mt-3 mb-2">
                                    {/* <small style={{ color: "#000000" }}><b>Total <b className="text-danger"> *</b></b></small>
                                            <Input
                                                placeholder="Total"
                                                allowClear='true'
                                                value={BillTotal.toFixed(2)}
                                                readOnly
                                            /> */}
                                    <div
                                        style={{
                                            background: "linear-gradient(135deg, #ff7f50, #ff4500)", // attractive orange gradient
                                            borderRadius: "18px",
                                            padding: "10px 12px",
                                            textAlign: "center",
                                            color: "white",
                                            boxShadow: "0 6px 20px rgba(0,0,0,0.25)",
                                            fontFamily: "Poppins, sans-serif",
                                            animation: "fadeIn 0.5s ease-out",
                                        }}
                                    >
                                        <small style={{ opacity: 0.9, fontSize: "15px", letterSpacing: "0.5px" }}>
                                            Total
                                        </small>

                                        <div
                                            style={{
                                                fontSize: "25px",
                                                fontWeight: "800",
                                                letterSpacing: "1px",
                                                textShadow: "0 2px 8px rgba(0,0,0,0.3)",
                                            }}
                                        >
                                            {new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", }).format(BillTotal)}
                                        </div>
                                    </div>

                                    <style>
                                        {`
                                                    @keyframes fadeIn {
                                                    from { opacity: 0; transform: translateY(10px); }
                                                    to { opacity: 1; transform: translateY(0); }
                                                    }
                                                `}
                                    </style>

                                </div>
                            </div>
                            <div style={{ background: '#fff', padding: '7px 10px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.50)', marginTop: '15px' }}>
                                <div className='row'>
                                    {(EnteredDetails.BillType === 'QUOTATION_Cash' || EnteredDetails.BillType === 'QUOTATION_Invoice') ? (
                                        <>
                                            <div className="col-md-12">
                                                {QuotationPrintType === "NEW" ? (
                                                    <Button
                                                        color="cyan"
                                                        variant="solid"
                                                        block
                                                        ref={EsstimateBtn_Ref}
                                                        onClick={generatePDF}>
                                                        <b>Make Estimate (F11)</b>
                                                    </Button>
                                                ) : (
                                                    <Button
                                                        color="cyan"
                                                        variant="solid"
                                                        block
                                                        onClick={PrintQuotation}>
                                                        <b>Print Quotation (F11)</b>
                                                    </Button>
                                                )}
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <div className="col-md-12 ">
                                                {QuotationPrintType === "NEW" ? (
                                                    <Button
                                                        color="cyan"
                                                        variant="solid"
                                                        block
                                                        ref={EsstimateBtn_Ref}
                                                        onClick={generatePDF}>
                                                        <b>Make Estimate (F11)</b>
                                                    </Button>
                                                ) : (
                                                    <Button
                                                        color="cyan"
                                                        variant="solid"
                                                        block
                                                        onClick={PrintQuotation}>
                                                        <b>Print Quotation (F11)</b>
                                                    </Button>
                                                )}
                                            </div>
                                            <div className="col-md-12 mt-3">
                                                <Button
                                                    type="primary"
                                                    block
                                                    onClick={(e) => {
                                                        F12ValidationRef.current = 0;
                                                        SubmitBTNClick();
                                                    }}
                                                    ref={SubmitBtn_Ref}
                                                    onKeyDown={(e) => {
                                                        handleKeyDown(e, null, ACR_Ref, true)
                                                    }}
                                                >
                                                    <b>Submit (F12)</b>
                                                </Button>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div >

            < AddCustomerModel
                isModalOpen={isModalCustomerOpen}
                setIsModalOpen={setIsCustomerModalOpen}
                onSuccess={SalesDataLoad}
            />
            <GodownPassCreate
                isModalOpen={isModalGPassOpen}
                setIsModalOpen={setIsModalGPassOpen}
            />
            <Modal
                title={<center><b>Shiping Address</b></center>}
                closable={{ 'aria-label': 'Custom Close Button' }}
                open={ShippingAddressModalOpen}
                footer={null}
                onCancel={() => setShippingAddressModalOpen(false)}
            >
                <div className="container mt-4" style={{ maxWidth: '600px' }}>
                    <div className="row mb-3">
                        <div className="col-12">
                            <label>Name</label>
                            <Input
                                placeholder="Enter name"
                                value={EnteredDetails.ShippingName}
                                onChange={(e) => setEnteredDetails({ ...EnteredDetails, ShippingName: e.target.value.toUpperCase() })}
                            />
                        </div>
                    </div>

                    <div className="row mb-3">
                        <div className="col-12">
                            <label>Mobile Number</label>
                            <Input
                                placeholder="e.g. 1234567890"
                                value={EnteredDetails.ShippingMobile}
                                onChange={(e) => {
                                    const input = e.target.value;
                                    const numbersOnly = input.replace(/\D/g, '');
                                    const truncatedInput = numbersOnly.slice(0, 10);
                                    if (numbersOnly.length > 10) {
                                        AlertMsg('warning', 'The input will only allow values up to 10 characters.', 1);
                                    }
                                    setEnteredDetails({ ...EnteredDetails, ShippingMobile: truncatedInput })
                                }}
                            />
                        </div>
                    </div>

                    <div className="row mb-4">
                        <div className="col-12">
                            <label>Address</label>
                            <Input.TextArea
                                rows={2}
                                placeholder="Enter full address"
                                value={EnteredDetails.ShippingAddress}
                                onChange={(e) => setEnteredDetails({ ...EnteredDetails, ShippingAddress: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="row">
                        <div className="col-12">
                            <Button type="primary" block onClick={() => setShippingAddressModalOpen(false)} >
                                <b>Add Address</b>
                            </Button>
                        </div>
                    </div>
                </div>
            </Modal>
            <br />
        </>
    )


    // return (
    //     <>
    //         {contextHolder}
    //         <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={spinning} >
    //             <CircularProgress color="inherit" />
    //         </Backdrop>

    //         <div className='m-2'>
    //             {/* HEADING SECTION */}
    //             <div>
    //                 <div style={{ position: 'absolute', top: '3%', right: '47%', display: 'flex', flexDirection: 'column', alignItems: 'center', fontSize: '10px', color: '#555', }}>
    //                     <center>
    //                         <b style={{ fontSize: '12px' }}>
    //                             <h6><b>Sales Bill Edit</b></h6>
    //                         </b>
    //                     </center>
    //                 </div>
    //                 <IconButton
    //                     aria-label="fullscreen"
    //                     onClick={toggleFullScreen}
    //                     style={{ position: 'absolute', top: '10px', right: '10px', display: 'flex', flexDirection: 'column', alignItems: 'center', fontSize: '10px', color: '#555', }}
    //                 >
    //                     <span style={{ fontSize: '11px', fontWeight: '1000' }}>
    //                         {isFullScreen ? 'Exit Fullscreen' : 'Go Fullscreen'}
    //                         {isFullScreen ? (
    //                             <FullscreenExitIcon fontSize="small" />
    //                         ) : (
    //                             <FullscreenIcon fontSize="small" />
    //                         )}
    //                     </span>
    //                 </IconButton>
    //             </div>
    //             <Divider variant="dashed" style={{ borderColor: '#1677ff', marginBottom: '1px', boxShadow: '0 2px 4px rgba(0, 0, 0, 1)' }} />

    //             {/* CUSTOMER DETAILS HEADING SECTION */}
    //             <div className='row' style={{ padding: '5px' }}>
    //                 <div className='col-sm-2'>
    //                     <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
    //                         <small style={{ color: "#000000" }}>
    //                             <b>Ledger Name</b>
    //                         </small>
    //                         &nbsp;
    //                         <Text onClick={SalesDataLoad}>
    //                             <Tooltip title="Reload Customer List" color={"blue"}>
    //                                 <small style={{ color: "#1677ff" }}><b><ReloadOutlined /> Reload</b></small>
    //                             </Tooltip>
    //                         </Text>
    //                         &emsp;
    //                         <Text onClick={() => setIsCustomerModalOpen(true)}>
    //                             <Tooltip title="Add New Customer" color={"blue"}>
    //                                 <small style={{ color: "#1677ff" }}><b><PlusOutlined /> Add </b></small>
    //                             </Tooltip>
    //                         </Text>
    //                         &nbsp;
    //                     </div>
    //                     <Select
    //                         style={{ width: '100%' }}
    //                         placeholder="Customer Name"
    //                         showSearch
    //                         optionFilterProp="label"
    //                         value={EnteredDetails.Name}
    //                         onChange={(value) => {
    //                             if (value && value !== "New") {
    //                                 CustomerDetailsLoad(value, 'CustomerID');
    //                             } else if (value && value === "New") {
    //                                 E_nameRef.current?.focus();
    //                                 setEnteredDetails(prevDetails => ({ ...prevDetails, Name: value }))
    //                             }
    //                         }}
    //                         allowClear
    //                         required
    //                         // onBlur={() => {}}
    //                         ref={nameRef}
    //                         onKeyDown={(e) => {
    //                             if (EnteredDetails.Name && EnteredDetails.Name !== "New") {
    //                                 handleKeyDown(e, refNoRef, null, false)
    //                             } else {
    //                                 handleKeyDown(e, E_nameRef, null, false)
    //                             }
    //                         }}
    //                     >
    //                         <Option value={"New"}>Walk-In Customer</Option>
    //                         {CustomersListData && CustomersListData.length > 0 ? (
    //                             CustomersListData.map((row) => (
    //                                 <Option key={row.Value} value={row.Value} label={row.Label}>
    //                                     {row.Label}
    //                                 </Option>
    //                             ))
    //                         ) : null}
    //                     </Select>
    //                 </div>
    //                 {EnteredDetails.Name === "New" && (
    //                     <div className="col-sm-2">
    //                         <small style={{ color: "#000000" }}><b>Enter Name</b></small>
    //                         <Input
    //                             placeholder="Name"
    //                             allowClear='true'
    //                             value={EnteredDetails.NewName}
    //                             onChange={(e) => {
    //                                 const input = e.target.value.toUpperCase();
    //                                 const truncatedInput = input.slice(0, 30);
    //                                 if (truncatedInput.length > 30) {
    //                                     AlertMsg('warning', 'The input will only allow values up to 30 characters.', 1);
    //                                 }
    //                                 setEnteredDetails({ ...EnteredDetails, NewName: truncatedInput })
    //                             }}
    //                             // onBlur={(e) => {
    //                             //     const trimmedValue = e.target.value.trim();
    //                             //     if (trimmedValue) {
    //                             //         CustomerDetailsLoad(trimmedValue, 'CustomerName');
    //                             //     }
    //                             // }}
    //                             ref={E_nameRef}
    //                             onKeyDown={(e) => handleKeyDown(e, mobileRef, nameRef, false)}
    //                         />
    //                     </div>
    //                 )}
    //                 <div className="col-sm-2 col-6">
    //                     <small style={{ color: "#000000" }}><b>Mobile No</b></small>
    //                     <Input
    //                         placeholder="Mobile Number"
    //                         allowClear='true'
    //                         value={EnteredDetails.MobileNumber}
    //                         onChange={(e) => {
    //                             const input = e.target.value;
    //                             const numbersOnly = input.replace(/\D/g, '');
    //                             const truncatedInput = numbersOnly.slice(0, 10);
    //                             if (numbersOnly.length > 10) {
    //                                 AlertMsg('warning', 'The input will only allow values up to 10 characters.', 1);
    //                             }
    //                             setEnteredDetails({ ...EnteredDetails, MobileNumber: truncatedInput })
    //                         }}
    //                         ref={mobileRef}
    //                         onKeyDown={(e) => {
    //                             if (EnteredDetails.Name && EnteredDetails.Name !== "New") {
    //                                 handleKeyDown(e, GSTRef, nameRef, false)
    //                             } else {
    //                                 handleKeyDown(e, GSTRef, E_nameRef, false)
    //                             }
    //                         }}
    //                         onBlur={(e) => {
    //                             const trimmedValue = e.target.value.trim();
    //                             if (trimmedValue && trimmedValue.length === 10) {
    //                                 CustomerDetailsLoad(trimmedValue, 'CustomerMobileNo');
    //                             }
    //                         }}
    //                     />
    //                 </div>
    //                 <div className="col-sm-2 col-6">
    //                     <small style={{ color: "#000000" }}><b>GST NO</b></small>
    //                     <Input
    //                         placeholder="GST NO"
    //                         allowClear='true'
    //                         value={EnteredDetails.GSTNO}
    //                         onChange={(e) => {
    //                             const input = e.target.value.toUpperCase();
    //                             const truncatedInput = input.slice(0, 15);
    //                             if (input.length > 15) {
    //                                 AlertMsg('warning', 'The input will only allow values up to 15 characters.', 1);
    //                             }
    //                             setEnteredDetails({ ...EnteredDetails, GSTNO: truncatedInput })
    //                         }}
    //                         ref={GSTRef}
    //                         onKeyDown={(e) => handleKeyDown(e, AddressRef, mobileRef, false)}
    //                     />
    //                 </div>
    //                 <div className="col-sm-2">
    //                     <small style={{ color: "#000000" }}><b>Address</b></small>
    //                     <TextArea
    //                         rows={1}
    //                         placeholder="Address"
    //                         value={EnteredDetails.Address}
    //                         onChange={(e) => {
    //                             const input = e.target.value;
    //                             setEnteredDetails({ ...EnteredDetails, Address: input })
    //                         }}
    //                         ref={AddressRef}
    //                         onKeyDown={(e) => handleKeyDown(e, locationRef, GSTRef, false)}
    //                     />
    //                 </div>
    //                 <div className="col-sm-2 col-4">
    //                     <small style={{ color: "#000000" }}><b>Location</b></small>
    //                     <Select
    //                         style={{ width: '100%' }}
    //                         placeholder="Location"
    //                         showSearch
    //                         optionFilterProp="label"
    //                         value={EnteredDetails.Location}
    //                         // onChange={(value) => setEnteredDetails(prevDetails => ({ ...prevDetails, Location: value })) }
    //                         onChange={LocationChange}
    //                         allowClear
    //                         required
    //                         ref={locationRef}
    //                         onKeyDown={(e) => handleKeyDown(e, refNoRef, AddressRef, false)}
    //                     >
    //                         {LocationListData && LocationListData.length > 0 ? (
    //                             LocationListData.map((row) => (
    //                                 <Option key={row.Value} value={row.Value} label={row.Label}>
    //                                     {row.Label}
    //                                 </Option>
    //                             ))
    //                         ) : (
    //                             <></>
    //                         )}
    //                     </Select>
    //                 </div>
    //                 <div className="col-sm-2 col-4">
    //                     <small style={{ color: "#000000" }}><b>Reference No</b></small>
    //                     <Input
    //                         placeholder="Reference No"
    //                         allowClear='true'
    //                         value={EnteredDetails.ReferenceNo}
    //                         onChange={(e) => setEnteredDetails({ ...EnteredDetails, ReferenceNo: e.target.value.toUpperCase() })}
    //                         ref={refNoRef}
    //                         onKeyDown={(e) => handleKeyDown(e, BillTypeRef, locationRef, false)}
    //                     />
    //                 </div>
    //                 <div className="col-sm-2 col-4">
    //                     <small style={{ color: "#000000" }}><b>Bill Type</b></small>
    //                     <Select
    //                         style={{ width: '100%' }}
    //                         placeholder="Bill Type"
    //                         showSearch
    //                         optionFilterProp="label"
    //                         value={isQuotation ? 'QUOTATION' : EnteredDetails.BillType}
    //                         onChange={(value) => {
    //                             if (value === 'QUOTATION') {
    //                                 BillTypeChange('QUOTATION_Cash', 'True');
    //                             } else {
    //                                 BillTypeChange(value, 'True');
    //                             }
    //                         }}
    //                         allowClear
    //                         ref={BillTypeRef}
    //                         onKeyDown={(e) => handleKeyDown(e, productRef, refNoRef, false)}
    //                         disabled={ZeroStockAddedTable}
    //                     >
    //                         <Option value="CASH_BILL">Cash Bill</Option>
    //                         <Option value="INVOICE_BILL">Invoice Bill</Option>
    //                         <Option value="QUOTATION">Quotation</Option>
    //                     </Select>
    //                 </div>
    //                 {(EnteredDetails.BillType === 'QUOTATION_Cash' || EnteredDetails.BillType === 'QUOTATION_Invoice') && (
    //                     <>
    //                         <div className="col-sm-2 col-4">
    //                             <small style={{ color: "#000000" }}><b>Quotation Type</b></small>
    //                             <br />
    //                             <Radio.Group
    //                                 // style={{ display: 'flex', gap: 2 }}
    //                                 onChange={handleQuotationTypeChange}
    //                                 defaultValue={EnteredDetails.BillType}
    //                             >
    //                                 <Radio value="QUOTATION_Cash">Cash</Radio>
    //                                 <Radio value="QUOTATION_Invoice">Invoice</Radio>
    //                             </Radio.Group>
    //                         </div>
    //                         {TempSalesNo && (
    //                             <div className="col-sm-2 col-4">
    //                                 <small style={{ color: "#000000" }}><b>Bill Type</b></small>
    //                                 <br />
    //                                 <Radio.Group
    //                                     // style={{ display: 'flex', gap: 16 }}
    //                                     onChange={handleQuotationPrintTypeChange}
    //                                     defaultValue="NEW"
    //                                 >
    //                                     <Radio value="NEW">New</Radio>
    //                                     <Radio value="REPRINT">Re Print</Radio>
    //                                 </Radio.Group>
    //                             </div>
    //                         )}
    //                     </>
    //                 )}
    //                 {(EnteredDetails.BillType === 'INVOICE_BILL' || EnteredDetails.BillType === 'QUOTATION_Invoice') && (
    //                     <div className="col-sm-2 col-4">
    //                         <small style={{ color: "#000000" }}><b>Shiping Address</b></small>
    //                         <br />
    //                         <Radio.Group
    //                             onChange={ShipingAddress}
    //                             defaultValue={"SAME"}
    //                         >
    //                             <Radio value="SAME">Same</Radio>
    //                             <Radio value="NEW" onClick={() => setShippingAddressModalOpen(true)}>New</Radio>
    //                         </Radio.Group>
    //                     </div>
    //                 )}
    //             </div>
    //             <Divider variant="dashed" style={{ borderColor: '#1677ff', marginBottom: '5px', marginTop: '10px', boxShadow: '0 2px 4px rgba(0, 0, 0, 1)' }} />

    //             <div className='row'>
    //                 <div className='col-md-10'>
    //                     {/* PRODUCT ADDING SECTION */}
    //                     <div>
    //                         {QuotationPrintType === "NEW" && (
    //                             <div className='row mb-3'>
    //                                 <div className="col-md-6 col-8">
    //                                     <small style={{ color: "#000000" }}><b>Product <b className="text-danger"> *</b></b></small>
    //                                     <Select
    //                                         listHeight={visibleItems}
    //                                         dropdownClassName="custom-select-dropdown"
    //                                         onDropdownVisibleChange={handleDropdownVisibleChange}
    //                                         filterOption={(input, option) =>
    //                                             (option?.children ?? '').toLowerCase().includes(input.toLowerCase())
    //                                         }
    //                                         style={{ width: '100%' }}
    //                                         placeholder="Product"
    //                                         value={ItemDetails.Item}
    //                                         onChange={ItemChange}
    //                                         onSearch={(value) => setItemDetails({ ...ItemDetails, Item: value })}
    //                                         showSearch
    //                                         optionFilterProp="label"
    //                                         allowClear='true'
    //                                         required
    //                                         ref={productRef}
    //                                         onKeyDown={(e) => {
    //                                             if (e.ctrlKey && e.key === 'ArrowRight') {
    //                                                 QtyRef.current.focus();
    //                                             } else if (e.ctrlKey && e.key === 'ArrowLeft') {
    //                                                 BillTypeRef.current.focus();
    //                                             } else {
    //                                                 handleKeyDown(e, QtyRef, BillTypeRef, false)
    //                                             }
    //                                         }}
    //                                     >
    //                                         {ProductListData && ProductListData.length > 0 ? (
    //                                             ProductListData.sort((a, b) => a.Label.localeCompare(b.Label)).map((row) => (
    //                                                 <Option key={row.Value} value={row.Value} label={row.Label}>
    //                                                     {row.Label}
    //                                                 </Option>
    //                                             ))
    //                                         ) : (
    //                                             <></>
    //                                         )}
    //                                     </Select>
    //                                 </div>
    //                                 <div className="col-md-4 col-4">
    //                                     <small style={{ color: "#000000" }}><b>Quantity <b className="text-danger"> *</b></b></small>
    //                                     <Input
    //                                         style={{ width: '100%' }}
    //                                         placeholder="Quantity"
    //                                         value={ItemDetails.QTY}
    //                                         onChange={(e) => {
    //                                             const input = e.target.value.toUpperCase();
    //                                             const numbersOnly = input.replace(/\D/g, '');
    //                                             const truncatedInput = numbersOnly.slice(0, 10);
    //                                             if (numbersOnly.length > 10) {
    //                                                 AlertMsg('warning', 'The input will only allow values up to 10 characters.', 1);
    //                                             } else if (truncatedInput > Number(ItemStockDetails)) {
    //                                                 if (!['QUOTATION_Cash', 'QUOTATION_Invoice'].includes(EnteredDetails.BillType)) {
    //                                                     if (Conversion_Available === 1) {
    //                                                         Swal.fire({
    //                                                             icon: 'question',
    //                                                             text: "Do you  want Convert this item's quantity from the this item other UOM to this UOM.?",
    //                                                             showCancelButton: true,
    //                                                             confirmButtonText: "Convert",
    //                                                         }).then((result) => {
    //                                                             if (result.isConfirmed) {
    //                                                                 ItemQtyConvertion();
    //                                                             }
    //                                                         });
    //                                                         return false;
    //                                                     } else {
    //                                                         AlertMsg('warning', 'Entered quantity is greater than available stock!', 2);
    //                                                         setItemDetails({ ...ItemDetails, QTY: null });
    //                                                         return false;
    //                                                     }
    //                                                 }
    //                                             } else if (truncatedInput === "0") {
    //                                                 AlertMsg('warning', 'Enter Minimum One Quantity.!', 2);
    //                                                 setItemDetails({ ...ItemDetails, QTY: null });
    //                                                 return false;
    //                                             }
    //                                             setItemDetails({ ...ItemDetails, QTY: truncatedInput });
    //                                         }}
    //                                         allowClear='true'
    //                                         ref={QtyRef}
    //                                         onKeyDown={(e) => {
    //                                             handleKeyDown(e, AddBTnRef, productRef, false)
    //                                             if (e.ctrlKey && e.key === 'ArrowRight') {
    //                                                 AddBTnRef.current.focus();
    //                                             } else if (e.ctrlKey && e.key === 'ArrowLeft') {
    //                                                 productRef.current.focus();
    //                                             } else if (e.key === 'Enter') {
    //                                                 AddBtnClick();
    //                                             }
    //                                             // handleKeyDown(e, AddBTnRef, productRef, true);
    //                                         }}
    //                                     />
    //                                 </div>
    //                                 <div className="col-md-2">
    //                                     <br />
    //                                     <Button
    //                                         type="primary"
    //                                         block
    //                                         onClick={AddBtnClick}
    //                                         ref={AddBTnRef}
    //                                         onKeyDown={(e) => {
    //                                             if (e.ctrlKey && e.key === 'ArrowRight') {
    //                                                 ROS_Ref.current.focus();
    //                                             } else if (e.ctrlKey && e.key === 'ArrowLeft') {
    //                                                 QtyRef.current.focus();
    //                                             } else {
    //                                                 handleKeyDown(e, ROS_Ref, QtyRef, true);
    //                                             }
    //                                         }}
    //                                     >
    //                                         <b>Add</b>
    //                                     </Button>
    //                                 </div>
    //                             </div>
    //                         )}
    //                     </div>

    //                     {/* TABLE SECTION */}
    //                     <div style={{ background: '#fff', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.50)', marginTop: '2px', }}>
    //                         <TableContainer component={Paper} sx={{ boxShadow: 1, borderRadius: 2, height: 320, display: 'flex', flexDirection: 'column' }} ref={tableRef}>
    //                             <div style={{ flex: 1, overflowY: 'auto' }}>
    //                                 <Table stickyHeader size="small" aria-label="a dense table" sx={{ flex: 1 }}>
    //                                     <TableHead sx={{ '& .MuiTableCell-head': { background: '#95D07C', color: '#171717', position: 'sticky', top: 0, zIndex: 2 } }}>
    //                                         <TableRow>
    //                                             <TableCell align="center" sx={{ fontWeight: 'bold', fontSize: '0.750rem', padding: '4px 8px' }}>S.No</TableCell>
    //                                             <TableCell sx={{ fontWeight: 'bold', fontSize: '0.750rem', padding: '4px 8px' }}>Item Name</TableCell>
    //                                             <TableCell align="center" sx={{ fontWeight: 'bold', fontSize: '0.750rem', padding: '4px 8px' }}>HSN</TableCell>
    //                                             <TableCell align="center" sx={{ fontWeight: 'bold', fontSize: '0.750rem', padding: '4px 8px' }}>UOM</TableCell>
    //                                             <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: '0.750rem', padding: '4px 8px' }}>Quantity</TableCell>
    //                                             <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: '0.750rem', padding: '4px 8px' }}>Price</TableCell>
    //                                             <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: '0.750rem', padding: '4px 8px' }}>Value</TableCell>
    //                                             <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: '0.750rem', padding: '4px 8px' }}>GST %</TableCell>
    //                                             <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: '0.750rem', padding: '4px 8px' }}>GST</TableCell>
    //                                             <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: '0.750rem', padding: '4px 8px' }}>Total</TableCell>
    //                                             <TableCell align="center" sx={{ fontWeight: 'bold', fontSize: '0.750rem', padding: '4px 8px' }}>Price Type</TableCell>
    //                                             <TableCell align="center" sx={{ fontWeight: 'bold', fontSize: '0.750rem', padding: '4px 8px' }}>Print GP</TableCell>
    //                                             <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: '0.750rem', padding: '4px 8px' }}>Action</TableCell>
    //                                         </TableRow>
    //                                     </TableHead>

    //                                     <TableBody sx={{ flex: 1 }}>
    //                                         {rows.length > 0 ? (
    //                                             <>
    //                                                 {rows.map((row, index) => (
    //                                                     <TableRow
    //                                                         key={index}
    //                                                         ref={(el) => rowRefs.current[index] = el}
    //                                                         draggable
    //                                                         onDragStart={() => handleDragStart(index)}
    //                                                         onDragOver={handleDragOver}
    //                                                         onDrop={() => handleDrop(index)}
    //                                                         sx={{
    //                                                             cursor: 'move',
    //                                                             "&:hover": { backgroundColor: "#f1f1f1" },
    //                                                             backgroundColor:
    //                                                                 highlightedRowIndex === index
    //                                                                     ? "#ffcccb"
    //                                                                     : selectedRowIndex === index
    //                                                                         ? "#d1e7fd"
    //                                                                         : "inherit",
    //                                                             transition: "background-color 0.5s ease",
    //                                                         }}
    //                                                     >
    //                                                         <TableCell align="center" sx={{ fontSize: '0.750rem', padding: '4px 8px' }}>
    //                                                             <b>{index + 1}</b>
    //                                                         </TableCell>
    //                                                         <TableCell sx={{ fontSize: '0.750rem', padding: '4px 8px' }}>
    //                                                             <b>{row.itemName}</b>
    //                                                         </TableCell>
    //                                                         <TableCell align="center" sx={{ fontSize: '0.750rem', padding: '4px 8px' }}>
    //                                                             <b>{row.HSNCODE || '-'}</b>
    //                                                         </TableCell>
    //                                                         <TableCell align="center" sx={{ fontSize: '0.750rem', padding: '4px 8px' }}>
    //                                                             <b>{row.UOM || '-'}</b>
    //                                                         </TableCell>
    //                                                         <TableCell align="right" sx={{ fontSize: '0.750rem', padding: '4px 8px' }}>
    //                                                             <input
    //                                                                 type="number"
    //                                                                 style={{ width: '70px', textAlign: 'right' }}
    //                                                                 value={row.quantity}
    //                                                                 ref={(el) => qtyInputRefs.current[index] = el}
    //                                                                 onChange={(e) => {
    //                                                                     const newQuantity = parseFloat(e.target.value);
    //                                                                     const newDiscountVal = (row.price * newQuantity * row.discount_per) / 100;
    //                                                                     const newGSTVal = (row.price * newQuantity * row.GST_per) / 100;
    //                                                                     const newTotal = (row.price * newQuantity) + newGSTVal - newDiscountVal;

    //                                                                     const updatedRows = rows.map((r, i) =>
    //                                                                         i === index
    //                                                                             ? { ...r, quantity: newQuantity, discount_val: newDiscountVal, GST_val: newGSTVal, Total: newTotal }
    //                                                                             : r
    //                                                                     );

    //                                                                     setRows(updatedRows);
    //                                                                     const newBillTotal = updatedRows.reduce((acc, row) => acc + row.Total, 0);
    //                                                                     setBillTotal(newBillTotal);
    //                                                                     setRoundOf(0);
    //                                                                     setOverAllDiscount(0);
    //                                                                     setAdditionalCharge(0);
    //                                                                 }}
    //                                                                 onKeyDown={(e) => {
    //                                                                     if (e.key === "Enter") {
    //                                                                         e.preventDefault();
    //                                                                         productRef.current?.focus();
    //                                                                     } else if (e.key === "ArrowRight" && selectedRowIndex !== null) {
    //                                                                         e.preventDefault();
    //                                                                         setEditingIndex(selectedRowIndex);
    //                                                                     }
    //                                                                 }}
    //                                                             />
    //                                                         </TableCell>
    //                                                         <TableCell align="right" sx={{ fontSize: '0.750rem', padding: '4px 8px' }}>
    //                                                             {editingIndex === index ? (
    //                                                                 <input
    //                                                                     type="number"
    //                                                                     step="0.01"
    //                                                                     style={{ width: '100px', textAlign: 'right' }}
    //                                                                     value={row.price || 0}
    //                                                                     onChange={(e) => handlePriceChange(index, parseFloat(e.target.value) || 0)}
    //                                                                     onBlur={() => setEditingIndex(null)}
    //                                                                     autoFocus
    //                                                                     onKeyDown={(e) => {
    //                                                                         if (e.key === "Enter" && selectedRowIndex !== null) {
    //                                                                             e.preventDefault();
    //                                                                             setEditingIndex(null);
    //                                                                             setSelectedRowIndex((prev) => (prev < rows.length - 1 ? prev + 1 : prev));
    //                                                                         } else if (e.key === "ArrowLeft" && selectedRowIndex !== null) {
    //                                                                             e.preventDefault();
    //                                                                             setEditingIndex(null);
    //                                                                             qtyInputRefs.current[selectedRowIndex]?.focus();
    //                                                                         }
    //                                                                     }}
    //                                                                 />

    //                                                             ) : (
    //                                                                 <b>{row.price}</b>
    //                                                             )}
    //                                                         </TableCell>
    //                                                         <TableCell align="right" sx={{ fontSize: '0.750rem', padding: '4px 8px' }}>
    //                                                             <b>{(row.price * row.quantity || 0).toFixed(2)}</b>
    //                                                         </TableCell>
    //                                                         <TableCell align="right" sx={{ fontSize: '0.750rem', padding: '4px 8px' }}>
    //                                                             <b>{row.GST_per}%</b>
    //                                                         </TableCell>
    //                                                         <TableCell align="right" sx={{ fontSize: '0.750rem', padding: '4px 8px' }}>
    //                                                             <b>{(row.GST_val || 0).toFixed(2)}</b>
    //                                                         </TableCell>
    //                                                         <TableCell align="right" sx={{ fontSize: '0.750rem', padding: '4px 8px' }}>
    //                                                             <b>{row.Total.toFixed(2)}</b>
    //                                                         </TableCell>
    //                                                         <TableCell align="center" sx={{ fontSize: '0.750rem', padding: '4px 8px' }}>
    //                                                             <b>{row.PriceType}</b>
    //                                                         </TableCell>
    //                                                         <TableCell align="center" sx={{ fontSize: '0.750rem', padding: '4px 8px' }}>
    //                                                             {row.GodownPass === 1 ? (
    //                                                                 <Checkbox
    //                                                                     checked={row.checked === 1 || 0}
    //                                                                     onChange={() => handleCheckboxChange(index)}
    //                                                                 />
    //                                                             ) : (
    //                                                                 <b>-</b>
    //                                                             )}
    //                                                         </TableCell>
    //                                                         <TableCell align="right" sx={{ fontSize: '0.750rem', padding: '4px 8px' }}>
    //                                                             <IconButton color="error" onClick={() => handleRemoveClick(index)} size="small">
    //                                                                 <DeleteOutlined />
    //                                                             </IconButton>
    //                                                         </TableCell>
    //                                                     </TableRow>
    //                                                 ))}
    //                                             </>
    //                                         ) : (
    //                                             <>
    //                                                 <TableRow>
    //                                                     <TableCell colSpan={20}>
    //                                                         <center>
    //                                                             <Text type="danger">
    //                                                                 <b>Add Item Details.!</b>
    //                                                             </Text>
    //                                                         </center>
    //                                                     </TableCell>
    //                                                 </TableRow>
    //                                             </>
    //                                         )}
    //                                     </TableBody>

    //                                     <TableFooter>
    //                                         <TableRow>
    //                                             <TableCell sx={{ position: 'sticky', bottom: 0, background: '#95D07C', color: '#171717' }} colSpan={6}><center><b>Total</b></center></TableCell>
    //                                             <TableCell sx={{ position: 'sticky', bottom: 0, background: '#95D07C', color: '#171717' }} align="right"><b>{rows.reduce((acc, r) => acc + (r.price * r.quantity), 0).toFixed(2)}</b></TableCell>
    //                                             <TableCell sx={{ position: 'sticky', bottom: 0, background: '#95D07C', color: '#171717' }}></TableCell>
    //                                             <TableCell sx={{ position: 'sticky', bottom: 0, background: '#95D07C', color: '#171717' }} align="right"><b>{rows.reduce((acc, r) => acc + r.GST_val, 0).toFixed(2)}</b></TableCell>
    //                                             <TableCell sx={{ position: 'sticky', bottom: 0, background: '#95D07C', color: '#171717' }} align="right"><b>{rows.reduce((acc, r) => acc + r.Total, 0).toFixed(2)}</b></TableCell>
    //                                             <TableCell sx={{ position: 'sticky', bottom: 0, background: '#95D07C', color: '#171717' }}></TableCell>
    //                                             <TableCell sx={{ position: 'sticky', bottom: 0, background: '#95D07C', color: '#171717' }}></TableCell>
    //                                             <TableCell sx={{ position: 'sticky', bottom: 0, background: '#95D07C', color: '#171717' }}></TableCell>
    //                                         </TableRow>
    //                                     </TableFooter>

    //                                 </Table>
    //                             </div>
    //                         </TableContainer>
    //                     </div>

    //                     {/* PAYMENT INPUT SECTION */}
    //                     <PaymentPage
    //                         TotalAmount={BillTotal.toFixed(2)}
    //                         BillType={EnteredDetails.BillType}
    //                     />
    //                 </div>
    //                 <div className='col-md-2'>
    //                     <div className="row" style={{
    //                         background: '#fff',
    //                         padding: '8px 10px',
    //                         borderRadius: '12px',
    //                         boxShadow: '0 4px 15px rgba(0,0,0,0.15)',
    //                         marginTop: '10px',
    //                         marginRight: '5px',
    //                         fontSize: '14px', // ↓ decreased font size
    //                     }}
    //                     >
    //                         <div className="col-md-12">
    //                             <b
    //                                 className="text-primary"
    //                                 style={{
    //                                     background: 'linear-gradient(90deg, #7b81ec, #3bd1d3)',
    //                                     WebkitBackgroundClip: 'text',
    //                                     WebkitTextFillColor: 'transparent',
    //                                     marginRight: '6px',
    //                                 }}
    //                             >
    //                                 Bill Number:
    //                             </b>
    //                             <b>{LastBillNo}</b> <Spin spinning={ShowLoader} size="small" />
    //                         </div>
    //                         <div className="col-md-12 mt-2">
    //                             <b
    //                                 className="text-primary"
    //                                 style={{
    //                                     background: 'linear-gradient(90deg, #7b81ec, #3bd1d3)',
    //                                     WebkitBackgroundClip: 'text',
    //                                     WebkitTextFillColor: 'transparent',
    //                                     marginRight: '6px',
    //                                 }}
    //                             >
    //                                 Mapped Rate:
    //                             </b>
    //                             <b>{CustomerRateType}</b>
    //                         </div>
    //                     </div>
    //                     <div className='row'>
    //                         <div className="col-md-12 col-6 mt-3">
    //                             <small style={{ color: "#000000" }}><b>Round Of <b className="text-danger"> *</b></b></small>
    //                             <div style={{ display: 'flex', alignItems: 'center' }}>
    //                                 <Select
    //                                     value={RoundOfSig}
    //                                     style={{ width: 80, marginRight: 8 }}
    //                                     onChange={handleRoundOfSignChange}
    //                                     ref={ROS_Ref}
    //                                     onKeyDown={(e) => {
    //                                         handleKeyDown(e, ROV_Ref, AddBTnRef, false)
    //                                     }}
    //                                 >
    //                                     <option value="+">+</option>
    //                                     <option value="-">-</option>
    //                                 </Select>
    //                                 <Input
    //                                     placeholder="Round Of"
    //                                     allowClear
    //                                     style={{ flexGrow: 1 }}
    //                                     value={RoundOf}
    //                                     onChange={handleRoundOfChange}
    //                                     ref={ROV_Ref}
    //                                     onKeyDown={(e) => {
    //                                         handleKeyDown(e, OAD_Ref, ROS_Ref, false)
    //                                     }}
    //                                 />
    //                             </div>
    //                         </div>
    //                         <div className="col-md-12 col-6 mt-3">
    //                             <small style={{ color: "#000000" }}><b>Over All Discount <b className="text-danger"> *</b></b></small>
    //                             <Input
    //                                 placeholder="Over All Discount"
    //                                 allowClear='true'
    //                                 value={OverAllDiscount}
    //                                 onChange={handleOverAllDiscountChange}
    //                                 ref={OAD_Ref}
    //                                 onKeyDown={(e) => {
    //                                     handleKeyDown(e, ACR_Ref, ROV_Ref, false)
    //                                 }}
    //                             />
    //                         </div>
    //                         <div className="col-md-12 col-6 mt-3">
    //                             <small style={{ color: "#000000" }}><b>Additional Charge <b className="text-danger"> *</b></b></small>
    //                             <Input
    //                                 placeholder="Additional Charge"
    //                                 allowClear='true'
    //                                 value={AdditionalCharge}
    //                                 onChange={handleAdditionalChargeChange}
    //                                 ref={ACR_Ref}
    //                                 onKeyDown={(e) => {
    //                                     handleKeyDown(e, SubmitBtn_Ref, OAD_Ref, false)
    //                                 }}
    //                             />
    //                         </div>
    //                         <div className="col-md-12 col-6 mt-3 mb-2">
    //                             <small style={{ color: "#000000" }}><b>Total <b className="text-danger"> *</b></b></small>
    //                             <Input
    //                                 placeholder="Total"
    //                                 allowClear='true'
    //                                 value={BillTotal.toFixed(2)}
    //                                 readOnly
    //                             />
    //                         </div>
    //                     </div>
    //                     <div style={{ background: '#fff', padding: '7px 10px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.50)', marginTop: '15px', marginRight: '5px', }}>
    //                         <div className='row'>
    //                             {(EnteredDetails.BillType === 'QUOTATION_Cash' || EnteredDetails.BillType === 'QUOTATION_Invoice') ? (
    //                                 <>
    //                                     <div className="col-md-12">
    //                                         {QuotationPrintType === "NEW" ? (
    //                                             <Button
    //                                                 color="cyan"
    //                                                 variant="solid"
    //                                                 block
    //                                                 ref={EsstimateBtn_Ref}
    //                                                 onClick={generatePDF}>
    //                                                 <b>Make Estimate (F11)</b>
    //                                             </Button>
    //                                         ) : (
    //                                             <Button
    //                                                 color="cyan"
    //                                                 variant="solid"
    //                                                 block
    //                                                 ref={PrintQuotation}
    //                                                 onClick={PrintQuotation}>
    //                                                 <b>Print Quotation</b>
    //                                             </Button>
    //                                         )}
    //                                     </div>
    //                                 </>
    //                             ) : (
    //                                 <>
    //                                     <div className="col-md-12 ">
    //                                         {QuotationPrintType === "NEW" ? (
    //                                             <Button
    //                                                 color="cyan"
    //                                                 variant="solid"
    //                                                 block
    //                                                 ref={EsstimateBtn_Ref}
    //                                                 onClick={generatePDF}>
    //                                                 <b>Make Estimate (F11)</b>
    //                                             </Button>
    //                                         ) : (
    //                                             <Button
    //                                                 color="cyan"
    //                                                 variant="solid"
    //                                                 block
    //                                                 ref={PrintQuotation}
    //                                                 onClick={PrintQuotation}>
    //                                                 <b>Print Quotation</b>
    //                                             </Button>
    //                                         )}
    //                                     </div>
    //                                     <div className="col-md-12 mt-3">
    //                                         <Button
    //                                             type="primary"
    //                                             block
    //                                             onClick={(e) => {
    //                                                 F12ValidationRef.current = 0;
    //                                                 SubmitBTNClick();
    //                                             }}
    //                                             ref={SubmitBtn_Ref}
    //                                             onKeyDown={(e) => {
    //                                                 handleKeyDown(e, null, ACR_Ref, true)
    //                                             }}
    //                                         >
    //                                             <b>Submit(F12)</b>
    //                                         </Button>
    //                                     </div>
    //                                 </>
    //                             )}
    //                         </div>
    //                     </div>
    //                 </div>
    //             </div>
    //             <Divider variant="dashed" style={{ borderColor: '#1677ff', marginBottom: '5px', marginTop: '10px', boxShadow: '0 2px 4px rgba(0, 0, 0, 1)' }} />
    //         </div >

    //         <AddCustomerModel
    //             isModalOpen={isModalCustomerOpen}
    //             setIsModalOpen={setIsCustomerModalOpen}
    //             onSuccess={SalesDataLoad}
    //         />

    //         <GodownPassCreate
    //             isModalOpen={isModalGPassOpen}
    //             setIsModalOpen={setIsModalGPassOpen}
    //         />

    //         <br /><br />
    //     </>
    // )
}