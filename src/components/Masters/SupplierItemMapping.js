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

    const SupplierRef = useRef();
    const ItemRef = useRef();
    const AddBTnRef = useRef();
    const SubmitBTnRef = useRef();

    const [ItemDetails, setItemDetails] = useState({ SupplierName: null, itemName: null });

    const [ItemListData, setItemListData] = useState([]);
    const [SupplierListData, setSupplierListData] = useState([]);
    const [rows, setRows] = useState([]);

    const UserID = localStorage.getItem('UserID');
    const UserLocation = localStorage.getItem('UserLocation');

    useEffect(() => {
        SupplierRef.current?.focus();
        ItemListDataLoad();
        SupplierListDataLoad();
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

    const SupplierListDataLoad = () => {
        setSpinning(true);

        const data = { type: "SupplierList" }
        axios.post(BASE_URL + '/CommonApi', data)
            .then(response => {
                setSupplierListData(response.data.message);

            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    }

    const SupplierChange = (value) => {
        setItemDetails({ ...ItemDetails, SupplierName: value })

        setSpinning(true);
        const data = {
            type: "SupplierMappedItemList",
            UserID: UserID,
            UserLocation: UserLocation,
            SupplierID: value,
        }
        axios.post(BASE_URL + '/CommonApi', data)
            .then(response => {

                const res_data = response.data.message;
                const dataArray = Array.isArray(res_data) ? res_data : [res_data];
                dataArray.forEach((data) => {
                    const newRow = {
                        itemCode: data.ItemCode,
                        itemName: data.ItemName,
                        SupplierCode: data.SupplierID,
                        SupplierName: data.SupplierName,
                    };
                    setRows((prevRows) => [...prevRows, newRow]);
                });

            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    }

    const handleAddClick = () => {
        if (!ItemDetails.SupplierName || !ItemDetails.itemName) {
            AlertMsg("warning", "Fill All Fields Before Add Button Click.!", 1);
            return false;
        } else {

            const SupplierName = ItemDetails.SupplierName;
            const splitSupplierName = SupplierName.split("^");

            const itemName = ItemDetails.itemName;
            const splitItemName = itemName.split("^");

            const newRow = {
                itemCode: splitItemName[0],
                itemName: splitItemName[1],
                SupplierCode: splitSupplierName[0],
                SupplierName: splitSupplierName[1],
            };

            // ✅ DUPLICATE VALIDATION
            const isDuplicate = rows.some(
                (row) =>
                    row.itemCode === newRow.itemCode &&
                    row.SupplierCode === newRow.SupplierCode
            );

            if (isDuplicate) {
                AlertMsg("error", "This item is already added for the same supplier!", 1);
                return false;
            }


            setRows([...rows, newRow]);
            setItemDetails((prevState) => ({ ...prevState, itemName: null }));

            if (rows.length > 0) {
                ItemRef.current?.focus();
            } else {
                SupplierRef.current?.focus();
            }
            AlertMsg("success", "Added.!", 1);
        }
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
            type: "SupplierItemInsert",
            UserID: UserID,
            UserLocation: UserLocation,
            TableRow: rows,
        }
        axios.post(BASE_URL + '/CommonApi', data)
            .then(response => {
                AlertMsg("success", response.data.message, 2);
                setItemDetails({ Supplier: null, itemName: null });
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
                        <h6><b>Supplier Item Mapping</b></h6>
                    </b>
                </Divider>
                <div className="row">
                    <div className="col-md-5 mt-2">
                        <Text>Supplier <b className="text-danger"> *</b></Text>
                        <Select
                            style={{ width: '100%' }}
                            placeholder="Supplier"
                            showSearch
                            optionFilterProp="label"
                            value={ItemDetails.SupplierName}
                            onChange={SupplierChange}
                            onSearch={(value) => setItemDetails({ ...ItemDetails, SupplierName: value })}
                            allowClear='true'
                            required
                            disabled={rows.length > 0}
                            ref={SupplierRef}
                            onKeyDown={(e) => {
                                handleKeyDown(e, ItemRef, null, false)
                            }}
                        >
                            {SupplierListData && SupplierListData.length > 0 ? (
                                SupplierListData.map((row) => (
                                    <Option key={row.Value} value={row.Value + "^" + row.Label} label={row.Label}>
                                        {row.Label}
                                    </Option>
                                ))
                            ) : null}
                        </Select>
                    </div>
                    <div className="col-md-5 mt-2">
                        <Text>Item <b className="text-danger"> *</b></Text>
                        <Select
                            style={{ width: '100%' }}
                            placeholder="Item"
                            showSearch
                            optionFilterProp="label"
                            value={ItemDetails.itemName}
                            onChange={(value) => setItemDetails({ ...ItemDetails, itemName: value })}
                            onSearch={(value) => setItemDetails({ ...ItemDetails, itemName: value })}
                            allowClear='true'
                            required
                            ref={ItemRef}
                            onKeyDown={(e) => {
                                handleKeyDown(e, AddBTnRef, SupplierRef, false)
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
                    <div className="col-md-2 mt-2">
                        <br />
                        <Button
                            type="primary"
                            block
                            onClick={handleAddClick}
                            ref={AddBTnRef}
                            onKeyDown={(e) => {
                                handleKeyDown(e, SubmitBTnRef, ItemRef, true)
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
                                <TableCell align="center"><b style={{ color: 'white' }}>Supplier</b></TableCell>
                                <TableCell align="center"><b style={{ color: 'white' }}>Item Name</b></TableCell>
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
                                                {row.SupplierName}
                                            </TableCell>
                                            <TableCell align="center" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>
                                                {row.itemName}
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
                                handleKeyDown(e, null, AddBTnRef, true)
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
