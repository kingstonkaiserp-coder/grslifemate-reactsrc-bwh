import React, { useEffect, useState } from 'react';
import { BASE_URL } from "../../App.js";
import axios from 'axios';
import { message, Button, Select, Typography, Divider, Spin, Modal, Input } from 'antd';
import { Backdrop, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Chip, CircularProgress } from '@mui/material';
import ClearIcon from '@mui/icons-material/Clear';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import VisibilityIcon from '@mui/icons-material/Visibility';

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable"

const { Text } = Typography;
const { Option } = Select;

export default function StockTransfer() {
    const [selectedRow, setSelectedRow] = useState(null);
    const [spinning, setSpinning] = useState(false);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [messageApi, contextHolder] = message.useMessage();


    const UserLocation = localStorage.getItem('UserLocation');
    const Name = localStorage.getItem('UserID');

    const [ApproveList, setApproveList] = useState([]);

    const [stockTransferData, setStockTransferData] = useState([]);

    useEffect(() => {
        ApproveDataLoad();
    }, []);

    const ApproveDataLoad = () => {
        setSpinning(true);

        const data = { type: "TransferApproveList" }

        axios.post(BASE_URL + '/StockAdjustmentApi', data)
            .then(response => {
                setApproveList(response.data.message);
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

    const handleViewDetails = (row) => {
        setSpinning(true);

        const data = { type: "TransferApproveRowDetails", id: row.stock_transfer_id }

        axios.post(BASE_URL + '/StockAdjustmentApi', data)
            .then(response => {
                const details = response.data.message.Data;
                setSelectedRow(details);
                // Initialize stockTransferData with the details of the row
                setStockTransferData(details.map(item => ({
                    product_code: item.product_code,
                    request_quantity: item.request_quantity,
                    stock: item.stock,
                    request_status: "REQUESTED", // Default status
                    sending_qty: "", // Empty quantity
                })));
                setIsModalVisible(true);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    };

    const handleCancel = () => {
        setSelectedRow(null);
        setIsModalVisible(false);
    };

    const handleOk = () => {
        setIsModalVisible(false);
    };

    const handleStatusChange = (index, value) => {
        const updatedData = [...stockTransferData];
        updatedData[index].request_status = value;
        setStockTransferData(updatedData);
    };

    const handleQuantityChange = (index, value) => {
        const updatedData = [...stockTransferData];
        updatedData[index].sending_qty = value;
        setStockTransferData(updatedData);
    };

    const handleSubmit = () => {
        const updatedData = stockTransferData.map(item => ({
            product_code: item.product_code,
            request_status: item.request_status,
            sending_qty: item.sending_qty,
            require_qty: item.request_quantity
        }));

        setSpinning(true);
        const data = {
            type: "TransferApproveRowUpdate",
            stock_transfer_id: selectedRow[0].stock_transfer_id,
            from_location: selectedRow[0].from_location,
            to_location: selectedRow[0].to_location,
            Datas: updatedData,
            Login_User_Name: Name,
        };

        axios.post(BASE_URL + '/StockAdjustmentApi', data)
            .then(response => {
                AlertMsg("success", "Transfer updated successfully.", 2);
                setIsModalVisible(false);
                ApproveDataLoad();

                const CompanyDetails = response.data.message.CompanyDetails[0];
                const data = response.data.message.data;
                TransferApprovalBill(CompanyDetails, data);

            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    };

    const TransferApprovalBill = (CompanyDetails, data) => {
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
        doc.text("Stock Transfer Approval", 105, 30, { align: "center" });

        doc.setFontSize(7)
        doc.setFont("helvetica", "normal");
        doc.text(`Transfer ID: ${data[0].TransferId}`, 15, 30);
        doc.text(`Approved By/Date: ${data[0].ApprovedBy} / ${data[0].ApprovedDate}`, 15, 35);
        doc.text(`Request Location: ${data[0].FromLocation}`, 160, 30);
        doc.text(`Sending Location: ${data[0].ToLocation}`, 160, 35);
        doc.setDrawColor(0, 0, 0).setLineWidth(0.5).line(10, 40, 200, 40);

        // Draw Table Headers
        doc.setLineWidth(0.5).line(10, 40, 200, 40);
        doc.setFont("helvetica", "bold").text("SNO.", 12, 45);
        doc.text("PRODUCT", 25, 45);
        doc.text("REQUESTED QUANTITY", 60, 45);
        doc.text("AVAILABLE STOCK", 100, 45);
        doc.text("STATUS", 135, 45);
        doc.text("SENDING QUANTITY", 170, 45);
        doc.line(10, 48, 200, 48);

        // Invoice Items
        let y = 52;
        data.forEach((item, index) => {
            doc.setFont("helvetica", "normal");
            doc.text(`${index + 1}`, 12, y);
            doc.text(`${item.Product || '-'}`, 25, y);
            doc.text(`${item.RequestQty || '-'}`, 60, y);
            doc.text(`${item.AvailableStock || 0}`, 100, y);
            doc.text(`${item.RequestStatus || '-'}`, 135, y);
            doc.text(`${item.SendingQty + "%" || '-'}`, 170, y);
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
                        <h6><b>Stock Transfer Approve</b></h6>
                    </b>
                </Divider>
                <Divider style={{ borderColor: '#1677ff' }} />
                <TableContainer component={Paper}>
                    <Table sx={{ minWidth: 650 }} size="small" aria-label="a dense table">
                        <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)' }}>
                            <TableRow>
                                <TableCell><b style={{ color: 'white' }}>S.No</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Requester Location</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Sender Location</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Total Requesting Product</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Status</b></TableCell>
                                <TableCell align="center"><b style={{ color: 'white' }}>Action</b></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {ApproveList && ApproveList.length > 0 ? (
                                ApproveList.map((row, index) => (
                                    <TableRow key={row.stock_transfer_id}>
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

            {/* Modal to show details */}
            {selectedRow && (
                <Modal
                    title={<><center><b>Stock Transfer Details</b></center><hr /></>}
                    visible={isModalVisible}
                    onOk={handleOk}
                    onCancel={handleCancel}
                    footer={(
                        <div style={{ textAlign: 'center', width: '100%' }}>
                            <Button icon={<CheckCircleOutlineIcon />} onClick={handleSubmit} type="primary">Update</Button>
                            &emsp;
                            <Button icon={<ClearIcon />} onClick={handleCancel}>Cancel</Button>
                        </div>
                    )}
                    width={800}
                    maskClosable={false}
                >
                    <div className='row'>
                        <div className="col-md-6 mt-2">
                            <Text>Sender Location</Text>
                            <Input
                                placeholder="Sender Location"
                                value={selectedRow[0].to_location}
                                disabled
                                allowClear
                            />
                        </div>
                        <div className="col-md-6 mt-2">
                            <Text>Requester Location</Text>
                            <Input
                                placeholder="Requester Location"
                                value={selectedRow[0].from_location}
                                disabled
                                allowClear
                            />
                        </div>
                        <div className="col-md-6 mt-2">
                            <Text>Transfer ID</Text>
                            <Input
                                placeholder="Total Requesting Product"
                                value={selectedRow[0].stock_transfer_id}
                                disabled
                                allowClear
                            />
                        </div>
                    </div>
                    <hr />
                    <TableContainer component={Paper}>
                        <Table sx={{ minWidth: 650 }} size="small" aria-label="a dense table">
                            <TableHead>
                                <TableRow>
                                    <TableCell>Product</TableCell>
                                    <TableCell>Request Quantity</TableCell>
                                    <TableCell>Available Stock</TableCell>
                                    <TableCell>Status</TableCell>
                                    <TableCell>Sending Quantity</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {stockTransferData && stockTransferData.length > 0 ? (
                                    stockTransferData.map((row, index) => (
                                        <TableRow key={row.product_code}>
                                            <TableCell>{row.product_code}</TableCell>
                                            <TableCell>{row.request_quantity}</TableCell>
                                            <TableCell>{row.stock}</TableCell>
                                            <TableCell align="center">
                                                <Select
                                                    style={{ width: '100%' }}
                                                    placeholder="Status"
                                                    value={row.request_status}
                                                    onChange={(value) => handleStatusChange(index, value)}
                                                    allowClear
                                                >
                                                    <Option value="REQUESTED">REQUESTED</Option>
                                                    <Option value="REJECTED">REJECTED</Option>
                                                    <Option value="APPROVE">APPROVE</Option>
                                                </Select>
                                            </TableCell>
                                            <TableCell>
                                                <Input
                                                    placeholder="Sending Quantity"
                                                    value={row.sending_qty}
                                                    onChange={(e) => handleQuantityChange(index, e.target.value)}
                                                    allowClear
                                                    disabled={row.request_status === "APPROVE" ? false : true}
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
                    <hr />
                </Modal>
            )}
        </>
    );
}
