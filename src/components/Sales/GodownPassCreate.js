import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from "react-router-dom";
import { Modal, Input, Button, message, DatePicker, Select, Typography, Divider, Spin, Upload, Tooltip } from 'antd';
import { Backdrop, TextField, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, CircularProgress } from '@mui/material';
import { DeleteOutlined, UploadOutlined, ReloadOutlined, PlusOutlined } from '@ant-design/icons';
import axios from 'axios';
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable"
import { BASE_URL } from "../../App.js";

const { Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;

export default function GodownPassCreate({ isModalOpen, setIsModalOpen, BillNo }) {
    const navigate = useNavigate();
    const [spinning, setSpinning] = useState(false);
    const [messageApi, contextHolder] = message.useMessage();

    const BillNoRef = useRef();
    const ItemRef = useRef();
    const QtyRef = useRef();
    const AddBTnRef = useRef();
    const SubmitBTnRef = useRef();

    const [BillDetails, setBillDetails] = useState({ BillNo: null, itemName: null, qty: null });
    const [BillNoList, setBillNoList] = useState([]);
    const [ItemList, setItemList] = useState([]);
    const [rows, setRows] = useState([]);

    const UserID = localStorage.getItem('UserID');
    const UserLocation = localStorage.getItem('UserLocation');
    const UserType = localStorage.getItem('UserType');

    useEffect(() => {
        if (isModalOpen === true) {
            if (BillNo) {
                // setBillDetails({ BillNo: BillNo });
                BillNoChange(BillNo)
            } else {
                BillNoRef.current?.focus();
                BillNoListLoad();
                setBillDetails({ BillNo: null, itemName: null, qty: null });
                setRows([]);
            }

        }
    }, [isModalOpen]);

    const BillNoListLoad = () => {
        setSpinning(true);

        const data = { type: "GodownPassBillsLoad" }

        axios.post(BASE_URL + '/CommonApi', data)
            .then(response => {
                setBillNoList(response.data.message);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    };

    const BillNoChange = (value) => {
        setBillDetails({ ...BillDetails, BillNo: value })
        setRows([]);

        setSpinning(true);
        const data = {
            type: "GodownPassItemListLoad",
            UserID: UserID,
            UserLocation: UserLocation,
            BillNo: value,
        }
        axios.post(BASE_URL + '/CommonApi', data)
            .then(response => {
                setItemList(response.data.message.SelectBoxData);

                const TDList = response.data.message.TableData;
                if (!Array.isArray(TDList) || TDList.length === 0) {
                    console.error("TableDetails is missing or empty");
                    return;
                }

                let newRows = [];
                TDList.forEach(TD => {
                    newRows.push({
                        BillNo: TD.SalesNo || null,
                        itemCode: TD.ItemCode || null,
                        itemName: TD.ItemName || null,
                        QTY: TD.Qunatity || null,
                    });
                });

                setRows(prevRows => [...prevRows, ...newRows]);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    }

    const ItemChange = (value) => {
        const currentItem = value;
        setBillDetails({ ...BillDetails, itemName: currentItem });

        if (currentItem) {
            setSpinning(true);
            const splitItemName = currentItem.split("^");

            const data = {
                type: "GodownPassItemQtyLoad",
                UserID: UserID,
                UserLocation: UserLocation,
                BillNo: BillDetails.BillNo,
                ItemName: splitItemName[0],
            };

            axios.post(BASE_URL + '/CommonApi', data)
                .then(response => {
                    setBillDetails(prev => ({ ...prev, qty: response.data.message }));
                }).catch(error => {
                    AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
                }).finally(() => {
                    setSpinning(false);
                });
        }
    };

    const handleAddClick = () => {

        if (!BillDetails.BillNo) {
            BillNoRef.current?.focus();
            AlertMsg("info", "Select The Bill Number.!", 3);
            return false;
        } else if (!BillDetails.itemName) {
            ItemRef.current?.focus();
            AlertMsg("info", "Select The Item.!", 3);
            return false;
        } else if (!BillDetails.qty) {
            QtyRef.current?.focus();
            AlertMsg("info", "Enter The Quantity.!", 3);
            return false;
        } else {
            AlertMsg("success", "Added.!", 1);
        }

        const itemName = BillDetails.itemName;
        const splitItemName = itemName.split("^");

        const newRow = {
            BillNo: BillDetails.BillNo,
            itemCode: splitItemName[0],
            itemName: splitItemName[1],
            QTY: BillDetails.qty,
        };
        setRows([...rows, newRow]);
        setBillDetails((prevState) => ({ ...prevState, itemName: null, qty: null }));

        if (rows.length > 0) {
            ItemRef.current?.focus();
        } else {
            BillNoRef.current?.focus();
        }
    };

    const handleRemoveClick = (index) => {
        const updatedRows = rows.filter((row, i) => i !== index);
        setRows(updatedRows);
    };

    const CreateGodownPassClick = () => {

        if (rows.length == 0) {
            AlertMsg("info", "Add at least one item before Creating Godown Pass.!", 3);
            return false;
        }

        setSpinning(true);
        const data = {
            type: "GodownPassCreate",
            UserID: UserID,
            UserLocation: UserLocation,
            TableRow: rows,
            BillNo: BillDetails.BillNo,
        }
        axios.post(BASE_URL + '/CommonApi', data)
            .then(response => {
                // AlertMsg("success", response.data.message, 2);

                const CompanyDetails = response.data.message.CompanyDetails[0];
                const Header = response.data.message.Header[0];
                const Trailer = response.data.message.Trailer;
                const dataArray = Array.isArray(Trailer) ? Trailer : [Trailer];
                setRows([]);

                GodownPass(CompanyDetails, Header, dataArray);

            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    }

    const GodownPass = (CompanyDetails, Header, dataArray) => {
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
            <Modal
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                width={1000}
                footer={null}
            >
                <div className="m-4">
                    <Divider style={{ borderColor: '#1677ff' }}>
                        <b style={{ fontSize: '12px' }}>
                            <h6><b>Godown Pass Create</b></h6>
                        </b>
                    </Divider>
                    <div className="row">
                        <div className={UserType === "Admin" ? "col-md-3 mt-2" : "col-md-12 mt-2"}>
                            <Text>Bill No <b className="text-danger"> *</b></Text>
                            <Select
                                style={{ width: '100%' }}
                                placeholder="Bill No"
                                showSearch
                                optionFilterProp="label"
                                value={BillDetails.BillNo}
                                onChange={BillNoChange}
                                onSearch={(value) => setBillDetails({ ...BillDetails, BillNo: value })}
                                allowClear='true'
                                required
                                // disabled={rows.length > 0}
                                ref={BillNoRef}
                                onKeyDown={(e) => {
                                    handleKeyDown(e, ItemRef, null, false)
                                }}
                            >
                                {/* <Option value="All">All</Option> */}
                                {BillNoList && BillNoList.length > 0 ? (
                                    BillNoList.map((row) => (
                                        <Option key={row.Value} value={row.Value} label={row.Label}>
                                            {row.Label}
                                        </Option>
                                    ))
                                ) : null}
                            </Select>
                        </div>
                        {UserType === "Admin" && (
                            <>
                                <div className="col-md-3 mt-2">
                                    <Text>Item <b className="text-danger"> *</b></Text>
                                    <Select
                                        style={{ width: '100%' }}
                                        placeholder="Item"
                                        showSearch
                                        optionFilterProp="label"
                                        value={BillDetails.itemName}
                                        onChange={ItemChange}
                                        // onChange={(value) => setBillDetails({ ...BillDetails, itemName: value })}
                                        onSearch={(value) => setBillDetails({ ...BillDetails, itemName: value })}
                                        allowClear='true'
                                        required
                                        ref={ItemRef}
                                        onKeyDown={(e) => {
                                            handleKeyDown(e, QtyRef, BillNoRef, false)
                                        }}
                                    >
                                        {ItemList && ItemList.length > 0 ? (
                                            ItemList.map((row) => (
                                                <Option key={row.Value} value={row.Value + "^" + row.Label} label={row.Label}>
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
                                        value={BillDetails.qty}
                                        onChange={(e) => setBillDetails({ ...BillDetails, qty: e.target.value })}
                                        ref={QtyRef}
                                        onKeyDown={(e) => {
                                            handleKeyDown(e, AddBTnRef, ItemRef, false)
                                        }}
                                    />
                                </div>
                                <div className="col-md-3 mt-2">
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
                            </>
                        )}
                    </div>
                    <br />
                    <TableContainer component={Paper} sx={{ boxShadow: 1, borderRadius: 2 }}>
                        <Table sx={{ minWidth: 650, tableLayout: 'auto' }} size="small" aria-label="a dense table">
                            <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)', }}>
                                <TableRow>
                                    <TableCell align="center"><b style={{ color: 'white' }}>S.No</b></TableCell>
                                    <TableCell align="center"><b style={{ color: 'white' }}>Bill Number</b></TableCell>
                                    <TableCell align="center"><b style={{ color: 'white' }}>Item Name</b></TableCell>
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
                                                    {row.BillNo}
                                                </TableCell>
                                                <TableCell align="center" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>
                                                    {row.itemName}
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
                                onClick={CreateGodownPassClick}
                                ref={SubmitBTnRef}
                                onKeyDown={(e) => {
                                    handleKeyDown(e, null, AddBTnRef, true)
                                }}
                            >
                                <b>Create Godown Pass</b>
                            </Button>
                        </div>
                    </div>
                </div>
            </Modal>
        </>
    );
}
