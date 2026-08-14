import React, { useEffect, useState } from 'react';
import { Backdrop, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, CircularProgress } from '@mui/material';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import moment from 'moment';

import axios from 'axios';
import { BASE_URL } from "../../../App.js";
import { Input, Button, message, DatePicker, Select, Divider, Typography, Modal, Spin } from 'antd';
import { SearchOutlined } from '@ant-design/icons';

const { Text } = Typography;
const { Option } = Select;

// Helper to convert number to English words
function numberToWords(num) {
    if (num === 0) return 'Zero';
    const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    const g = ['', 'Thousand', 'Million', 'Billion', 'Trillion'];

    const makeGroup = ([h, t, o]) => {
        let str = '';
        if (h !== '0') {
            str += a[parseInt(h)] + ' Hundred ';
        }
        if (t !== '0' || o !== '0') {
            if (t === '0') {
                str += a[parseInt(o)];
            } else if (t === '1') {
                str += a[parseInt(t + o)];
            } else {
                str += b[parseInt(t)] + (o !== '0' ? ' ' + a[parseInt(o)] : '');
            }
        }
        return str;
    };

    let parts = parseFloat(num).toFixed(2).split('.');
    let integerPart = parseInt(parts[0]);
    let decimalPart = parseInt(parts[1]);

    let str = '';
    let groupIdx = 0;

    let numStr = integerPart.toString();
    while (numStr.length % 3 !== 0) {
        numStr = '0' + numStr;
    }

    for (let i = numStr.length; i > 0; i -= 3) {
        let grp = numStr.substring(i - 3, i);
        let grpStr = makeGroup(grp.split(''));
        if (grpStr) {
            str = grpStr + ' ' + g[groupIdx] + ' ' + str;
        }
        groupIdx++;
    }

    str = str.trim();
    if (decimalPart > 0) {
        let decStr = '';
        if (decimalPart < 20) {
            decStr = a[decimalPart];
        } else {
            let d1 = Math.floor(decimalPart / 10);
            let d2 = decimalPart % 10;
            decStr = b[d1] + (d2 !== 0 ? ' ' + a[d2] : '');
        }
        str += ' and ' + decStr + ' Paise';
    }

    return str + ' Only';
}

export default function CreditNoteReport() {
    const [spinning, setSpinning] = useState(false);
    const [messageApi, contextHolder] = message.useMessage();

    // Filters state
    const [ReportFields, setReportFields] = useState({
        FromDate: moment(),
        ToDate: moment(),
        Ledger: null
    });
    
    const [LedgerList, setLedgerList] = useState([]);
    const [ReportData, setReportData] = useState([]);
    const [searchText, setSearchText] = useState('');

    // Detail Modal state
    const [detailModalVisible, setDetailModalVisible] = useState(false);
    const [detailLoading, setDetailLoading] = useState(false);
    const [selectedDocNo, setSelectedDocNo] = useState('');
    const [detailTableHead, setDetailTableHead] = useState([]);
    const [detailTableBody, setDetailTableBody] = useState([]);
    const [detailRightAlign, setDetailRightAlign] = useState([]);
    const [companyDetails, setCompanyDetails] = useState(null);
    const [partyDetails, setPartyDetails] = useState(null);
    const [voucherDetails, setVoucherDetails] = useState(null);

    const AlertMsg = (type, msg, duration = 2) => {
        messageApi.open({ type, content: msg, duration });
    };

    useEffect(() => {
        LedgerListLoad();
        handleViewClick(); // Load initial data
    }, []);

    const LedgerListLoad = () => {
        setSpinning(true);
        axios.post(BASE_URL + '/CommonApi', { type: "LedgerListLoad" })
            .then(response => {
                setLedgerList(response.data.message || []);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching ledgers");
            }).finally(() => {
                setSpinning(false);
            });
    };

    const handleViewClick = () => {
        if (!ReportFields.FromDate || !ReportFields.ToDate) {
            AlertMsg("info", "Please select a date range.");
            return;
        }

        setSpinning(true);
        const payload = {
            type: "CreditNoteReportView",
            FromDate: ReportFields.FromDate ? ReportFields.FromDate.format('YYYY-MM-DD') : null,
            ToDate: ReportFields.ToDate ? ReportFields.ToDate.format('YYYY-MM-DD') : null,
            Ledger: ReportFields.Ledger
        };

        axios.post(BASE_URL + '/CommonApi', payload)
            .then(response => {
                setReportData(response.data.message || []);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data");
            }).finally(() => {
                setSpinning(false);
            });
    };

    const viewDetails = (docNo) => {
        setSelectedDocNo(docNo);
        setDetailModalVisible(true);
        setDetailLoading(true);

        const payload = {
            type: "CreditNoteReportView",
            DocumentNumber: docNo
        };

        axios.post(BASE_URL + '/CommonApi', payload)
            .then(response => {
                setCompanyDetails(response.data.message.CompanyDetails[0] || null);
                setDetailTableHead(response.data.message.table_head || []);
                setDetailTableBody(response.data.message.table_body || []);
                setDetailRightAlign(response.data.message.Right_Align || []);
                setPartyDetails(response.data.message.PartyDetails || null);
                setVoucherDetails(response.data.message.VoucherDetails || null);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching details");
            }).finally(() => {
                setDetailLoading(false);
            });
    };

    const exportListToExcel = () => {
        const ws = XLSX.utils.json_to_sheet(ReportData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Credit_Notes");
        XLSX.writeFile(wb, "Credit_Note_Report_List.xlsx");
    };

    const exportDetailToExcel = () => {
        const ws = XLSX.utils.json_to_sheet(detailTableBody);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Credit_Note_Details");
        XLSX.writeFile(wb, `Credit_Note_${selectedDocNo}_Details.xlsx`);
    };

    const exportDetailToPDF = () => {
        const doc = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4'
        });

        const pageWidth = doc.internal.pageSize.getWidth();
        const centerText = (text, y) => {
            if (!text) return;
            const textWidth = doc.getTextWidth(text);
            const x = (pageWidth - textWidth) / 2;
            doc.text(text, x, y);
        };

        // 1. Company Header
        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        centerText(companyDetails?.Company_Name || '-', 15);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.5);
        centerText(companyDetails?.Address || '-', 20);

        let contactInfo = "";
        if (companyDetails?.Phone || companyDetails?.Mobile) {
            contactInfo = `Ph.No: ${companyDetails.Phone || ''} ${companyDetails.Mobile || ''}`.trim();
        }
        centerText(contactInfo, 24);
        centerText(`GST NUMBER  ${companyDetails?.GST_No || '-'}`, 28);

        // Title
        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
        centerText("CREDIT NOTE", 34);

        // 2. Party and Voucher Info
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9.5);
        doc.text("TO:", 15, 42);

        doc.setFont("helvetica", "bold");
        doc.text(partyDetails?.Name || '-', 15, 47);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.5);
        doc.text(`GST NUMBER  ${partyDetails?.GSTNo || '-'}`, 15, 52);

        const partyAddrLines = doc.splitTextToSize(partyDetails?.Address || '-', 100);
        partyAddrLines.forEach((line, index) => {
            doc.text(line, 15, 57 + (index * 4));
        });

        const vNo = `Number :  ${selectedDocNo}`;
        const vDt = `Date     :  ${voucherDetails?.DocumentDate ? moment(voucherDetails.DocumentDate).format('DD-MM-YYYY') : '-'}`;
        const refNo = `Ref.No  :  ${voucherDetails?.ReferenceNumber || '.'}`;
        const refDt = `Ref.Dt. :  ${voucherDetails?.ReferenceDate ? moment(voucherDetails.ReferenceDate).format('DD-MM-YYYY') : '-'}`;

        doc.setFont("helvetica", "normal");
        doc.text(vNo, 130, 42);
        doc.text(vDt, 130, 47);
        doc.text(refNo, 130, 52);
        doc.text(refDt, 130, 57);

        // 3. Lines section
        let startY = 70;
        doc.setLineWidth(0.3);
        doc.line(15, startY, 195, startY);

        startY += 5;
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9.5);
        doc.text("DESCRIPTION", 15, startY);
        doc.text("AMOUNT", 195, startY, { align: 'right' });

        startY += 3;
        doc.line(15, startY, 195, startY);

        startY += 6;
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.5);

        detailTableBody.forEach((row) => {
            if (row.Narration === 'Total') return;

            const ledgerName = row.LedgerName || row.AccountName || '';
            const narrationText = row.Narration ? ` - ${row.Narration}` : '';
            const description = `${ledgerName}${narrationText}`;

            // In credit note, we check Credit first, fallback to Debit
            const amtVal = parseFloat(row.Credit || 0) > 0 ? row.Credit : row.Debit;
            const amountText = parseFloat(amtVal || 0).toFixed(2);

            const descLines = doc.splitTextToSize(description, 130);
            descLines.forEach((line, lineIdx) => {
                doc.text(line, 15, startY + (lineIdx * 4.5));
            });

            doc.text(amountText, 195, startY, { align: 'right' });

            startY += Math.max(descLines.length * 4.5, 7);
        });

        const totalRow = detailTableBody.find(r => r.Narration === 'Total');
        // Total row credit might contain comma, strip it
        const totalAmountStr = totalRow ? String(totalRow.Credit || '0.00').replace(/,/g, '') : '0.00';
        const totalAmount = parseFloat(totalAmountStr);

        startY += 3;
        doc.line(15, startY, 195, startY);

        startY += 5;
        doc.setFont("helvetica", "bold");
        doc.text(totalAmount.toFixed(2), 195, startY, { align: 'right' });

        startY += 3;
        doc.line(15, startY, 195, startY);

        startY += 7;
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.5);
        doc.text(`Rs.  ${numberToWords(totalAmount)}`, 15, startY);
        
        doc.setFont("helvetica", "bold");
        doc.text(`For   ${companyDetails?.Company_Name || ''}`, 130, startY);

        startY += 22;
        doc.line(15, startY, 195, startY);

        startY += 5;
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.5);
        doc.text("Payer's Signature", 25, startY);
        doc.text("Authorized Signature", 145, startY);

        doc.save(`Credit_Note_${selectedDocNo}.pdf`);
    };

    // Filter main report data list based on search bar input
    const filteredReportData = ReportData.filter(row => {
        const combinedText = [
            row.DocumentNumber,
            row.DocumentDate,
            row.ReferenceNumber,
            row.ReferenceDate,
            row.Accounts,
            row.TotalAmount
        ].map(item => String(item || '')).join(' ').toLowerCase();

        return combinedText.includes(searchText.toLowerCase());
    });

    return (
        <>
            {contextHolder}
            <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={spinning} >
                <CircularProgress color="inherit" />
            </Backdrop>

            <div className='m-4'>
                <Divider style={{ borderColor: '#1677ff' }}>
                    <h6><b>Credit Note Report</b></h6>
                </Divider>

                {/* Filter Panel */}
                <div style={{ padding: '20px', border: '2px solid #ccc', borderRadius: '30px', marginBottom: '20px' }}>
                    <div className='row align-items-end'>
                        <div className='col-md-3 mt-2'>
                            <Text style={{ fontSize: '15px', fontWeight: '500', color: '#333' }}>From Date</Text>
                            <DatePicker
                                style={{ width: '100%' }}
                                value={ReportFields.FromDate}
                                onChange={(date) => setReportFields({ ...ReportFields, FromDate: date })}
                                format="DD-MM-YYYY"
                            />
                        </div>
                        <div className='col-md-3 mt-2'>
                            <Text style={{ fontSize: '15px', fontWeight: '500', color: '#333' }}>To Date</Text>
                            <DatePicker
                                style={{ width: '100%' }}
                                value={ReportFields.ToDate}
                                onChange={(date) => setReportFields({ ...ReportFields, ToDate: date })}
                                format="DD-MM-YYYY"
                            />
                        </div>

                        <div className='col-md-3 mt-2'>
                            <Text style={{ fontSize: '15px', fontWeight: '500', color: '#333' }}>Filter by Ledger</Text>
                            <Select
                                style={{ width: '100%' }}
                                placeholder="Select Ledger Account"
                                showSearch
                                optionFilterProp="label"
                                value={ReportFields.Ledger}
                                onChange={(value) => setReportFields({ ...ReportFields, Ledger: value })}
                                allowClear
                            >
                                {LedgerList.map((row) => (
                                    <Option key={row.Value} value={row.Value} label={row.Label}>
                                        {row.Label}
                                    </Option>
                                ))}
                            </Select>
                        </div>

                        <div className='col-md-3 mt-2'>
                            <Button
                                type="primary"
                                block
                                onClick={handleViewClick}
                                style={{
                                    fontWeight: 'bold',
                                    height: '35px',
                                    borderRadius: '8px',
                                    backgroundColor: '#1976d2',
                                    borderColor: '#1976d2',
                                }}
                            >
                                <b>View Report</b>
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Search and Exports */}
                {ReportData.length > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                        <div>
                            <Input
                                placeholder="Search report list..."
                                prefix={<SearchOutlined />}
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                                style={{ width: '300px' }}
                                allowClear
                            />
                        </div>
                        <div>
                            <Button
                                style={{ backgroundColor: 'green', color: 'white', borderRadius: '6px' }}
                                onClick={exportListToExcel}
                                size="middle"
                            >
                                Export List to Excel
                            </Button>
                        </div>
                    </div>
                )}

                {/* Main Table */}
                <TableContainer component={Paper} sx={{ borderRadius: '12px', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)' }}>
                    <Table size="small">
                        <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)' }}>
                            <TableRow>
                                <TableCell align="center"><b style={{ color: 'white' }}>Document No</b></TableCell>
                                <TableCell align="center"><b style={{ color: 'white' }}>Document Date</b></TableCell>
                                <TableCell align="center"><b style={{ color: 'white' }}>Reference No</b></TableCell>
                                <TableCell align="center"><b style={{ color: 'white' }}>Reference Date</b></TableCell>
                                <TableCell align="left"><b style={{ color: 'white' }}>Ledger Accounts</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>Total Amount</b></TableCell>
                                <TableCell align="center"><b style={{ color: 'white' }}>Action</b></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredReportData.length > 0 ? (
                                filteredReportData.map((row, index) => (
                                    <TableRow key={index} hover>
                                        <TableCell align="center" style={{ fontWeight: 'bold', color: '#1677ff' }}>{row.DocumentNumber}</TableCell>
                                        <TableCell align="center">{row.DocumentDate ? moment(row.DocumentDate).format('DD-MM-YYYY') : '-'}</TableCell>
                                        <TableCell align="center">{row.ReferenceNumber || '-'}</TableCell>
                                        <TableCell align="center">{row.ReferenceDate ? moment(row.ReferenceDate).format('DD-MM-YYYY') : '-'}</TableCell>
                                        <TableCell align="left" style={{ maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                            {row.Accounts}
                                        </TableCell>
                                        <TableCell align="right" style={{ fontWeight: 'bold' }}>
                                            {parseFloat(row.TotalAmount || 0).toFixed(2)}
                                        </TableCell>
                                        <TableCell align="center">
                                            <Button
                                                type="link"
                                                size="small"
                                                onClick={() => viewDetails(row.DocumentNumber)}
                                                style={{ fontWeight: 'bold' }}
                                            >
                                                View Details
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={7}>
                                        <center><b className="text-danger">No Credit Notes Found!</b></center>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>

                {/* Detail Modal */}
                <Modal
                    title={<h4 style={{ margin: 0, fontWeight: 'bold' }}>Credit Note Details</h4>}
                    open={detailModalVisible}
                    onCancel={() => setDetailModalVisible(false)}
                    footer={[
                        <Button key="close" onClick={() => setDetailModalVisible(false)}>
                            Close
                        </Button>,
                        <Button key="excel" style={{ backgroundColor: 'green', color: 'white' }} onClick={exportDetailToExcel}>
                            Export Excel
                        </Button>,
                        <Button key="print" style={{ backgroundColor: '#1890ff', color: 'white' }} onClick={() => {
                            const printContent = document.getElementById("voucher-print-area").innerHTML;
                            const printWindow = window.open('', '_blank');
                            printWindow.document.write(`
                                <html>
                                    <head>
                                        <title>Print Credit Note</title>
                                        <style>
                                            body {
                                                font-family: Arial, sans-serif;
                                                padding: 20px;
                                                color: #000;
                                            }
                                            hr {
                                                border: none;
                                                border-top: 1px solid #000;
                                            }
                                            table {
                                                width: 100%;
                                                border-collapse: collapse;
                                            }
                                            @media print {
                                                body { padding: 0; }
                                            }
                                        </style>
                                    </head>
                                    <body>
                                        ${printContent}
                                        <script>
                                            window.onload = function() {
                                                window.print();
                                                window.close();
                                            }
                                        </script>
                                    </body>
                                </html>
                            `);
                            printWindow.document.close();
                        }}>
                            Print Voucher
                        </Button>,
                        <Button key="pdf" style={{ backgroundColor: 'red', color: 'white' }} onClick={exportDetailToPDF}>
                            Download PDF
                        </Button>
                    ]}
                    width={850}
                    style={{ top: 20 }}
                >
                    {detailLoading ? (
                        <div style={{ textAlign: 'center', padding: '40px' }}>
                            <Spin size="large" />
                            <div style={{ marginTop: '10px' }}>Loading voucher details...</div>
                        </div>
                    ) : (
                        (() => {
                            const totalRow = detailTableBody.find(r => r.Narration === 'Total');
                            const totalAmountStr = totalRow ? String(totalRow.Credit || '0.00').replace(/,/g, '') : '0.00';
                            const totalAmount = parseFloat(totalAmountStr);

                            return (
                                <div id="voucher-print-area" style={{
                                    fontFamily: "Arial, Helvetica, sans-serif",
                                    color: '#000',
                                    padding: '20px 30px',
                                    border: '1px solid #000',
                                    backgroundColor: '#fff',
                                    lineHeight: '1.5',
                                    margin: '10px auto',
                                    maxWidth: '800px'
                                }}>
                                    {/* Company Header */}
                                    <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                                        <h3 style={{ margin: '0 0 5px 0', fontWeight: 'bold', fontSize: '22px', letterSpacing: '0.5px' }}>
                                            {companyDetails?.Company_Name}
                                        </h3>
                                        <div style={{ fontSize: '13px', fontWeight: '500' }}>
                                            {companyDetails?.Address}
                                        </div>
                                        <div style={{ fontSize: '13px', fontWeight: '500' }}>
                                            {companyDetails?.Phone || companyDetails?.Mobile ? `Ph.No : ${companyDetails.Phone || ''} ${companyDetails.Mobile || ''}`.trim() : ''}
                                        </div>
                                        <div style={{ fontSize: '13px', fontWeight: 'bold', marginTop: '5px' }}>
                                            GST NUMBER &nbsp;&nbsp; {companyDetails?.GST_No}
                                        </div>
                                        <h4 style={{ margin: '15px 0 5px 0', fontWeight: 'bold', fontSize: '16px', letterSpacing: '1px', textDecoration: 'underline' }}>
                                            CREDIT NOTE
                                        </h4>
                                    </div>

                                    {/* Info Section */}
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px', marginBottom: '20px' }}>
                                        {/* Left Side: Party Details */}
                                        <div style={{ width: '55%', fontSize: '13px' }}>
                                            <div style={{ fontWeight: 'normal', marginBottom: '3px' }}>TO:</div>
                                            <div style={{ fontWeight: 'bold', fontSize: '14px', marginBottom: '3px', textTransform: 'uppercase' }}>
                                                {partyDetails?.Name || '-'}
                                            </div>
                                            <div style={{ marginBottom: '3px' }}>
                                                GST NUMBER &nbsp;&nbsp; {partyDetails?.GSTNo && partyDetails.GSTNo.trim() !== "" ? partyDetails.GSTNo : 'URD'}
                                            </div>
                                            <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.4', textTransform: 'uppercase' }}>
                                                {partyDetails?.Address || '-'}
                                            </div>
                                        </div>

                                        {/* Right Side: Voucher Details */}
                                        <div style={{ width: '40%', fontSize: '13px' }}>
                                            <table style={{ width: '100%' }}>
                                                <tbody>
                                                    <tr>
                                                        <td style={{ width: '40%', fontWeight: 'bold', padding: '2px 0' }}>Number</td>
                                                        <td style={{ width: '5%', padding: '2px 0' }}>:</td>
                                                        <td style={{ width: '55%', padding: '2px 0', fontWeight: '500' }}>{selectedDocNo}</td>
                                                    </tr>
                                                    <tr>
                                                        <td style={{ fontWeight: 'bold', padding: '2px 0' }}>Date</td>
                                                        <td style={{ padding: '2px 0' }}>:</td>
                                                        <td style={{ padding: '2px 0' }}>{voucherDetails?.DocumentDate ? moment(voucherDetails.DocumentDate).format('DD-MM-YYYY') : '-'}</td>
                                                    </tr>
                                                    <tr>
                                                        <td style={{ fontWeight: 'bold', padding: '2px 0' }}>Ref.No</td>
                                                        <td style={{ padding: '2px 0' }}>:</td>
                                                        <td style={{ padding: '2px 0' }}>{voucherDetails?.ReferenceNumber || '.'}</td>
                                                    </tr>
                                                    <tr>
                                                        <td style={{ fontWeight: 'bold', padding: '2px 0' }}>Ref.Dt.</td>
                                                        <td style={{ padding: '2px 0' }}>:</td>
                                                        <td style={{ padding: '2px 0' }}>{voucherDetails?.ReferenceDate ? moment(voucherDetails.ReferenceDate).format('DD-MM-YYYY') : '-'}</td>
                                                    </tr>
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>

                                    {/* Divider Line */}
                                    <hr style={{ border: 'none', borderTop: '2px solid #000', margin: '5px 0' }} />

                                    {/* Table Headers */}
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '13px', padding: '5px 0' }}>
                                        <div>DESCRIPTION</div>
                                        <div style={{ width: '120px', textAlign: 'right' }}>AMOUNT</div>
                                    </div>

                                    {/* Divider Line */}
                                    <hr style={{ border: 'none', borderTop: '1px solid #000', margin: '0 0 10px 0' }} />

                                    {/* Items List */}
                                    <div style={{ minHeight: '120px' }}>
                                        {detailTableBody.filter(row => row.Narration !== 'Total').map((row, idx) => {
                                            const ledgerName = row.LedgerName || row.AccountName || '';
                                            const narrationText = row.Narration ? ` - ${row.Narration}` : '';
                                            const description = `${ledgerName}${narrationText}`;
                                            const amtVal = parseFloat(row.Credit || 0) > 0 ? row.Credit : row.Debit;
                                            const amountText = parseFloat(amtVal || 0).toFixed(2);

                                            return (
                                                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', padding: '4px 0' }}>
                                                    <div style={{ flex: '1', paddingRight: '20px', textTransform: 'uppercase' }}>
                                                        {description}
                                                    </div>
                                                    <div style={{ width: '120px', textAlign: 'right', fontWeight: '500' }}>
                                                        {amountText}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {/* Divider Line */}
                                    <hr style={{ border: 'none', borderTop: '1px solid #000', margin: '10px 0 5px 0' }} />

                                    {/* Total row */}
                                    <div style={{ display: 'flex', justifyContent: 'flex-end', fontWeight: 'bold', fontSize: '14px', padding: '5px 0' }}>
                                        <div style={{ width: '120px', textAlign: 'right' }}>
                                            {totalAmount.toFixed(2)}
                                        </div>
                                    </div>

                                    {/* Divider Line */}
                                    <hr style={{ border: 'none', borderTop: '1px solid #000', margin: '5px 0 15px 0' }} />

                                    {/* Footer text: Amount in Words and "For [Company]" */}
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: '500', lineHeight: '1.6' }}>
                                        <div style={{ width: '60%' }}>
                                            Rs. &nbsp;&nbsp; <i>{numberToWords(totalAmount)}</i>
                                        </div>
                                        <div style={{ width: '38%', textAlign: 'right' }}>
                                            For &nbsp;&nbsp; <strong style={{ textTransform: 'uppercase' }}>{companyDetails?.Company_Name}</strong>
                                        </div>
                                    </div>

                                    {/* Signatures spacer */}
                                    <div style={{ height: '60px' }}></div>

                                    {/* Signatures */}
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: 'bold' }}>
                                        <div style={{ borderTop: '1px solid #000', width: '160px', textAlign: 'center', paddingTop: '5px' }}>
                                            Payer's Signature
                                        </div>
                                        <div style={{ borderTop: '1px solid #000', width: '160px', textAlign: 'center', paddingTop: '5px' }}>
                                            Authorized Signature
                                        </div>
                                    </div>
                                </div>
                            );
                        })()
                    )}
                </Modal>
            </div>
            <br />
            <br />
            <br />
        </>
    );
}
