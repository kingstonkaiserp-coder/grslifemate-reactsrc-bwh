import React, { useEffect, useState, useRef } from 'react';
import { useNavigate, useLocation } from "react-router-dom";
import { BASE_URL } from "../../App.js";
import { Input, Button, message, DatePicker, Select, Typography, Divider, Spin, Upload, Tooltip } from 'antd';
import { Backdrop, TextField, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, CircularProgress } from '@mui/material';
import { DeleteOutlined, UploadOutlined, ReloadOutlined, PlusOutlined } from '@ant-design/icons';
import axios from 'axios';
import moment from 'moment';
import AddSupplierModal from '../Masters/AddSupplierModel';
import AddItemModel from '../Masters/AddItemModel';
import Swal from 'sweetalert2';

const { Text, Link } = Typography;
const { TextArea } = Input;
const { Option } = Select;

export default function PurchaseOrderCreatePage() {

    const navigate = useNavigate();
    const location = useLocation();
    const [messageApi, contextHolder] = message.useMessage();
    const [spinning, setSpinning] = React.useState(false);
    const [ShowLoader, setShowLoader] = React.useState(false);

    const Name = localStorage.getItem('UserID');
    const locationValue = localStorage.getItem('UserLocation');
    const gstType = localStorage.getItem('gstType');
    const UserLocation = Number(locationValue);

    const [CurrentPoNumber, setCurrentPoNumber] = useState(null);
    const [SearchPoNumber, setSearchPoNumber] = useState(null);

    const [SupplierListData, setSupplierListData] = useState([]);
    const [LocationListData, setLocationListData] = useState([]);
    const [ItemListData, setItemListData] = useState([]);

    const [UOMandBoxQTY, setUOMandBoxQTY] = useState({ UOM: null, BoxQty: null, ItemStock: null });

    const [isModalSupplierOpen, setIsSupplierModalOpen] = useState(false);
    const [isModalItemOpen, setIsItemModalOpen] = useState(false);

    const [PurchaseHeader, setPurchaseHeader] = useState({ Name: null, MobileNo: null, GSTNo: null, Address: null });
    const [PurchaseBody, setPurchaseBody] = useState({ itemName: null, quantity: null, price: null, GST: null });
    const [rows, setRows] = useState([]);
    const [BillTotal, setBillTotal] = useState(0.00);

    const [selectedRowIndex, setSelectedRowIndex] = useState(null);
    const [editingIndex, setEditingIndex] = useState(null);
    const tableRef = useRef(null);
    const [highlightedRowIndex, setHighlightedRowIndex] = useState(null);
    const rowRefs = useRef([]);

    const nameRef = useRef();
    const mobileRef = useRef();
    const productRef = useRef();
    const QtyRef = useRef();
    const AddBTnRef = useRef();
    const SubmitBtn_Ref = useRef();

    const [priceMapping, setPriceMapping] = useState({});
    const [tableFocused, setTableFocused] = useState(false);

    const PONumber = location.state && location.state.PONumber;
    const ROLDatas = location.state && location.state.ROLDatas;
    const SelectedSupplier = location.state && Number(location.state.SupplierID);

    useEffect(() => {
        if (ROLDatas && Array.isArray(ROLDatas)) {
            let newRows = [];
            let newBillTotal = BillTotal;

            ROLDatas.forEach((item) => {
                const ItemCode = item.ItemCode || 0;
                const ItemName = item.ItemName || 0;
                const Rate = item.Rate || 0;
                const GST = item.GST || 0;
                const Quantity = item.ROQ || 0;

                const GST_percentage = GST ? parseFloat(GST) : 0;
                const GST_val = ((Quantity * Rate) * GST_percentage) / 100;
                const total_val1 = Quantity * Rate;
                const total_val = total_val1 + GST_val;
                newBillTotal += total_val;

                const newRow = {
                    itemCode: ItemCode,
                    itemName: ItemName,
                    quantity: Quantity || 0,
                    price: Rate || 0,
                    GST_per: GST_percentage || 0,
                    GST_val: GST_val || 0,
                    Total: total_val
                };

                newRows.push(newRow);
            });

            setRows(prevRows => [...prevRows, ...newRows]);
            setBillTotal(newBillTotal);
            nameRef.current?.focus();

            if (Number(SelectedSupplier)) {
                setPurchaseHeader({ Name: Number(SelectedSupplier) });
            } else {
                AlertMsg("info", "The items do not have a mapped supplier.!", 5);
            }
        }
    }, [ROLDatas]);

    useEffect(() => {
        if (selectedRowIndex !== null && rows[selectedRowIndex]?.itemCode) {
            const SelectedItemCode = rows[selectedRowIndex].itemCode;
            const data = { type: "SalesAddedItemDetails", ItemCode: SelectedItemCode, Location: UserLocation };

            axios.post(BASE_URL + "/SalesEntryApi", data)
                .then(response => {
                    setPriceMapping({
                        F2: response.data?.message?.Price ?? 0,
                        F3: response.data?.message?.Price2 ?? 0,
                        F4: response.data?.message?.Price3 ?? 0,
                        F5: response.data?.message?.Price4 ?? 0,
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

    const updateRowPrice = (newPrice) => {
        if (selectedRowIndex === null) return;

        const updatedRows = rows.map((row, i) =>
            i === selectedRowIndex
                ? {
                    ...row,
                    price: newPrice,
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
        // setBillTotal(updatedRows.reduce((acc, row) => acc + row.Total, 0));
        // setRoundOf(0);
        // setOverAllDiscount(0);
        // setAdditionalCharge(0);
    };

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "F1") {
                e.preventDefault();
                if (tableFocused) {
                    setSelectedRowIndex(null);
                } else if (rows.length > 0) {
                    setSelectedRowIndex(0);
                }
                setTableFocused(!tableFocused);
            } else if (e.key === "ArrowDown" && selectedRowIndex !== null) {
                e.preventDefault();
                setSelectedRowIndex((prev) => (prev < rows.length - 1 ? prev + 1 : prev));
            } else if (e.key === "ArrowUp" && selectedRowIndex !== null) {
                e.preventDefault();
                setSelectedRowIndex((prev) => (prev > 0 ? prev - 1 : prev));
            } else if (priceMapping[e.key] !== undefined && selectedRowIndex !== null) {
                e.preventDefault();
                updateRowPrice(priceMapping[e.key]);
            } else if (e.key === "F6" && selectedRowIndex !== null) {
                e.preventDefault();
                setEditingIndex(selectedRowIndex);
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [selectedRowIndex, rows, priceMapping, tableFocused]);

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
        // setBillTotal(updatedRows.reduce((acc, row) => acc + row.Total, 0));
        // setRoundOf(null);
        // setOverAllDiscount(null);
        // setAdditionalCharge(null);
    };

    useEffect(() => {
        nameRef.current?.focus();
        ItemSupplierDataLoad();
        ItemLocationDataLoad();
        PurchaseOrderLimit();
        LoadPONumber('');

        SupplierChange(SelectedSupplier);

        if (PONumber) {
            PORepeatDataLoad();
        }
    }, []);

    const LoadPONumber = (val) => {
        setSpinning(true);

        const datas = {
            type: "PONumberDetailsLoad",
            PONumber: val || CurrentPoNumber
        }

        axios.post(BASE_URL + '/PurchaseEntryApi', datas)
            .then(response => {
                setCurrentPoNumber(response.data.message.CurrentPONO);
                setSearchPoNumber(response.data.message.SearchPONO);

                const THData = response.data.message.Header;
                const TDList = response.data.message.Trailer;

                if (THData.length > 0 && TDList.length > 0) {
                    setPurchaseHeader({ Name: Number(THData[0].Name), MobileNo: THData[0].MobileNo, GSTNo: THData[0].GSTNo, Address: THData[0].Address });

                    if (!Array.isArray(TDList) || TDList.length === 0) {
                        console.error("TableDetails is missing or empty");
                        return;
                    }
                    let newRows = [];

                    TDList.forEach(TD => {
                        const GST_percentage = TD.IGST_percentage ? parseFloat(TD.IGST_percentage) : 0;
                        const quantity = TD.Qunatity || 0;
                        const price = TD.Price || 0;
                        const basePrice = quantity * price;

                        let GST_val = 0;
                        let total_val = 0;

                        if (gstType === 'Includes') {
                            const GST_val_Cal = basePrice / (1 + GST_percentage / 100);
                            GST_val = basePrice - GST_val_Cal;
                            total_val = basePrice;
                        } else {
                            GST_val = (basePrice * GST_percentage) / 100;
                            total_val = basePrice + GST_val;
                        }

                        newRows.push({
                            itemCode: TD.ItemCode,
                            itemName: TD.itemName,
                            quantity: quantity || 0,
                            price: price || 0,
                            GST_per: GST_percentage || 0,
                            GST_val: GST_val || 0,
                            Total: total_val
                        });
                    });
                    setRows(prevRows => [...prevRows, ...newRows]);
                } else {
                    setPurchaseHeader([]);
                    setRows([]);
                    setTimeout(() => {
                        AlertMsg("info", "Entered PO Number details not found, so the current PO Number is being displayed.", 3);
                    }, 1000);
                }

            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    }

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

    const PORepeatDataLoad = () => {
        setSpinning(true);

        const data = {
            type: "PORepeatDataLoad",
            PONumber: PONumber
        }

        axios.post(BASE_URL + '/PurchaseEntryApi', data)
            .then(response => {
                const THData = response.data.message.Header;
                setPurchaseHeader({ Name: Number(THData[0].Name), MobileNo: THData[0].MobileNo, GSTNo: THData[0].GSTNo, Address: THData[0].Address });

                const TDList = response.data.message.Trailer;
                if (!Array.isArray(TDList) || TDList.length === 0) {
                    console.error("TableDetails is missing or empty");
                    return;
                }
                let newRows = [];

                TDList.forEach(TD => {
                    // const GST_percentage = TD.IGST_percentage ? parseFloat(TD.IGST_percentage) : 0;
                    // const quantity = TD.Qunatity || 0;
                    // const price = TD.Price || 0;
                    // const GST_val = (quantity * price * GST_percentage) / 100;
                    // const total_val = (quantity * price) + GST_val;
                    const GST_percentage = TD.IGST_percentage ? parseFloat(TD.IGST_percentage) : 0;
                    const quantity = TD.Qunatity || 0;
                    const price = TD.Price || 0;
                    const basePrice = quantity * price;

                    let GST_val = 0;
                    let total_val = 0;

                    if (gstType === 'Includes') {
                        const GST_val_Cal = basePrice / (1 + GST_percentage / 100);
                        GST_val = basePrice - GST_val_Cal;
                        total_val = basePrice;
                    } else {
                        GST_val = (basePrice * GST_percentage) / 100;
                        total_val = basePrice + GST_val;
                    }

                    newRows.push({
                        itemCode: TD.ItemCode,
                        itemName: TD.itemName,
                        quantity: quantity || 0,
                        price: price || 0,
                        GST_per: GST_percentage || 0,
                        GST_val: GST_val || 0,
                        Total: total_val
                    });
                });

                setRows(prevRows => [...prevRows, ...newRows]);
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

        const datas = { type: "ItemList" }

        axios.post(BASE_URL + '/CommonApi', datas)
            .then(response => {
                setItemListData(response.data.message);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    };

    const SupplierChange = async (value) => {
        if (rows.length > 0) {
            const result = await Swal.fire({
                title: "If you change the name, the table items will be removed?",
                showCancelButton: true,
                confirmButtonText: "Ok Remove.!",
            });

            if (!result.isConfirmed) return;

            setPurchaseHeader({ ...PurchaseHeader, Name: value });
            setPurchaseBody({ itemName: null, quantity: null, price: null, GST: null });
            setRows([]);
        } else {
            setPurchaseHeader({ ...PurchaseHeader, Name: value });
            setPurchaseBody({ itemName: null, quantity: null, price: null, GST: null });
        }

        if (value) {
            setSpinning(true);
            const datas = {
                type: "SupplierDetailsLoad",
                SupplierID: value,
                UserLocation: UserLocation,
            };
            try {
                const response = await axios.post(BASE_URL + '/CommonApi', datas);
                const msg = response.data.message || {};
                setPurchaseHeader(prevState => ({
                    ...prevState,
                    MobileNo: msg.MobileNo,
                    GSTNo: msg.GSTNo,
                    Address: msg.Address
                }));
                setItemListData(msg.ItemList);
            } catch (error) {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            } finally {
                setSpinning(false);
            }
        } else {
            setSpinning(false);
        }
    };

    const ItemChange = (value) => {
        setSpinning(true);
        setPurchaseBody({ ...PurchaseBody, itemName: value })

        if (value) {
            const datas = { type: "PoItemDetailsLoad", ItemCode: value, UserLocation: UserLocation }
            axios.post(BASE_URL + '/PurchaseEntryApi', datas)
                .then(response => {
                    setPurchaseBody(prevState => ({
                        ...prevState,
                        price: response.data?.message?.Price ?? 0,
                        GST: response.data?.message?.GST ?? 0,
                    }));
                    setUOMandBoxQTY(prevState => ({
                        ...prevState,
                        UOM: response.data?.message?.UOM ?? null,
                        BoxQty: response.data?.message?.BOXQTY ?? null,
                        ItemStock: response.data?.message?.ItemStock ?? null,
                    }));
                    // console.log(response.data.message.price);
                    // setItemListData(response.data.message.ItemList);
                }).catch(error => {
                    AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
                }).finally(() => {
                    setSpinning(false);
                });
        } else {
            setSpinning(false);
            setUOMandBoxQTY(prevState => ({
                ...prevState,
                UOM: null,
                BoxQty: null,
            }));
        }
    }

    const handleAddClick = () => {

        if (!PurchaseBody.itemName || !PurchaseBody.quantity) {
            AlertMsg("warning", "Fill All Fields Before Add Button Click.!", 1);
            return false;
        } else if (!PurchaseBody.price) {
            AlertMsg("info", "Price not updated for this item.!", 2);
            return false;
        } else {
            AlertMsg("success", "Added.!", 1);
        }

        const itemName = PurchaseBody.itemName;
        const splitItemName = itemName.split("^");

        const existingItemIndex = rows.findIndex(row => row.itemCode === splitItemName[0]);
        if (existingItemIndex !== -1) {
            setHighlightedRowIndex(existingItemIndex);
            rowRefs.current[existingItemIndex]?.scrollIntoView({ behavior: "smooth", block: "center" });
            setTimeout(() => setHighlightedRowIndex(null), 2000);
            AlertMsg("warning", "This item is already added.!", 1);
            return false;
        }

        const GST_percentage = PurchaseBody.GST ? parseFloat(PurchaseBody.GST) : 0;
        const basePrice = PurchaseBody.quantity * PurchaseBody.price;
        let GST_val = 0;
        let total_val = 0;
        if (gstType === 'Includes') {
            const GST_val_Cal = basePrice / (1 + GST_percentage / 100);
            GST_val = basePrice - GST_val_Cal;
            total_val = basePrice;
        } else {
            GST_val = (basePrice * GST_percentage) / 100;
            total_val = basePrice + GST_val;
        }

        const FinalTotal = BillTotal + total_val;


        // // excluding GST
        // const GST_percentage = PurchaseBody.GST ? parseFloat(PurchaseBody.GST) : 0;
        // const GST_val = ((PurchaseBody.quantity * PurchaseBody.price) * GST_percentage) / 100;
        // const total_val1 = PurchaseBody.quantity * PurchaseBody.price;
        // const total_val = total_val1 + GST_val;
        // const FinalTotal = BillTotal + total_val;

        // // including GST
        // const GST_percentage = PurchaseBody.GST ? parseFloat(PurchaseBody.GST) : 0;
        // const GST_val_Cal = (PurchaseBody.quantity * PurchaseBody.price) / (1 + GST_percentage / 100);
        // const GST_val = (PurchaseBody.quantity * PurchaseBody.price) - GST_val_Cal;
        // const total_val = (PurchaseBody.quantity * PurchaseBody.price);
        // const FinalTotal = BillTotal + total_val;

        setBillTotal(FinalTotal);

        const newRow = {
            itemCode: splitItemName[0],
            itemName: splitItemName[1],
            quantity: PurchaseBody.quantity || 0,
            price: PurchaseBody.price || 0,
            GST_per: GST_percentage || 0,
            GST_val: GST_val || 0,
            Total: total_val
        };
        setRows([...rows, newRow]);
        setPurchaseBody((prevState) => ({ ...prevState, itemName: null, quantity: null, price: null, discount: null, MRP: null, BatchNo: null, SerialNo: null }));
        productRef.current?.focus();
    };

    const handleRemoveClick = (index) => {
        const updatedRows = rows.filter((row, i) => i !== index);
        setRows(updatedRows);

        const newBillTotal = updatedRows.reduce((acc, row) => acc + row.Total, 0);
        setBillTotal(newBillTotal);
    };

    const AlertMsg = (type, msg, duration) => {
        messageApi.open({
            type: type,
            content: msg,
            duration: duration,
        });
    };

    const SubmitBTNClick = () => {
        setSpinning(true);

        if (!PurchaseHeader.Name || !PurchaseHeader.MobileNo) {
            AlertMsg("warning", "Fill All All Header Fields Before Submit Button Click.!", 1);
            setSpinning(false);
            return false;
        }
        if (rows.length == 0) {
            AlertMsg("info", "Add Minimum One Item Before Submit Button Click.!!", 3);
            setSpinning(false);
            return false;
        }

        const formData = new FormData();
        formData.append('Name', PurchaseHeader.Name);
        formData.append('MobileNo', PurchaseHeader.MobileNo);
        formData.append('GSTNo', PurchaseHeader.GSTNo);
        formData.append('Address', PurchaseHeader.Address);
        const serializedRows = JSON.stringify(rows);
        formData.append('TableRows', serializedRows);
        formData.append('BillTotal', BillTotal);
        formData.append('type', 'PurchaseOrderSubmit');

        axios.post(BASE_URL + '/PurchaseEntryApi', formData)
            .then(response => {
                setPurchaseHeader({ Name: null, MobileNo: null, GSTNo: null, Address: null });
                setPurchaseBody({ itemName: null, quantity: null, price: null, discount: null });
                setRows([]);
                setBillTotal(0.00);
                AlertMsg('success', 'Data Added Successfully.!', 2);
                navigate(-1);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    }

    return (
        <>
            {contextHolder}
            <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={spinning} >
                <CircularProgress color="inherit" />
            </Backdrop>
            <div className="m-4">
                <Divider style={{ borderColor: '#1677ff' }}>
                    <b style={{ fontSize: '12px' }}>
                        <h6><b>Purchase Order</b></h6>
                    </b>
                </Divider>

                <div
                    style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        borderRadius: '14px',
                        transition: 'all 0.3s ease-in-out',
                    }}
                >
                    {/* Left Container */}
                    <div
                        className="row"
                        style={{
                            background: '#ffffff',
                            padding: '12px 16px',
                            borderRadius: '14px',
                            boxShadow: '0 6px 20px rgba(0,0,0,0.08)',
                            fontSize: '13px',
                            marginRight: '8px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                            cursor: 'pointer',
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.transform = 'translateY(-3px)';
                            e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.15)';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.08)';
                        }}
                    >
                        <Spin spinning={ShowLoader} size="small">
                            <div className="col-md-12" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <b
                                    className="text-primary"
                                    style={{
                                        background: 'linear-gradient(90deg, #7b81ec, #3bd1d3)',
                                        WebkitBackgroundClip: 'text',
                                        WebkitTextFillColor: 'transparent',
                                        fontSize: '14px',
                                        fontWeight: 600,
                                    }}
                                >Current PO No: </b>
                                <b>{CurrentPoNumber}</b>
                            </div>
                        </Spin>
                    </div>

                    {/* Right Container */}
                    <div
                        className="row"
                        style={{
                            background: '#ffffff',
                            padding: '12px 16px',
                            borderRadius: '14px',
                            boxShadow: '0 6px 20px rgba(0,0,0,0.08)',
                            fontSize: '13px',
                            marginRight: '8px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                            cursor: 'pointer',
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.transform = 'translateY(-3px)';
                            e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.15)';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.08)';
                        }}
                    >
                        <Spin spinning={ShowLoader} size="small">
                            <div className="col-md-12" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <b
                                    className="text-primary"
                                    style={{
                                        background: 'linear-gradient(90deg, #7b81ec, #3bd1d3)',
                                        WebkitBackgroundClip: 'text',
                                        WebkitTextFillColor: 'transparent',
                                        fontSize: '14px',
                                        fontWeight: 600,
                                    }}
                                >
                                    PO No Search:
                                </b>
                                <Input
                                    style={{
                                        width: '180px',
                                        borderRadius: '8px',
                                        border: '1px solid #e0e0e0',
                                        transition: 'all 0.3s ease',
                                    }}
                                    placeholder="Enter PO Number"
                                    value={SearchPoNumber || CurrentPoNumber}
                                    onChange={(e) => {
                                        setSearchPoNumber(e.target.value)
                                        const trimmedValue = e.target.value.trim();
                                        if (trimmedValue && trimmedValue.length > 10) {
                                            LoadPONumber(trimmedValue);
                                        }
                                    }}
                                    size="small"
                                    onFocus={(e) => (e.target.style.borderColor = '#7b81ec')}
                                    onBlur={(e) => (e.target.style.borderColor = '#e0e0e0')}
                                />
                            </div>
                        </Spin>
                    </div>
                </div>

                <div className='row mt-1'>
                    <div className="col-md-3 mt-2">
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
                            ref={nameRef}
                            onKeyDown={(e) => {
                                handleKeyDown(e, mobileRef, null, false)
                            }}
                            disabled={PONumber}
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
                            ref={mobileRef}
                            onKeyDown={(e) => {
                                handleKeyDown(e, productRef, nameRef, false)
                            }}
                            disabled={PONumber}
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
                            disabled
                            allowClear='true'
                        />
                    </div>
                </div>
                <Divider style={{ borderColor: '#1677ff', }} ><b style={{ fontSize: '12px' }}>Item Details</b></Divider>
                <div className='row mt-3'>
                    <div className="col-md-5 mt-2">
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
                                <Text onClick={ItemSupplierDataLoad}>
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
                            ref={productRef}
                            onKeyDown={(e) => {
                                handleKeyDown(e, QtyRef, mobileRef, false)
                            }}
                        >
                            {ItemListData && ItemListData.length > 0 ? (
                                ItemListData.sort((a, b) => a.Label.localeCompare(b.Label)).map((row) => {
                                    const isSelected = PurchaseBody.itemName === row.Value + "^" + row.Label;
                                    return (
                                        <Option
                                            key={row.Value}
                                            value={row.Value + "^" + row.Label}
                                            label={row.Label}
                                            style={{
                                                backgroundColor: isSelected ? '#e6f7ff' : 'white',
                                                fontWeight: isSelected ? 'bold' : 'normal',
                                            }}
                                        >
                                            {row.Label}
                                        </Option>
                                    );
                                })
                            ) : null}
                        </Select>
                    </div>
                    <div className="col-md-5 mt-2">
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
                                setPurchaseBody({ ...PurchaseBody, quantity: truncatedInput });
                            }}
                            allowClear='true'
                            ref={QtyRef}
                            onKeyDown={(e) => {
                                handleKeyDown(e, AddBTnRef, productRef, false)
                            }}
                        />
                    </div>
                    {/* <div className="col-md-4 mt-2">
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
                    </div> */}
                    <div className="col-md-2 mt-2">
                        <br />
                        <Button
                            type="primary"
                            block
                            onClick={handleAddClick}
                            ref={AddBTnRef}
                            onKeyDown={(e) => {
                                handleKeyDown(e, SubmitBtn_Ref, QtyRef, true)
                            }}
                        >
                            <b>Add</b>
                        </Button>
                    </div>
                </div>
                <hr />
                <TableContainer component={Paper} sx={{ boxShadow: 1, borderRadius: 2 }}>
                    <Table sx={{ minWidth: 650, tableLayout: 'auto' }} size="small" aria-label="a dense table">
                        <TableHead>
                            <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                                <TableCell sx={{ fontWeight: 'bold', color: '#333', fontSize: '0.875rem', padding: '4px 8px' }}>Item Name</TableCell>
                                <TableCell align="center" sx={{ fontWeight: 'bold', color: '#333', fontSize: '0.875rem', padding: '4px 8px' }}>Quantity</TableCell>
                                <TableCell align="center" sx={{ fontWeight: 'bold', color: '#333', fontSize: '0.875rem', padding: '4px 8px' }}>Price</TableCell>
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
                                            key={index}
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
                                            <TableCell align="center" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>
                                                {row.quantity}
                                            </TableCell>
                                            <TableCell align="center" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>
                                                {/* {row.price} */}
                                                {editingIndex === index ? (
                                                    <input
                                                        type="number"
                                                        step="0.01"
                                                        style={{ width: '100px', textAlign: 'right' }}
                                                        value={row.price || 0}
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
                                                                const newTotal = (r.price * r.quantity) + (newGSTVal);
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
                                        <TableCell colSpan={4}>
                                            <center>Total</center>
                                        </TableCell>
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
                    <div className="col-md-12 mt-2">
                        <Button
                            type="primary"
                            block
                            onClick={SubmitBTNClick}
                            ref={SubmitBtn_Ref}
                            onKeyDown={(e) => {
                                handleKeyDown(e, null, AddBTnRef, true)
                            }}
                        >
                            <b>Submit</b>
                        </Button>
                    </div>
                </div>
            </div>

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