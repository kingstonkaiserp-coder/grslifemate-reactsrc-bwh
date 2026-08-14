import React, { useEffect, useState, useRef } from 'react';
import { useNavigate, useLocation } from "react-router-dom";
import { BASE_URL } from "../../App.js";
import { Input, Button, message, DatePicker, Select, Typography, Divider, Spin, Upload, Tooltip } from 'antd';
import { Backdrop, TextField, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, CircularProgress } from '@mui/material';
import { DeleteOutlined, PlusCircleOutlined, ReloadOutlined, PlusOutlined } from '@ant-design/icons';
import axios from 'axios';
import moment from 'moment';
import PaymentPage from "../Includes/PaymentPage.js";
import { usePayment } from "../Includes/PaymentContext.js";

const { Text, Link } = Typography;
const { TextArea } = Input;
const { Option } = Select;

export default function SalesReturnEntry() {
    const navigate = useNavigate();
    const location = useLocation();
    const [messageApi, contextHolder] = message.useMessage();
    const [spinning, setSpinning] = React.useState(false);
    const { paymentRows, totalEnteredAmount } = usePayment();

    const [selectedRowIndex, setSelectedRowIndex] = useState(null);
    const [editingIndex, setEditingIndex] = useState(null);
    const tableRef = useRef(null);

    const nameRef = useRef();
    const mobileRef = useRef();
    const GSTRef = useRef();
    const SalesDateRef = useRef();
    const locationRef = useRef();
    const ProTypeRef = useRef();
    const productRef = useRef();
    const QtyRef = useRef();
    const AddBTnRef = useRef();
    const ReasonRef = useRef();
    const CancelBtn_Ref = useRef();
    const SubmitBtn_Ref = useRef();

    const AppBase = localStorage.getItem('Base') || '';
    const UserID = localStorage.getItem('UserID');
    const UserLocation = localStorage.getItem('UserLocation')

    const [ItemListData, setItemListData] = useState([]);
    const [LocationListData, setLocationListData] = useState([]);
    const [Row, setRow] = useState([]);

    const [SRHeadDetails, setSRHeadDetails] = useState({ Name: null, MobileNo: null, GSTNo: null, SalesDate: null, Location: null, ReturnComments: null, ItemType: null, GivenAmount: 0 });
    const [AddingItemDetails, setAddingItemDetails] = useState({ ItemName: null, Quantity: null, Rate: null, GST: null });

    const [priceMapping, setPriceMapping] = useState({});
    const [tableFocused, setTableFocused] = useState(false);

    const TT = Row.reduce((acc, row) => acc + (row.TOTAL || 0), 0).toFixed(2);
    useEffect(() => {
        setSRHeadDetails({ ...SRHeadDetails, GivenAmount: TT });
    }, [TT]);

    useEffect(() => {
        if (selectedRowIndex !== null && Row[selectedRowIndex]?.ItemCode) {
            const SelectedItemCode = Row[selectedRowIndex].ItemCode;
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

    const updateRowPrice = (newPrice) => {
        if (selectedRowIndex === null) return;

        const updatedRows = Row.map((row, i) =>
            i === selectedRowIndex ? {
                ...row,
                Price: newPrice,
                Discount_Percentage: parseFloat(row.Discount_Percentage) || 0,
                Discount_Value: (row.Qunatity * newPrice * (parseFloat(row.Discount_Percentage) || 0)) / 100,
                IGST_percentage: parseFloat(row.IGST_percentage) || 0,
                IGST_value: (row.Qunatity * newPrice * (parseFloat(row.IGST_percentage) || 0)) / 100,
                TOTAL:
                    row.Qunatity * newPrice -
                    (row.Qunatity * newPrice * (parseFloat(row.Discount_Percentage) || 0)) / 100 +
                    (row.Qunatity * newPrice * (parseFloat(row.IGST_percentage) || 0)) / 100,
            } : row
        );

        setRow(updatedRows);
        // setBillTotal(updatedRows.reduce((acc, row) => acc + row.Total, 0));
        // setRoundOf(0);
        // setOverAllDiscount(0);
        // setAdditionalCharge(0);
    };

    // useEffect(() => {
    //     const handleKeyDown = (e) => {
    //         if (e.key === "F1") {
    //             e.preventDefault();
    //             if (tableFocused) {
    //                 setSelectedRowIndex(null);
    //             } else if (Row.length > 0) {
    //                 setSelectedRowIndex(0);
    //             }
    //             setTableFocused(!tableFocused);
    //         } else if (e.key === "ArrowDown" && selectedRowIndex !== null) {
    //             e.preventDefault();
    //             setSelectedRowIndex((prev) => (prev < Row.length - 1 ? prev + 1 : prev));
    //         } else if (e.key === "ArrowUp" && selectedRowIndex !== null) {
    //             e.preventDefault();
    //             setSelectedRowIndex((prev) => (prev > 0 ? prev - 1 : prev));
    //         } else if (priceMapping[e.key] !== undefined && selectedRowIndex !== null) {
    //             e.preventDefault();
    //             updateRowPrice(priceMapping[e.key]);
    //         } else if (e.key === "F6" && selectedRowIndex !== null) {
    //             e.preventDefault();
    //             setEditingIndex(selectedRowIndex);
    //         }
    //     };

    //     window.addEventListener("keydown", handleKeyDown);
    //     return () => {
    //         window.removeEventListener("keydown", handleKeyDown);
    //     };
    // }, [selectedRowIndex, Row, priceMapping, tableFocused]);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "F6") {
                e.preventDefault();
                if (tableFocused) {
                    setSelectedRowIndex(null);
                    productRef.current?.focus();
                } else if (Row.length > 0) {
                    productRef.current?.blur();
                    setSelectedRowIndex(0);
                }
                setTableFocused(!tableFocused);
            } else if (e.key === "ArrowDown" && selectedRowIndex !== null) {
                e.preventDefault();
                setEditingIndex(null);
                setSelectedRowIndex((prev) => (prev < Row.length - 1 ? prev + 1 : prev));
            } else if (e.key === "ArrowUp" && selectedRowIndex !== null) {
                e.preventDefault();
                setEditingIndex(null);
                setSelectedRowIndex((prev) => (prev > 0 ? prev - 1 : prev));
            } else if (priceMapping[e.key] !== undefined && selectedRowIndex !== null) {
                e.preventDefault();
                setEditingIndex(null);
                updateRowPrice(priceMapping[e.key], e.key);
            } else if (e.key === "F5" && selectedRowIndex !== null) {
                e.preventDefault();
                setEditingIndex(selectedRowIndex);
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [selectedRowIndex, Row, priceMapping, tableFocused]);


    useEffect(() => {
        ItemListDataLoad();
        SalesDataLoad();
        nameRef.current?.focus();
    }, []);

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

    const SalesDataLoad = () => {
        setSpinning(true);

        const data = { type: "SalesDataLoad", Location: UserLocation, Base: AppBase }

        axios.post(BASE_URL + '/SalesEntryApi', data)
            .then(response => {
                setLocationListData(response.data.message.Location);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    };

    const ItemChange = (value) => {
        setSpinning(true);
        setAddingItemDetails(prevState => ({
            ...prevState,
            ItemName: value,
        }))

        if (value) {
            const data = { type: "SalesAddedItemDetails", ItemCode: value, Location: UserLocation }
            axios.post(BASE_URL + '/SalesEntryApi', data)
                .then(response => {
                    setAddingItemDetails(prevState => ({
                        ...prevState,
                        GST: response.data?.message?.GST ?? 0,
                        Rate: response.data?.message?.Price ?? 0
                    }));
                }).catch(error => {
                    AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
                }).finally(() => {
                    setSpinning(false);
                });
        } else {
            setSpinning(false);
        }
    }

    const AlertMsg = (type, msg, duration) => {
        messageApi.open({
            type: type,
            content: msg,
            duration: duration,
        });
    };

    const ADDBtnClick = () => {
        if (!AddingItemDetails.ItemName || !AddingItemDetails.Quantity) {
            AlertMsg("warning", "Please fill all fields before adding an item.", 2);
            return;
        }

        if (!AddingItemDetails.Rate) {
            AlertMsg("info", "Price not updated for this item.!", 2);
            return false;
        }

        const [ItemCode, ItemLabel] = AddingItemDetails.ItemName.split("^");

        const newItem = {
            ItemType: AddingItemDetails.ItemType,
            ItemCode: ItemCode,
            Item: ItemLabel,
            Price: parseFloat(AddingItemDetails.Rate),
            Qunatity: parseInt(AddingItemDetails.Quantity),
            References: "-",
            // Discount_Percentage: 0,
            // Discount_Value: 0,
            IGST_percentage: AddingItemDetails.GST,
            IGST_value: ((parseInt(AddingItemDetails.Quantity) * parseFloat(AddingItemDetails.Rate)) * AddingItemDetails.GST) / 100,
            TOTAL: parseFloat(AddingItemDetails.Quantity) * parseFloat(AddingItemDetails.Rate),
        };

        setRow([...Row, newItem]);
        setAddingItemDetails({ ItemName: null, Quantity: null, Rate: null, ItemType: null });
    };

    const handleRemoveClick = (index) => {
        const updatedRows = Row.filter((row, i) => i !== index);
        setRow(updatedRows);
    };

    const handlePriceChange = (index, newPrice) => {

        const updatedRows = Row.map((row, i) => {
            if (i === index) {
                const newdiscount_percentage = row.Discount_Percentage ? parseFloat(row.Discount_Percentage) : 0;
                const newGST_percentage = row.IGST_percentage ? parseFloat(row.IGST_percentage) : 0;
                const newdiscount_val = (row.Qunatity * newPrice) * (newdiscount_percentage / 100);
                const newGST_val = ((row.Qunatity * newPrice) * newGST_percentage) / 100;
                const newtotal_val1 = (row.Qunatity * newPrice) - newdiscount_val;
                const newtotal_val = newtotal_val1 + newGST_val;

                return {
                    ...row,
                    Price: newPrice,
                    // Discount_Percentage: newdiscount_percentage,
                    // Discount_Value: newdiscount_val,
                    IGST_percentage: newGST_percentage,
                    IGST_value: newGST_val,
                    TOTAL: newtotal_val
                };
            }
            return row;
        });

        setRow(updatedRows);
        // setBillTotal(updatedRows.reduce((acc, row) => acc + row.Total, 0));
        // setRoundOf(null);
        // setOverAllDiscount(null);
        // setAdditionalCharge(null);
    };

    const SubmitBTNClick = () => {
        setSpinning(true);

        if (!SRHeadDetails.Name) {
            AlertMsg("info", "Enter Customer Name.!", 3);
            nameRef.current?.focus();
            setSpinning(false);
            return false;
        } else if (!SRHeadDetails.MobileNo) {
            AlertMsg("info", "Enter Mobile Number.!", 3);
            mobileRef.current?.focus();
            setSpinning(false);
            return false;
        // } else if (!SRHeadDetails.GSTNo) {
        //     AlertMsg("info", "Enter GST Number.!", 3);
        //     GSTRef.current?.focus();
        //     setSpinning(false);
        //     return false;
        } else if (!SRHeadDetails.SalesDate) {
            AlertMsg("info", "Select The Date.!", 3);
            SalesDateRef.current?.focus();
            setSpinning(false);
            return false;
        } else if (!SRHeadDetails.Location) {
            AlertMsg("info", "Select The Location.!", 3);
            locationRef.current?.focus();
            setSpinning(false);
            return false;
        } else if (!SRHeadDetails.ItemType) {
            AlertMsg("info", "Select The Return Type.!", 3);
            ProTypeRef.current?.focus();
            setSpinning(false);
            return false;
        } else if (Row.length == 0) {
            AlertMsg("info", "Add Minimum One Before Submit Button Click.!!", 2);
            setSpinning(false);
            return false;
        } else if (!SRHeadDetails.ReturnComments) {
            AlertMsg("info", "Enter The Comments.!", 3);
            ReasonRef.current?.focus();
            setSpinning(false);
            return false;
        } else if (!paymentRows) {
            AlertMsg("warning", "Payment Type is Required.!", 1);
            setSpinning(false);
            return false;
        } else if (totalEnteredAmount !== Row.reduce((acc, row) => acc + (row.TOTAL || 0), 0)) {
            AlertMsg("info", `Total entered amount ₹${totalEnteredAmount} does not match Bill Total ₹${Row.reduce((acc, row) => acc + (row.TOTAL || 0), 0).toFixed(2)}`, 3);
            setSpinning(false);
            return false;
        }

        const data = {
            type: "OpenSalesReturnSubmit",
            CustomerName: SRHeadDetails.Name,
            MobileNo: SRHeadDetails.MobileNo,
            GSTNo: SRHeadDetails.GSTNo || '-',
            ReturnDate: SRHeadDetails.SalesDate,
            Location: SRHeadDetails.Location,
            ItemType: SRHeadDetails.ItemType,
            ReturnComments: SRHeadDetails.ReturnComments,
            TableRow: Row,
            PaymentType: paymentRows,
            UserLocation: UserLocation,
            UserID: UserID
        }
        axios.post(BASE_URL + '/SalesEntryApi', data)
            .then(response => {
                setSRHeadDetails({ Name: null, MobileNo: null, GSTNo: null, SalesDate: null, Location: null, ReturnComments: null });
                setRow([]);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    };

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

    return (
        <>
            {contextHolder}
            <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={spinning} >
                <CircularProgress color="inherit" />
            </Backdrop>
            <div className="m-4">
                <Divider style={{ borderColor: '#1677ff' }}>
                    <b style={{ fontSize: '12px' }}>
                        <h6><b>Open Sales Return</b></h6>
                    </b>
                </Divider>
                <div className='row mt-3'>
                    <div className="col-md-4 mt-2">
                        <Text><b style={{ color: '#878793' }}>Name</b></Text>
                        <Input
                            placeholder="Name"
                            value={SRHeadDetails.Name}
                            onChange={(e) => setSRHeadDetails({ ...SRHeadDetails, Name: e.target.value })}
                            allowClear='true'
                            ref={nameRef}
                            onKeyDown={(e) => { handleKeyDown(e, mobileRef, null, false) }}
                        />
                    </div>
                    <div className="col-md-4 mt-2">
                        <Text><b style={{ color: '#878793' }}>Mobile No</b></Text>
                        <Input
                            placeholder="Mobile No"
                            value={SRHeadDetails.MobileNo}
                            onChange={(e) => setSRHeadDetails({ ...SRHeadDetails, MobileNo: e.target.value })}
                            allowClear='true'
                            ref={mobileRef}
                            onKeyDown={(e) => { handleKeyDown(e, GSTRef, nameRef, false) }}
                        />
                    </div>
                    <div className="col-md-4 mt-2">
                        <Text><b style={{ color: '#878793' }}>GST No</b></Text>
                        <Input
                            placeholder="GST No"
                            value={SRHeadDetails.GSTNo}
                            onChange={(e) => setSRHeadDetails({ ...SRHeadDetails, GSTNo: e.target.value })}
                            allowClear='true'
                            ref={GSTRef}
                            onKeyDown={(e) => { handleKeyDown(e, SalesDateRef, mobileRef, false) }}
                        />
                    </div>
                    <div className="col-md-4 mt-2">
                        <Text><b style={{ color: '#878793' }}>Return Date</b></Text>
                        <DatePicker
                            style={{ width: '100%' }}
                            placeholder="Purchase Date"
                            value={SRHeadDetails.SalesDate ? moment(SRHeadDetails.SalesDate).startOf('day') : null}
                            onChange={(date) => setSRHeadDetails({ ...SRHeadDetails, SalesDate: date ? date.format('YYYY-MM-DD') : null })}
                            allowClear='true'
                            ref={SalesDateRef}
                            // onKeyDown={(e) => { handleKeyDown(e, locationRef, GSTRef, false) }}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    const currentDate = moment().format('YYYY-MM-DD');
                                    setSRHeadDetails({ ...SRHeadDetails, SalesDate: currentDate })
                                    locationRef.current?.focus();
                                } else {
                                    handleKeyDown(e, locationRef, GSTRef, false)
                                }
                            }}
                        />
                    </div>
                    <div className="col-md-4 mt-2">
                        <Text><b style={{ color: '#878793' }}>Location</b></Text>
                        <Select
                            style={{ width: '100%' }}
                            placeholder="Location"
                            showSearch
                            optionFilterProp="label"
                            value={SRHeadDetails.Location}
                            onChange={(value) => setSRHeadDetails({ ...SRHeadDetails, Location: value })}
                            ref={locationRef}
                            onKeyDown={(e) => { handleKeyDown(e, ProTypeRef, SalesDateRef, false) }}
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
                    <div className="col-md-4 mt-2">
                        <Text><b style={{ color: '#878793' }}>Return Product Type</b></Text>
                        <Select
                            style={{ width: '100%' }}
                            placeholder="Return Product Type"
                            showSearch
                            optionFilterProp="label"
                            value={SRHeadDetails.ItemType}
                            onChange={(value) => setSRHeadDetails({ ...SRHeadDetails, ItemType: value })}
                            onSearch={(value) => setSRHeadDetails({ ...SRHeadDetails, ItemType: value })}
                            allowClear='true'
                            options={[
                                { value: "Good", label: 'Good' },
                                { value: "Defective", label: 'Defective' },
                                { value: "Scrap", label: 'Scrap' },
                            ]}
                            ref={ProTypeRef}
                            onKeyDown={(e) => { handleKeyDown(e, productRef, locationRef, false) }}
                        />
                    </div>
                </div>
                <Divider style={{ borderColor: '#1677ff' }} />
                <div className="row">
                    <div className="col-md-4 mt-2">
                        <Text><b style={{ color: '#878793' }}>Item List</b></Text>
                        <Select
                            style={{ width: '100%' }}
                            placeholder="Item List"
                            showSearch
                            optionFilterProp="label"
                            value={AddingItemDetails.ItemName}
                            onChange={ItemChange}
                            onSearch={(value) => setAddingItemDetails({ ...AddingItemDetails, ItemName: value })}
                            allowClear='true'
                            ref={productRef}
                            onKeyDown={(e) => { handleKeyDown(e, QtyRef, ProTypeRef, false) }}
                        >
                            {ItemListData && ItemListData.length > 0 ? (
                                ItemListData.sort((a, b) => (a?.Label || "").localeCompare(b?.Label || "")).map((row) => (
                                    <Option key={row.Value} value={row.Value + "^" + row.Label} label={row.Label}>
                                        {row.Label}
                                    </Option>
                                ))
                            ) : <></>}
                        </Select>
                    </div>
                    <div className="col-md-4 mt-2">
                        <Text><b style={{ color: '#878793' }}>Quantity</b></Text>
                        <Input
                            placeholder="Quantity"
                            value={AddingItemDetails.Quantity}
                            onChange={(e) => setAddingItemDetails({ ...AddingItemDetails, Quantity: e.target.value })}
                            allowClear='true'
                            ref={QtyRef}
                            onKeyDown={(e) => { handleKeyDown(e, AddBTnRef, productRef, false) }}
                        />
                    </div>
                    {/* <div className="col-md-3 mt-2">
                        <Text><b style={{ color: '#878793' }}>Rate</b></Text>
                        <Input
                            placeholder="Rate"
                            value={AddingItemDetails.Rate}
                            onChange={(e) => setAddingItemDetails({ ...AddingItemDetails, Rate: e.target.value })}
                            allowClear='true'
                        />
                    </div> */}
                    <div className="col-md-4 mt-2">
                        <br />
                        <Button
                            color="cyan"
                            variant="solid"
                            block
                            onClick={ADDBtnClick}
                            ref={AddBTnRef}
                            onKeyDown={(e) => { handleKeyDown(e, ReasonRef, QtyRef, true) }}>
                            <b>Add</b>
                        </Button>
                    </div>
                </div>
                <Divider style={{ borderColor: '#1677ff' }} />
                <TableContainer component={Paper}>
                    <Table sx={{ minWidth: 650 }} size="small" aria-label="a dense table">
                        <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)', }}>
                            <TableRow >
                                <TableCell align="center"><b style={{ color: 'white' }}>S.No</b></TableCell>
                                <TableCell align="center"><b style={{ color: 'white' }}>Item Type</b></TableCell>
                                <TableCell align="center"><b style={{ color: 'white' }}>Item</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>Rate</b></TableCell>
                                <TableCell align="center"><b style={{ color: 'white' }}>Qty</b></TableCell>
                                <TableCell align="center"><b style={{ color: 'white' }}>References</b></TableCell>
                                {/* <TableCell align="center"><b style={{ color: 'white' }}>Discount</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>Discount Value</b></TableCell> */}
                                <TableCell align="center"><b style={{ color: 'white' }}>GST</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>GST Value</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>Total</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>Action</b></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {Row && Row.length > 0 ? (
                                <>
                                    {Row.map((row, index) => (
                                        <TableRow
                                            key={index}
                                            sx={{
                                                "&:hover": { backgroundColor: "#f1f1f1" },
                                                backgroundColor: selectedRowIndex === index ? "#d1e7fd" : "inherit",
                                            }}
                                        >
                                            <TableCell align="center">{index + 1}</TableCell>
                                            <TableCell align="center">{row.ItemType || "-"}</TableCell>
                                            <TableCell align="center">{row.Item || "-"}</TableCell>
                                            <TableCell align="right">
                                                {editingIndex === index ? (
                                                    <input
                                                        type="number"
                                                        step="0.01"
                                                        style={{ width: '100px', textAlign: 'right' }}
                                                        value={row.Price || 0}
                                                        onChange={(e) => handlePriceChange(index, parseFloat(e.target.value) || 0)}
                                                        onBlur={() => setEditingIndex(null)}
                                                        autoFocus
                                                        onKeyDown={(e) => {
                                                            if (e.key === "Enter" && selectedRowIndex !== null) {
                                                                e.preventDefault();
                                                                setEditingIndex(null);
                                                                setSelectedRowIndex((prev) => (prev < Row.length - 1 ? prev + 1 : prev));
                                                            }
                                                        }}
                                                    />

                                                ) : (
                                                    <span>{row.Price.toFixed(2) || 0}</span>
                                                )}
                                            </TableCell>
                                            <TableCell align="center">{row.Qunatity || 0}</TableCell>
                                            <TableCell align="center">{row.References || '-'}</TableCell>
                                            {/* <TableCell align="center">{row.Discount_Percentage + "%" || 0}</TableCell>
                                            <TableCell align="right">{row.Discount_Value.toFixed(2) || 0}</TableCell> */}
                                            <TableCell align="center">{row.IGST_percentage + "%" || 0}</TableCell>
                                            <TableCell align="right">{row.IGST_value.toFixed(2) || 0}</TableCell>
                                            <TableCell align="right">{row.TOTAL.toFixed(2) || 0}</TableCell>
                                            <TableCell align="center" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>
                                                <IconButton color="error" onClick={() => handleRemoveClick(index)} size="small">
                                                    <DeleteOutlined />
                                                </IconButton>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                    <TableRow>
                                        {/* <TableCell colSpan={10}><center><b>Final Total</b></center></TableCell> */}
                                        <TableCell colSpan={8}><center><b>Final Total</b></center></TableCell>
                                        <TableCell align="right" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>
                                            <b>{Row.reduce((acc, row) => acc + (row.TOTAL || 0), 0).toFixed(2)}</b>
                                        </TableCell>
                                    </TableRow>

                                </>
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={20}>
                                        <center>
                                            <b className='text-danger'>No Data Found.!</b>
                                        </center>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
                <div className="row">
                    <div className="col-md-12 mt-2">
                        <Text><b style={{ color: '#878793' }}>Enter Reason For Sales Return.!</b></Text>
                        <TextArea
                            rows={2}
                            placeholder="Enter Reason For Purchase Return.!"
                            value={SRHeadDetails.ReturnComments}
                            onChange={(e) => setSRHeadDetails({ ...SRHeadDetails, ReturnComments: e.target.value })}
                            allowClear='true'
                            ref={ReasonRef}
                            onKeyDown={(e) => { handleKeyDown(e, CancelBtn_Ref, AddBTnRef, false) }}
                        />
                    </div>
                </div>
                <br />
                <PaymentPage TotalAmount={Row.reduce((acc, row) => acc + (row.TOTAL || 0), 0).toFixed(2)} />
                <div className="row">
                    <div className="col-md-6 mt-2">
                        <Button
                            color="danger"
                            variant="solid"
                            block
                            onClick={() => navigate(-1)}
                            ref={CancelBtn_Ref}
                            onKeyDown={(e) => { handleKeyDown(e, SubmitBtn_Ref, ReasonRef, true) }}
                        >
                            <b>Cancel</b>
                        </Button>
                    </div>
                    <div className="col-md-6 mt-2">
                        <Button
                            color="cyan"
                            variant="solid"
                            block
                            onClick={SubmitBTNClick}
                            ref={SubmitBtn_Ref}
                            onKeyDown={(e) => { handleKeyDown(e, null, CancelBtn_Ref, true) }}
                        >
                            <b>Submit</b>
                        </Button>
                    </div>
                </div>
            </div>
            <br /><br /><br />
        </>
    );
}