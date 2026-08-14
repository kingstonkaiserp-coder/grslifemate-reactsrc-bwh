import React, { useEffect, useState } from 'react';
import { useNavigate } from "react-router-dom";
import { BASE_URL } from "../../App.js";
import { Input, Button, message, DatePicker, Select, Typography, Divider, Spin, Upload, Tooltip, Avatar, Radio } from 'antd';
import { Backdrop, TextField, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, CircularProgress, TablePagination } from '@mui/material';
import { PullRequestOutlined, SearchOutlined, EditOutlined, CloseCircleOutlined, FilePdfOutlined, UndoOutlined } from '@ant-design/icons';

import axios from 'axios';
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable"
import Swal from 'sweetalert2'


const { Text, Link } = Typography;
const { TextArea } = Input;
const { Option } = Select;
const { RangePicker } = DatePicker;

export default function PurchaseOrderPage() {

    const navigate = useNavigate();
    const [messageApi, contextHolder] = message.useMessage();
    const [spinning, setSpinning] = React.useState(false);
    const [ShowLoader, setShowLoader] = React.useState(false);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    const UserID = localStorage.getItem('UserID');
    const locationValue = localStorage.getItem('UserLocation');
    const UserLocation = Number(locationValue);

    const [PoListData, setPoListData] = useState([]);
    const [FilterFields, setFilterFields] = useState({ FromDate: null, ToDate: null, Status: "All", PoNumber: null });


    useEffect(() => {

        const data = {
            type: "PoSearch",
            FromDate: FilterFields.FromDate,
            ToDate: FilterFields.ToDate,
            Status: FilterFields.Status,
            PoNumber: FilterFields.PoNumber,
        }
        SearchAPI(data);
    }, []);

    const CancelBtnClick = (PoNo) => {

        Swal.fire({
            title: "Are you sure?",
            text: "You cannot undo this.!",
            icon: "info",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, cancel it!"
        }).then((result) => {
            if (result.isConfirmed) {

                setSpinning(true);

                const datas = { type: "PoCancel", UserID: UserID, PONumber: PoNo }

                axios.post(BASE_URL + '/PurchaseEntryApi', datas)
                    .then(response => {
                        // AlertMsg("success", response.data.message, 2);
                        const data = {
                            type: "PoSearch",
                            FromDate: FilterFields.FromDate,
                            ToDate: FilterFields.ToDate,
                            Status: FilterFields.Status,
                            PoNumber: FilterFields.PoNumber,
                        }
                        SearchAPI(data);
                        Swal.fire({
                            title: "Canceled!",
                            text: response.data.message,
                            icon: "success"
                        });
                    }).catch(error => {
                        AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
                    }).finally(() => {
                        setSpinning(false);
                    });
            }
        });
    };

    const handleEnterPO = (e) => {
        setFilterFields({ ...FilterFields, PoNumber: e.target.value });
        const PONo = e.target.value;
        if (PONo.length >= 2) {
            const data = {
                type: "PoSearch",
                FromDate: FilterFields.FromDate,
                ToDate: FilterFields.ToDate,
                Status: FilterFields.Status,
                PoNumber: PONo,
            }

            SearchAPI(data);
        }

        if (PONo.length == 0) {
            const data = {
                type: "PoSearch",
                FromDate: FilterFields.FromDate,
                ToDate: FilterFields.ToDate,
                Status: FilterFields.Status,
                PoNumber: "",
            }
            SearchAPI(data);
        }

    }

    const handleDateChange = (dates, dateStrings) => {
        if (!dateStrings || !dateStrings) {
            const data = {
                type: "PoSearch",
                FromDate: FilterFields.FromDate,
                ToDate: FilterFields.ToDate,
                Status: FilterFields.Status,
                PoNumber: FilterFields.PoNumber,
            }
            SearchAPI(data);
            return;
        }
        setFilterFields({ ...FilterFields, FromDate: dateStrings[0], ToDate: dateStrings[1] })

        const data = {
            type: "PoSearch",
            FromDate: dateStrings[0],
            ToDate: dateStrings[1],
            Status: FilterFields.Status,
            PoNumber: FilterFields.PoNumber,
        }
        SearchAPI(data);
    };

    const handleRadioChange = (e) => {
        setFilterFields({ ...FilterFields, Status: e.target.value });
        const PoStatus = e.target.value;
        if (PoStatus) {

            const data = {
                type: "PoSearch",
                FromDate: FilterFields.FromDate,
                ToDate: FilterFields.ToDate,
                Status: PoStatus,
                PoNumber: FilterFields.PoNumber,
            }

            SearchAPI(data);
        }
    };

    const SearchAPI = (data) => {
        setShowLoader(true);

        axios.post(BASE_URL + '/PurchaseEntryApi', data)
            .then(response => {
                setPoListData(response.data.message);
            }).catch(error => {
            }).finally(() => {
                setShowLoader(false);
            });
    }

    const AlertMsg = (type, msg, duration) => {
        messageApi.open({
            type: type,
            content: msg,
            duration: duration,
        });
    };

    const BillRePrint = (TSno) => {
        setSpinning(true);

        const data = { type: "POPDFPrint", PONumber: TSno }

        axios.post(BASE_URL + '/PurchaseEntryApi', data)
            .then(response => {
                const CompanyDetails = response.data.message.CompanyDetails[0];
                const Header = response.data.message.Header[0];
                const Trailer = response.data.message.Trailer;
                const dataArray = Array.isArray(Trailer) ? Trailer : [Trailer];


                // ---------------------------------------------------------------------------------------
                const doc = new jsPDF();

                doc.setFontSize(16);
                doc.setFont("helvetica", "bold");
                doc.text(CompanyDetails.Company_Name || '-', 105, 15, { align: "center" });

                doc.setFontSize(10);
                doc.setFont("helvetica", "normal");
                doc.text(CompanyDetails.Address1 || '-', 105, 22, { align: "center" });
                doc.text(CompanyDetails.Address2 || '-', 105, 28, { align: "center" });
                doc.text(`Phone: ${CompanyDetails.Phone || '-'}, Mobile: ${CompanyDetails.Mobile || '-'}`, 105, 34, { align: "center" });
                doc.text(`Email: ${CompanyDetails.Email || '-'}`, 105, 40, { align: "center" });
                doc.text(`GST In: ${CompanyDetails.GST || '-'}`, 105, 46, { align: "center" });

                doc.setFontSize(14);
                doc.setFont("helvetica", "bold");
                doc.text("Purchase Order Copy", 105, 56, { align: "center" });

                doc.setFontSize(12);
                doc.setFont("helvetica", "bold");
                doc.text("Supplier Details:", 15, 66);

                doc.setFontSize(10);
                doc.setFont("helvetica", "normal");
                doc.text(`Supplier Name: ${Header.Name}`, 15, 72);
                doc.text(`Phone: ${Header.MobileNo}`, 15, 78);
                doc.text(`Address: ${Header.Address}`, 15, 84);

                doc.setFontSize(10);
                doc.setFont("helvetica", "normal");
                doc.text(`PO No: ${Header.PONo}`, 160, 72, { align: "left" });
                doc.text(`PO Date: ${Header.PODate}`, 160, 78, { align: "left" });



                const tableColumn = ["S.No", "Item Name", "Qty", "Price", "Received Qty", "GST %", "GST Value", "Total"];
                const tableRows = [];

                let subtotal = 0;
                dataArray.forEach((row, index) => {
                    tableRows.push([
                        index + 1,
                        row.itemName,
                        Number(row.Qunatity),
                        Number(row.Price).toFixed(2),
                        Number(row.PurchaseQuantity),
                        Number(row.GST_Per),
                        Number(row.GST_Val).toFixed(2),
                        Number(row.TOTAL).toFixed(2),
                    ]);

                    subtotal += row.TOTAL;
                });

                autoTable(doc, {
                    head: [tableColumn],
                    body: tableRows,
                    startY: 91,
                    theme: "grid",
                    styles: { fontSize: 8, cellPadding: 3, halign: "center" },
                    headStyles: { fillColor: [41, 128, 185], textColor: 255, fontSize: 11, fontStyle: "bold", halign: "center" },
                    columnStyles: {
                        1: { halign: "left" },
                        3: { halign: "right" },
                        5: { halign: "right" },
                        7: { halign: "right" },
                        8: { halign: "right" },
                    },
                });

                const finalY = doc.lastAutoTable.finalY + 10;
                const rightAlignX = 190;

                let summaryData = [];

                summaryData = [
                    ["Grand Total:", subtotal.toFixed(2)],
                ];

                doc.setFontSize(8);
                doc.setFont("helvetica", "bold");

                summaryData.forEach(([label, value], index) => {
                    doc.text(label, rightAlignX - 15, finalY + index * 8, { align: "right" });
                    doc.text(`${value}`, rightAlignX, finalY + index * 8, { align: "right" });
                });

                doc.setFontSize(12);
                doc.setFont("helvetica", "normal");
                doc.text("Authorized Signature", rightAlignX - 50, finalY + 25);
                doc.line(rightAlignX - 50, finalY + 27, rightAlignX, finalY + 27);

                // Save PDF
                // doc.save(TSno + "PurchaseOrder.pdf");
                // AlertMsg("success", "Check The Downloads.!", 2);
                // window.open(doc.output("bloburl"), "_blank");
                window.open(doc.output("bloburl"), "_blank", "width=900,height=900," + "resizable=yes,scrollbars=yes");
                // ---------------------------------------------------------------------------------------

            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    };

    // const BillRePrint = (TSno) => {
    //     setSpinning(true);
    //     const data = { type: "POPDFPrint", PONumber: TSno };

    //     axios.post(BASE_URL + '/PurchaseEntryApi', data)
    //         .then(response => {
    //             const { CompanyDetails, Header, Trailer } = response.data.message;
    //             const dataArray = Array.isArray(Trailer) ? Trailer : [Trailer];
    //             const doc = new jsPDF();

    //             // Company Header
    //             doc.setFontSize(16).setFont("helvetica", "bold");
    //             doc.text(CompanyDetails[0]?.Company_Name || '-', 105, 15, { align: "center" });

    //             doc.setFontSize(10).setFont("helvetica", "normal");
    //             doc.text(`${CompanyDetails[0]?.Address1 || '-'}, ${CompanyDetails[0]?.Address2 || '-'}`, 105, 22, { align: "center" });
    //             doc.text(`Phone: ${CompanyDetails[0]?.Phone || '-'}, Mobile: ${CompanyDetails[0]?.Mobile || '-'}`, 105, 28, { align: "center" });
    //             doc.text(`GST No: ${CompanyDetails[0]?.GST_No || '-'}`, 105, 34, { align: "center" });

    //             doc.setFontSize(13);
    //             doc.setFont("helvetica", "bold");
    //             doc.text("Purchase Order Copy", 105, 45, { align: "center" });

    //             doc.setFontSize(10).setFont("helvetica", "normal");
    //             doc.text(`Bill No: ${Header[0]?.PONo || '-'}`, 160, 55);
    //             doc.text(`Date: ${Header[0]?.PODate || '-'}`, 160, 60, { align: "left" });
    //             doc.setFontSize(12).setFont("helvetica", "bold");
    //             doc.text("To:", 15, 50);
    //             doc.setFontSize(10).setFont("helvetica", "normal");
    //             doc.text(`${Header[0]?.Name || '-'}`, 15, 55);
    //             doc.text(`${Header[0]?.Address || '-'}`, 15, 60);

    //             // Table Structure
    //             const tableColumn = ["S.No", "Particulars", "HSN", "Rate", "Disc %", "Units", "GST%", "Unit Rate", "Amount", "Tax", "Total"];
    //             const tableRows = [];

    //             let subtotal = 0, totalGST = 0;
    //             dataArray.forEach((row, index) => {
    //                 const unitRate = (row.Price - (row.Price * (row.Discount || 0) / 100)).toFixed(2);
    //                 const amount = (unitRate * row.Qunatity).toFixed(2);
    //                 const tax = ((amount * row.GST_Per) / 100).toFixed(2);
    //                 const total = (parseFloat(amount) + parseFloat(tax)).toFixed(2);

    //                 tableRows.push([
    //                     index + 1,
    //                     row.itemName,
    //                     row.HSN,
    //                     Number(row.Price).toFixed(2),
    //                     row.Discount || "0",
    //                     Number(row.Qunatity),
    //                     Number(row.GST_Per),
    //                     unitRate,
    //                     amount,
    //                     tax,
    //                     total
    //                 ]);

    //                 subtotal += parseFloat(amount);
    //                 totalGST += parseFloat(tax);
    //             });

    //             autoTable(doc, {
    //                 head: [tableColumn],
    //                 body: tableRows,
    //                 startY: 70,
    //                 theme: "grid",
    //                 styles: { fontSize: 8, cellPadding: 3, halign: "center" },
    //                 headStyles: { fillColor: [41, 128, 185], textColor: 255, fontSize: 11, fontStyle: "bold" },
    //             });

    //             const finalY = doc.lastAutoTable.finalY + 10;

    //             // Summary
    //             doc.setFontSize(10).setFont("helvetica", "bold");
    //             doc.text("Total Amount:", 145, finalY);
    //             doc.text(`${subtotal.toFixed(2)}`, 190, finalY, { align: "right" });
    //             doc.text("GST:", 145, finalY + 6);
    //             doc.text(`${totalGST.toFixed(2)}`, 190, finalY + 6, { align: "right" });
    //             doc.text("Grand Total:", 145, finalY + 12);
    //             doc.text(`${(subtotal + totalGST).toFixed(2)}`, 190, finalY + 12, { align: "right" });

    //             doc.setFontSize(12).setFont("helvetica", "normal");
    //             doc.text("Authorized Signature", 140, finalY + 25);
    //             doc.line(140, finalY + 27, 190, finalY + 27);

    //             // Save PDF
    //             doc.save(`${TSno}_PurchaseOrder.pdf`);
    //             AlertMsg("success", "Check The Downloads!", 2);
    //         })
    //         .catch(() => AlertMsg("warning", "No response received!", 1))
    //         .finally(() => setSpinning(false));
    // };

    const options = [
        {
            label: 'All',
            value: 'All',
        },
        {
            label: 'Pending',
            value: 'Pending',
        },
        {
            label: 'Completed',
            value: 'Completed',
        },
        {
            label: 'Canceled',
            value: 'Canceled',
        },
    ];



    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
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
                        <h6><b>Purchase Order List</b></h6>
                    </b>
                </Divider>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', borderRadius: '10px', }}>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                        <Input
                            placeholder="Search PO Number"
                            prefix={<SearchOutlined />}
                            value={FilterFields.PoNumber}
                            onChange={handleEnterPO}
                            allowClear
                            size="small"
                            style={{ width: '250px', borderRadius: '8px', }}
                        />

                        <Radio.Group
                            options={options}
                            defaultValue="All"
                            onChange={handleRadioChange}
                            style={{ background: '#fff', borderRadius: '8px' }}
                            size="small"
                        />

                        <RangePicker style={{ borderRadius: '8px' }} size="small" onChange={handleDateChange} />
                    </div>

                    <Button
                        type="primary"
                        shape="round"
                        icon={<PullRequestOutlined />}
                        size="small"
                        style={{
                            backgroundColor: '#28a745',
                            borderColor: '#28a745',
                            boxShadow: '0 4px 8px rgba(40, 167, 69, 0.3)',
                            fontWeight: 'bold',
                            transition: '0.3s',
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#218838'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#28a745'}
                        onClick={() => navigate('/PurchaseOrderCreate')}
                    >
                        Add Purchase Order
                    </Button>
                </div>

                <div className="mt-3">
                    <TableContainer component={Paper}>
                        <Spin spinning={ShowLoader}>
                            <Table sx={{ minWidth: 650 }} size="small" aria-label="a dense table">
                                <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)', }}>
                                    <TableRow>
                                        <TableCell align="center"><b style={{ color: 'white' }}>S.No</b></TableCell>
                                        <TableCell align="center"><b style={{ color: 'white' }}>PO Number</b></TableCell>
                                        <TableCell align="center"><b style={{ color: 'white' }}>PO Date</b></TableCell>
                                        <TableCell align="center"><b style={{ color: 'white' }}>Purchase No</b></TableCell>
                                        <TableCell align="center"><b style={{ color: 'white' }}>Purchase Date</b></TableCell>
                                        <TableCell align="center"><b style={{ color: 'white' }}>Supplier</b></TableCell>
                                        <TableCell align="center"><b style={{ color: 'white' }}>Order Qty</b></TableCell>
                                        {/* <TableCell align="center"><b style={{ color: 'white' }}>Received Qty</b></TableCell> */}
                                        <TableCell align="center"><b style={{ color: 'white' }}>Balance Qty</b></TableCell>
                                        <TableCell align="center"><b style={{ color: 'white' }}>PO Value</b></TableCell>
                                        <TableCell align="center"><b style={{ color: 'white' }}>Status</b></TableCell>
                                        <TableCell align="center"><b style={{ color: 'white' }}>PDF</b></TableCell>
                                        <TableCell align="center"><b style={{ color: 'white' }}>Action</b></TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {PoListData && PoListData.length > 0 ? (
                                        PoListData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((row, index) => (
                                                <TableRow key={index}>
                                                    <TableCell align="center">{page * rowsPerPage + index + 1}</TableCell>
                                                    <TableCell align="center">{row.PurchaseOrderNo}</TableCell>
                                                    <TableCell align="center">{row.PODate}</TableCell>
                                                    <TableCell align="center">{row.PurchaseNo || '-'}</TableCell>
                                                    <TableCell align="center">{row.PurchaseDate || '-'}</TableCell>
                                                    <TableCell align="center">{row.Name}</TableCell>
                                                    <TableCell align="center">{row.OrderQTY}</TableCell>
                                                    <TableCell align="center">{row.ReceivedQTY}</TableCell>
                                                    <TableCell align="center">
                                                        {(row.price || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}
                                                    </TableCell>
                                                    <TableCell align="center">{row.Status}</TableCell>
                                                    <TableCell align="center">
                                                        <Tooltip placement="top" color={"blue"} title={<span style={{ fontSize: '12px', lineHeight: '1.5' }}>Download PO Details In PDF</span>} >
                                                            <Avatar
                                                                size="small"
                                                                icon={<FilePdfOutlined />}
                                                                style={{
                                                                    color: '#fff',
                                                                    backgroundColor: '#ff0000',
                                                                    boxShadow: '0 4px 8px rgba(0, 128, 0, 0.3)',
                                                                }}
                                                                onClick={() => BillRePrint(row.PurchaseOrderNo)}
                                                            />
                                                        </Tooltip>
                                                    </TableCell>
                                                    {row.Status === "Pending" ? (
                                                        <TableCell align="center">
                                                            <Tooltip placement="top" color={"blue"} title={<div style={{ fontSize: '12px', lineHeight: '1.5' }}>Make Entry</div>} >
                                                                <Button
                                                                    shape="round"
                                                                    icon={<EditOutlined />}
                                                                    size="small"
                                                                    style={{
                                                                        color: '#fff',
                                                                        backgroundColor: '#1976d2',
                                                                        borderColor: '#040404',
                                                                        boxShadow: '0 4px 8px rgba(0, 128, 0, 0.3)',
                                                                    }}
                                                                    onClick={() => navigate('/PurchaseEntry',
                                                                        { state: { PONumber: row.PurchaseOrderNo } }
                                                                    )}
                                                                />
                                                            </Tooltip>
                                                            &nbsp;

                                                            <Tooltip placement="top" color={"blue"} title={<div style={{ fontSize: '12px', lineHeight: '1.5' }}>Cancel PO</div>} >
                                                                <Button
                                                                    shape="round"
                                                                    icon={<CloseCircleOutlined />}
                                                                    size="small"
                                                                    style={{
                                                                        color: '#fff',
                                                                        backgroundColor: '#eb2b2b',
                                                                        borderColor: '#040404',
                                                                        boxShadow: '0 4px 8px rgba(0, 128, 0, 0.3)',
                                                                    }}
                                                                    onClick={() => CancelBtnClick(row.PurchaseOrderNo)}
                                                                />
                                                            </Tooltip>
                                                        </TableCell>
                                                    ) : (
                                                        <TableCell align="center">
                                                            <b className={row.Status === "Completed" ? "text-primary" : "text-danger"}>
                                                                This PO is {row.Status}.!
                                                                &nbsp;
                                                                <Tooltip placement="top" color={"blue"} title={<span style={{ fontSize: '12px', lineHeight: '1.5' }}>Repeat Same PO</span>} >
                                                                    <Button
                                                                        shape="round"
                                                                        icon={<UndoOutlined />}
                                                                        size="small"
                                                                        style={{
                                                                            color: '#fff',
                                                                            backgroundColor: '#28a745',
                                                                            borderColor: '#040404',
                                                                            boxShadow: '0 4px 8px rgba(0, 128, 0, 0.3)',
                                                                        }}
                                                                        onClick={() => navigate('/PurchaseOrderCreate',
                                                                            { state: { PONumber: row.PurchaseOrderNo } }
                                                                        )}
                                                                    />
                                                                </Tooltip>
                                                            </b>
                                                        </TableCell>
                                                    )}
                                                </TableRow>
                                                ))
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
                        </Spin>
                    </TableContainer>
                    <TablePagination
                        rowsPerPageOptions={[5, 10, 15]}
                        component="div"
                        count={PoListData.length}
                        rowsPerPage={rowsPerPage}
                        page={page}
                        onPageChange={handleChangePage}
                        onRowsPerPageChange={handleChangeRowsPerPage}
                    />
                </div>
            </div >
            <br />
            <br />
        </>
    );
};