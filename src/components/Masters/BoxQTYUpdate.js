import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from "react-router-dom";
import { Input, Button, message, DatePicker, Select, Typography, Divider, Spin, Upload, Tooltip } from 'antd';
import { Backdrop, TextField, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, CircularProgress } from '@mui/material';
import { DeleteOutlined, UploadOutlined, ReloadOutlined, PlusOutlined } from '@ant-design/icons';
import axios from 'axios';
import moment from 'moment';
import { BASE_URL } from "../../App.js";

const { Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;

export default function PriceUpdate() {
    const navigate = useNavigate();
    const [spinning, setSpinning] = useState(false);
    const [messageApi, contextHolder] = message.useMessage();

    const ItemRef = useRef();
    const UOMRef = useRef();
    const QtyRef = useRef();
    const AddBTNRef = useRef();
    const SubmitBTnRef = useRef();

    const [InputDetails, setInputDetails] = useState({ Item: null, UOM: null, QTY: null });

    const [ItemListData, setItemListData] = useState([]);
    const [SupplierListData, setSupplierListData] = useState([]);
    const [rows, setRows] = useState([]);
    const [UOMList, setUOMList] = useState([]);

    const UserID = localStorage.getItem('UserID');
    const UserLocation = localStorage.getItem('UserLocation');

    useEffect(() => {
        ItemListDataLoad();
        UOMListLoad();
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

    const UOMListLoad = () => {
        setSpinning(true);
        const datas = { type: "UOMList" }

        axios.post(BASE_URL + '/CommonApi', datas)
            .then(response => {
                setUOMList(response.data.message);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    };

    const ItemChange = (value) => {
        setInputDetails({ ...InputDetails, Item: value })

        // setSpinning(true);
        // const data = {
        //     type: "SupplierMappedItemList",
        //     UserID: UserID,
        //     UserLocation: UserLocation,
        //     SupplierID: value,
        // }
        // axios.post(BASE_URL + '/CommonApi', data)
        //     .then(response => {

        //         const res_data = response.data.message;
        //         const dataArray = Array.isArray(res_data) ? res_data : [res_data];
        //         dataArray.forEach((data) => {
        //             const newRow = {
        //                 itemCode: data.ItemCode,
        //                 itemName: data.ItemName,
        //                 SupplierCode: data.SupplierID,
        //                 SupplierName: data.SupplierName,
        //             };
        //             setRows((prevRows) => [...prevRows, newRow]);
        //         });

        //     }).catch(error => {
        //         AlertMsg("warning", error.data.message, 1);
        //     }).finally(() => {
        //         setSpinning(false);
        //     });
    }

    const handleAddClick = () => {
        if (!InputDetails.Item || !InputDetails.UOM || !InputDetails.QTY) {
            AlertMsg("warning", "Fill All Fields Before Add Button Click.!", 1);
            return false;
        }

        const itemName = InputDetails.Item;
        const splitItemName = itemName.split("^");
        const isDuplicate = rows.some(row => row.itemName === splitItemName[1]);

        if (isDuplicate) {
            AlertMsg("warning", "Same Item already exists!", 2);
            return false;
        }

        const newRow = {
            itemCode: splitItemName[0],
            itemName: splitItemName[1],
            UOM: InputDetails.UOM,
            QTY: InputDetails.QTY,
        };

        setRows([...rows, newRow]);
        setInputDetails({ Item: null, UOM: null, QTY: null });

        AlertMsg("success", "Added.!", 2);
        ItemRef.current?.focus();
    };

    const handleRemoveClick = (index) => {
        const updatedRows = rows.filter((row, i) => i !== index);
        setRows(updatedRows);
    };

    const handleUpdateClick = () => {

        if (rows.length == 0) {
            AlertMsg("warning", "Add at least one item before updating.!!", 1);
            return false;
        }

        setSpinning(true);
        const data = {
            type: "UOMAndBoxQTYUpdate",
            UserID: UserID,
            UserLocation: UserLocation,
            TableRow: rows,
        }
        axios.post(BASE_URL + '/CommonApi', data)
            .then(response => {
                AlertMsg("success", response.data.message, 2);
                setRows([]);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    }

    const AlertMsg = (type, msg, duration) => {
        messageApi.open({
            type: type,
            content: msg,
            duration: duration,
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
                        <h6><b>Item Box Qty Update</b></h6>
                    </b>
                </Divider>
                <div className="row">
                    <div className="col-md-3 mt-2">
                        <Text>Item <b className="text-danger"> *</b></Text>
                        <Select
                            style={{ width: '100%' }}
                            placeholder="Item"
                            showSearch
                            optionFilterProp="label"
                            value={InputDetails.Item}
                            onChange={ItemChange}
                            onSearch={(value) => setInputDetails({ ...InputDetails, Item: value })}
                            allowClear='true'
                            required
                            ref={ItemRef}
                            onKeyDown={(e) => {
                                handleKeyDown(e, UOMRef, null, false)
                            }}
                        >
                            {ItemListData && ItemListData.length > 0 ? (
                                ItemListData.sort((a, b) => (a?.Label || "").localeCompare(b?.Label || "")).map((row) => (
                                    <Option key={row.Value} value={row.Value + "^" + row.Label} label={row.Label}>
                                        {row.Label}
                                    </Option>
                                ))
                            ) : null}
                        </Select>
                    </div>
                    <div className="col-md-3 mt-2">
                        <Text>UOM <b className="text-danger"> *</b></Text>
                        <Select
                            style={{ width: '100%' }}
                            placeholder="UOM"
                            showSearch
                            optionFilterProp="label"
                            value={InputDetails.UOM}
                            onChange={(value) => setInputDetails({ ...InputDetails, UOM: value })}
                            onSearch={(value) => setInputDetails({ ...InputDetails, UOM: value })}
                            allowClear='true'
                            required
                            ref={UOMRef}
                            onKeyDown={(e) => {
                                handleKeyDown(e, QtyRef, ItemRef, false)
                            }}
                        >
                            {UOMList && UOMList.length > 0 ? (
                                UOMList.map((row) => (
                                    <Option key={row.Value} value={row.Value} label={row.Label}>
                                        {row.Label}
                                    </Option>
                                ))
                            ) : null}
                        </Select>
                    </div>
                    <div className="col-md-3 mt-2">
                        <Text>Quantity <b className="text-danger"> *</b></Text>
                        <Input
                            placeholder="Quantity"
                            value={InputDetails.QTY}
                            onChange={(e) => {
                                const value = e.target.value.replace(/[^0-9.]/g, '').slice(0, 10);
                                setInputDetails({ ...InputDetails, QTY: value });
                            }}
                            ref={QtyRef}
                            onKeyDown={(e) => {
                                handleKeyDown(e, AddBTNRef, UOMRef, false)
                            }}
                        />
                    </div>
                    <div className="col-md-3 mt-2">
                        <br />
                        <Button
                            type="primary"
                            block
                            onClick={handleAddClick}
                            ref={AddBTNRef}
                            onKeyDown={(e) => {
                                handleKeyDown(e, SubmitBTnRef, QtyRef, true)
                            }}
                        >
                            <b>Add</b>
                        </Button>
                    </div>
                </div>
                <br />
                <TableContainer component={Paper} sx={{ boxShadow: 1, borderRadius: 2 }}>
                    <Table sx={{ minWidth: 650, tableLayout: 'auto' }} size="small" aria-label="a dense table">
                        <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)', }}>
                            <TableRow>
                                <TableCell align="center"><b style={{ color: 'white' }}>S.No</b></TableCell>
                                <TableCell align="center"><b style={{ color: 'white' }}>Item</b></TableCell>
                                <TableCell align="center"><b style={{ color: 'white' }}>UOM</b></TableCell>
                                <TableCell align="center"><b style={{ color: 'white' }}>Quantity</b></TableCell>
                                <TableCell align="center"><b style={{ color: 'white' }}>Action</b></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {rows.length > 0 ? (
                                <>
                                    {rows.map((row, index) => (
                                        <TableRow
                                            key={index}
                                            sx={{ '&:hover': { backgroundColor: '#f1f1f1' }, borderBottom: '1px solid #ddd' }}
                                        >
                                            <TableCell align="center" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>
                                                {index + 1}
                                            </TableCell>
                                            <TableCell align="center" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>
                                                {row.itemName}
                                            </TableCell>
                                            <TableCell align="center" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>
                                                {row.UOM}
                                            </TableCell>
                                            <TableCell align="center" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>
                                                {row.QTY}
                                            </TableCell>
                                            <TableCell align="center" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>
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
                                                    <b>No Data Found.!</b>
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
                <div className="row">
                    <div className="col-md-12">
                        <Button
                            type="primary"
                            block
                            onClick={handleUpdateClick}
                            ref={SubmitBTnRef}
                            onKeyDown={(e) => {
                                handleKeyDown(e, null, AddBTNRef, true)
                            }}
                        >
                            <b>Update List</b>
                        </Button>
                    </div>
                </div>
            </div>
        </>
    );
}
