import React, { useEffect, useState } from 'react';
import { BASE_URL } from "../../App.js";
import axios from 'axios';
import { message, Input, Button, Select, Typography, Divider, Spin, Modal } from 'antd';
import { Backdrop, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Chip, CircularProgress } from '@mui/material';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import DeleteIcon from '@mui/icons-material/Delete';
import ClearIcon from '@mui/icons-material/Clear';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import VisibilityIcon from '@mui/icons-material/Visibility';

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable"

const { Text } = Typography;
const { Option } = Select;

export default function StockTransfer() {
    const [spinning, setSpinning] = useState(false);
    const [isModalVisible, setIsModalVisible] = useState(false);

    const UserLocation = localStorage.getItem('UserLocation');
    const Name = localStorage.getItem('UserID');


    const [isViewModalVisible, setIsViewModalVisible] = useState(false);
    const [selectedRow, setSelectedRow] = useState(null);

    const [RequestList, setRequestList] = useState([]);
    const [OverAllStatus, setOverAllStatus] = useState('');
    const [ModelDataList, setModelDataList] = useState([]);
    const [ANR, setANR] = useState({ FromLocation: null, ToLocation: null, Product: null, Quantity: null });

    const [modalTableData, setModalTableData] = useState([]);
    const [messageApi, contextHolder] = message.useMessage();

    useEffect(() => {
        RequestDataLoad();
    }, []);

    const RequestDataLoad = () => {
        setSpinning(true);

        const data = { type: "TransferRequestDataLoad" }

        axios.post(BASE_URL + '/StockAdjustmentApi', data)
            .then(response => {
                setRequestList(response.data.message);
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

    const handleClick = () => {
        setSpinning(true);
        const data = { type: "TransferRequestModelDataLoad" }

        axios.post(BASE_URL + '/StockAdjustmentApi', data)
            .then(response => {
                setModelDataList(response.data.message);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
                setIsModalVisible(true);
            });
    };

    const handleCancel = () => {
        setANR({ FromLocation: null, ToLocation: null, Product: null, Quantity: null });
        setModalTableData([]);
        setIsModalVisible(false);
    };

    const handleOk = () => {
        setSpinning(true);
        const data = { type: "TransferRequestInsert", AllData: modalTableData, Login_User_Name: Name }

        axios.post(BASE_URL + '/StockAdjustmentApi', data)
            .then(response => {
                setModalTableData([]);
                messageApi.open({
                    type: 'success',
                    content: response.data.message.msg,
                    duration: 2,
                });
                setIsModalVisible(false);
                RequestDataLoad();

                const CompanyDetails = response.data.message.CompanyDetails[0];
                const data = response.data.message.data;
                TransferRequestBill(CompanyDetails, data);

            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });

    };

    const addDataToModalTable = () => {
        if (!ANR.FromLocation || !ANR.ToLocation || !ANR.Product || !ANR.Quantity) {
            messageApi.open({
                type: 'warning',
                content: 'Please fill in all fields.',
                duration: 2,
            });
            return;
        }

        const quantity = Number(ANR.Quantity);
        if (isNaN(quantity)) {
            messageApi.open({
                type: 'warning',
                content: 'Quantity must be a valid number.',
                duration: 2,
            });
            return;
        }

        const FromLocation = ANR.FromLocation;
        const splitFromLocation = FromLocation.split("^");

        const ToLocation = ANR.ToLocation;
        const splitToLocation = ToLocation.split("^");

        const Product = ANR.Product;
        const splitProduct = Product.split("^");

        const lastEntry = modalTableData[modalTableData.length - 1];
        if (lastEntry && lastEntry.FromLocation !== splitFromLocation[1]) {
            messageApi.open({
                type: 'warning',
                content: 'The From Location Is Not Same.!',
                duration: 2,
            });
            return;
        } else if (lastEntry && lastEntry.ToLocation !== splitToLocation[1]) {
            messageApi.open({
                type: 'warning',
                content: 'The To Location Is Not Same.!',
                duration: 2,
            });
            return;
        }

        if (splitFromLocation[1] === splitToLocation[1]) {
            messageApi.open({
                type: 'warning',
                content: 'The From Location And To Location Are Same.!',
                duration: 2,
            });
            return;
        }

        const newData = {
            FromLocationID: splitFromLocation[0],
            FromLocation: splitFromLocation[1],
            ToLocationID: splitToLocation[0],
            ToLocation: splitToLocation[1],
            ProductID: splitProduct[0],
            Product: splitProduct[1],
            Quantity: quantity,
        };

        setModalTableData(prevData => [...prevData, newData]);
        setANR({ Product: null, Quantity: null });
    };

    const handleViewDetails = (row) => {
        setSpinning(true);

        const data = { type: "TransferRequestRowDetails", id: row.stock_transfer_id }
        axios.post(BASE_URL + '/StockAdjustmentApi', data)
            .then(response => {
                const details = response.data.message.data;
                setSelectedRow(details);
                setOverAllStatus(response.data.message.Overall_Request_Status);
                setIsViewModalVisible(true)
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });

    };

    const handleViewCancel = () => {
        setIsViewModalVisible(false);
    };

    const handleViewOk = () => {
        setSpinning(true);

        const data = {
            type: "TransferRequestUpdate",
            ID: selectedRow[0].stock_transfer_id,
            Data: selectedRow,
            Login_User_Name: Name
        }

        axios.post(BASE_URL + '/StockAdjustmentApi', data)
            .then(response => {
                messageApi.open({
                    type: 'success',
                    content: response.data.message,
                    duration: 2,
                });
                setANR({ FromLocation: null, ToLocation: null, Product: null, Quantity: null });
                setIsViewModalVisible(false);
                RequestDataLoad();
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    };

    const TransferRequestBill = (CompanyDetails, data) => {
        let Amount = Number(data.Amount || 0).toFixed(2);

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

        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        doc.setTextColor(92, 92, 92);
        doc.text("Stock Transfer Request", 105, 30, { align: "center" });

        doc.setFontSize(7)
        doc.setFont("helvetica", "normal");
        doc.text(`Requested By: ${data[0].RequestBy || '-'}`, 15, 35);
        doc.text(`Requested Date: ${data[0].RequestedDate || '-'}`, 160, 35);
        doc.setDrawColor(0, 0, 0).setLineWidth(0.5).line(10, 40, 200, 40);

        // Draw Table Headers
        doc.setLineWidth(0.5).line(10, 40, 200, 40);
        doc.setFont("helvetica", "bold").text("SNO.", 12, 45);
        doc.text("FROM LOCATION", 25, 45);
        doc.text("TO LOCATION", 60, 45);
        doc.text("HSN CODE", 100, 45);
        doc.text("PRODUCT", 135, 45);
        doc.text("QUANTITY", 170, 45);
        doc.line(10, 48, 200, 48);

        // Invoice Items
        let y = 52;
        data.forEach((item, index) => {
            doc.setFont("helvetica", "normal");
            doc.text(`${index + 1}`, 12, y);
            doc.text(`${item.FromLocation || '-'}`, 25, y);
            doc.text(`${item.ToLocation || '-'}`, 60, y);
            doc.text(`${item.HSN || 0}`, 100, y);
            doc.text(`${item.Product || '-'}`, 135, y);
            doc.text(`${item.RequestQuantity || '-'}`, 175, y);
            y += 6;
        });

        doc.line(10, y - 4, 200, y - 4);

        // === Show PDF ===
        // window.open(doc.output("bloburl"), "_blank");
        window.open(doc.output("bloburl"), "_blank", "width=900,height=900," + "resizable=yes,scrollbars=yes");
    };

    return (
        <>
            {contextHolder}
            <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={spinning} >
                <CircularProgress color="inherit" />
            </Backdrop>
            <div className="m-5">
                <Divider style={{ borderColor: '#1677ff' }}>
                    <b style={{ fontSize: '12px' }}>
                        <h6><b>Stock Transfer Request</b></h6>
                    </b>
                </Divider>
                <div style={{ float: 'right' }} className="mb-3">
                    <Chip icon={<AddCircleIcon />} color="primary" label="Add New Request" onClick={handleClick} size="small" />
                </div>
                <TableContainer component={Paper}>
                    <Table sx={{ minWidth: 650 }} size="small" aria-label="a dense table">
                        <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)' }}>
                            <TableRow>
                                <TableCell><b style={{ color: 'white' }}>S.NO</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>From Location</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>To Location</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Total Product</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Status</b></TableCell>
                                <TableCell align="center"><b style={{ color: 'white' }}>Action</b></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {RequestList && RequestList.length > 0 ? (
                                RequestList.map((row, index) => (
                                    <TableRow key={index}>
                                        <TableCell>{index + 1}</TableCell>
                                        <TableCell>{row.from_location}</TableCell>
                                        <TableCell>{row.to_location}</TableCell>
                                        <TableCell>{row.product_count}</TableCell>
                                        <TableCell>{row.request_status}</TableCell>
                                        <TableCell align="center">
                                            <Chip
                                                icon={<VisibilityIcon />}
                                                color="primary"
                                                label="View Details"
                                                size="small"
                                                onClick={() => handleViewDetails(row)}
                                            />
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={6}>
                                        <center>
                                            <b className='text-danger'>No Data Found.!</b>
                                        </center>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </div>

            <Modal
                title={<><center><b>Create New Stock Transfer Request</b></center><hr /></>}
                visible={isModalVisible}
                onOk={handleOk}
                onCancel={handleCancel}
                footer={(
                    <div style={{ textAlign: 'center', width: '100%' }}>
                        <Button icon={<CheckCircleOutlineIcon />} onClick={handleOk} type="primary">Submit</Button>
                        &emsp;
                        <Button icon={<ClearIcon />} danger onClick={handleCancel} color="danger" variant="solid">Cancel</Button>
                    </div>
                )}
                width={800}
                maskClosable={false}
            >
                <div className='row'>
                    <div className='col-md-6 mt-1'>
                        <Text>From Location <b className="text-danger"> *</b></Text>
                        <Select
                            style={{ width: '100%' }}
                            placeholder="From Location"
                            value={ANR.FromLocation}
                            onChange={(value) => setANR({ ...ANR, FromLocation: value })}
                            allowClear
                        >
                            {ModelDataList.Location && ModelDataList.Location.length > 0 ? (
                                ModelDataList.Location.map((row) => (
                                    <Option key={row.id} value={row.id + "^" + row.name}>{row.name}</Option>
                                ))
                            ) : null}
                        </Select>
                    </div>
                    <div className='col-md-6 mt-1'>
                        <Text>To Location <b className="text-danger"> *</b></Text>
                        <Select
                            style={{ width: '100%' }}
                            placeholder="To Location"
                            value={ANR.ToLocation}
                            onChange={(value) => setANR({ ...ANR, ToLocation: value })}
                            allowClear
                        >
                            {ModelDataList.Location && ModelDataList.Location.length > 0 ? (
                                ModelDataList.Location.map((row) => (
                                    <Option key={row.id} value={row.id + "^" + row.name}>{row.name}</Option>
                                ))
                            ) : null}
                        </Select>
                    </div>
                    <div className='col-md-6 mt-3'>
                        <Text>Product <b className="text-danger"> *</b></Text>
                        <Select
                            style={{ width: '100%' }}
                            placeholder="Product"
                            value={ANR.Product}
                            onChange={(value) => setANR({ ...ANR, Product: value })}
                            allowClear
                        >
                            {ModelDataList.Product && ModelDataList.Product.length > 0 ? (
                                ModelDataList.Product.map((row) => (
                                    <Option value={row.id + "^" + row.name}>{row.name}</Option>
                                ))
                            ) : null}
                        </Select>
                    </div>
                    <div className='col-md-4 mt-3'>
                        <Text>Request Quantity <b className="text-danger"> *</b></Text>
                        <Input
                            placeholder="Quantity"
                            value={ANR.Quantity}
                            onChange={(e) => setANR({ ...ANR, Quantity: e.target.value })}
                            allowClear
                        />
                    </div>
                    <div className='col-md-2 mt-3'>
                        <br />
                        <Chip icon={<AddCircleIcon />} color="primary" label="Add" onClick={addDataToModalTable} />
                    </div>
                </div>
                <hr />
                <TableContainer component={Paper}>
                    <Table sx={{ minWidth: 650 }} size="small" aria-label="a dense table">
                        <TableHead>
                            <TableRow>
                                <TableCell>From Location</TableCell>
                                <TableCell>To Location</TableCell>
                                <TableCell>Product</TableCell>
                                <TableCell>Quantity</TableCell>
                                <TableCell align="center">Action</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {modalTableData && modalTableData.length > 0 ? (
                                modalTableData.map((row, index) => (
                                    <TableRow key={index}>
                                        <TableCell>{row.FromLocation}</TableCell>
                                        <TableCell>{row.ToLocation}</TableCell>
                                        <TableCell>{row.Product}</TableCell>
                                        <TableCell>{row.Quantity}</TableCell>
                                        <TableCell align="center">
                                            <Chip
                                                icon={<DeleteIcon />}
                                                color="error"
                                                label="Delete"
                                                size="small"
                                                onClick={() => {
                                                    setModalTableData(modalTableData.filter((_, idx) => idx !== index));
                                                }}
                                            />
                                        </TableCell>
                                    </TableRow>
                                ))) : (
                                <TableRow>
                                    <TableCell colSpan={5}><center><b className="text-danger">Add The Data.!</b></center></TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
                <hr />
            </Modal>

            {/* Model fro View Details */}
            {selectedRow && (
                <Modal
                    title={<><center><b>Stock Transfer Request Details</b></center><hr /></>}
                    visible={isViewModalVisible}
                    onOk={handleViewOk}
                    onCancel={handleViewCancel}
                    footer={(
                        <>
                            {OverAllStatus !== 'COMPLETED' ? (
                                <div style={{ textAlign: 'center', width: '100%' }}>
                                    <Button icon={<CheckCircleOutlineIcon />} onClick={handleViewOk} color="cyan" variant="solid">Received</Button>
                                    &emsp;
                                    <Button icon={<ClearIcon />} danger onClick={handleViewCancel} color="danger" variant="solid">Not Received</Button>
                                </div>
                            ) : null}
                        </>
                    )}
                    width={800}
                    maskClosable={false}
                >
                    <center><b>Stock Transfer Id</b>: {selectedRow[0].stock_transfer_id}</center>
                    <br />
                    <div className="row">
                        <div className="col-md-6"><b>From Location</b>: {selectedRow[0].from_location}</div>
                        <div className="col-md-6"><b>To Location</b>: {selectedRow[0].to_location}</div>
                        {/* <div className="col-md-6"><b>Total Product</b>: {selectedRow[0].product_count}</div>
                        <div className="col-md-6"><b>Received Status</b>: {selectedRow[0].request_status}</div> */}
                    </div>
                    <hr />
                    <TableContainer component={Paper}>
                        <Table sx={{ minWidth: 650 }} size="small" aria-label="a dense table">
                            <TableHead>
                                <TableRow>
                                    <TableCell>S.NO</TableCell>
                                    <TableCell>Product</TableCell>
                                    <TableCell>Request Quantity</TableCell>
                                    <TableCell>Received Quantity</TableCell>
                                    <TableCell>Status</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {selectedRow && selectedRow.length > 0 ? (
                                    selectedRow.map((row, index) => (
                                        <TableRow key={index}>
                                            <TableCell>{index + 1}</TableCell>
                                            <TableCell>{row.product_name}</TableCell>
                                            <TableCell>{row.request_quantity}</TableCell>
                                            <TableCell>{row.send_quantity}</TableCell>
                                            <TableCell>{row.request_status}</TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={6}>
                                            <center>
                                                <b className='text-danger'>No Data Found.!</b>
                                            </center>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Modal>
            )}
        </>
    );
}
