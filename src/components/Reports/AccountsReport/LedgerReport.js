import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, Link } from "react-router-dom";
import { Backdrop, TextField, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, CircularProgress } from '@mui/material';
import moment from 'moment';
import * as XLSX from 'xlsx';

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

import axios from 'axios';
import { BASE_URL } from "../../../App.js";
import { Input, Button, message, DatePicker, Select, Divider, Typography, Spin } from 'antd';

const { Text } = Typography;
const { Option } = Select;

export default function Report() {
    const [spinning, setSpinning] = React.useState(false);
    const [messageApi, contextHolder] = message.useMessage();

    const [ReportFields, setReportFields] = useState({ FromDate: null, ToDate: null, Ledger: null });
    const [LedgerList, setLedgerList] = useState([]);
    const [ReportData, setReportData] = useState([]);
    const [ReportTableHead, setReportTableHead] = useState([]);
    const [ReportTableBody, setReportTableBody] = useState([]);
    const [ReportTableRightAlignColumns, setReportTableRightAlignColumns] = useState([]);
    const [CompanyDetails, setCompanyDetails] = useState([]);

    const AlertMsg = (type, msg, duration) => {
        messageApi.open({
            type: type,
            content: msg,
            duration: duration,
        });
    };

    useEffect(() => {
        LedgerListLoad();
    }, []);

    const LedgerListLoad = () => {
        setSpinning(true);

        const datas = {
            type: "LedgerListLoad",
        }

        axios.post(BASE_URL + '/CommonApi', datas)
            .then(response => {
                setLedgerList(response.data.message);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    }

    const handleViewClick = () => {
        setSpinning(true);

        if (!ReportFields.FromDate || !ReportFields.ToDate || !ReportFields.Ledger) {
            messageApi.open({
                type: 'warning',
                content: 'Please fill in all fields.',
                duration: 2,
            });
            setSpinning(false);
            return;
        }

        const datas = {
            type: "LedgerReportView",
            Ledger: ReportFields.Ledger,
            FromDate: ReportFields.FromDate.format('YYYY-MM-DD'),
            ToDate: ReportFields.ToDate.format('YYYY-MM-DD'),
        }

        axios.post(BASE_URL + '/CommonApi', datas)
            .then(response => {
                // setReportData(response.data.message);
                setCompanyDetails(response.data.message.CompanyDetails[0]);
                setReportTableHead(response.data.message.table_head);
                setReportTableBody(response.data.message.table_body);
                setReportTableRightAlignColumns(response.data.message.Right_Align);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    }

    const exportToExcel = () => {
        const ws = XLSX.utils.json_to_sheet(ReportTableBody);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, ReportFields.Ledger);
        XLSX.writeFile(wb, ReportFields.FromDate.format('DD_MM') + '_TO_' + ReportFields.ToDate.format('DD_MM') + "LedgerReport.xlsx");
    };

    const exportToPDF = () => {
        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.getWidth();
        const centerText = (text, y) => {
            const textWidth = doc.getTextWidth(text);
            const x = (pageWidth - textWidth) / 2;
            doc.text(text, x, y);
        };
        doc.setFont("helvetica", "normal");
        doc.setFontSize(16);
        centerText(CompanyDetails.Company_Name || '-', 10);

        doc.setFontSize(10);
        centerText(`${CompanyDetails.Address}`.trim() || '-', 15);
        centerText(`GSTIN: ${CompanyDetails.GST_No || '-'}`, 20);

        const selectedLedger = LedgerList.find(item => item.Value === ReportFields.Ledger);
        const ledgerName = selectedLedger ? selectedLedger.Label : 'Ledger';
        centerText(ledgerName + " Ledger Report", 30);

        const columnStyles = {};
        ReportTableRightAlignColumns.forEach((colIndex) => {
            columnStyles[colIndex] = { halign: 'right' };
        });

        autoTable(doc, {
            head: [ReportTableHead],
            body: ReportTableBody.map(row => Object.values(row)),
            styles: { fontSize: 8, cellPadding: 1 },
            columnStyles: columnStyles,
            margin: { top: 35, left: 5, right: 5 },
        });

        doc.save(ReportFields.FromDate.format('DD_MM') + '_TO_' + ReportFields.ToDate.format('DD_MM') + "LedgerReport.pdf");
    };

    const handleDateRangeChange = (value) => {
        const today = moment();
        let fromDate, toDate;

        switch (value) {
            case 'Today':
                fromDate = today;
                toDate = today;
                break;
            case 'This Week':
                fromDate = moment().startOf('week');
                toDate = moment().endOf('week');
                break;
            case 'This Month':
                fromDate = moment().startOf('month');
                toDate = moment().endOf('month');
                break;
            case 'This Year':
                fromDate = moment().startOf('year');
                toDate = moment().endOf('year');
                break;
            case 'Custom':
                fromDate = null;
                toDate = null;
                break;
            default:
                break;
        }

        setReportFields({ ...ReportFields, DateRange: value, FromDate: fromDate, ToDate: toDate, });
    }


    return (
        <>
            {contextHolder}
            <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={spinning} >
                <CircularProgress color="inherit" />
            </Backdrop>
            <div className='m-4'>
                <Divider style={{ borderColor: '#1677ff' }}>
                    <b style={{ fontSize: '12px' }}>
                        <h6><b>Accounts Ledger Report</b></h6>
                    </b>
                </Divider>
                <div style={{ padding: '20px', border: '2px solid #ccc', borderRadius: '30px' }}>
                    <div className='row'>
                        {/* <div className='col-md-4' style={{ padding: '10px' }}>
                            <Text style={{ fontSize: '16px', fontWeight: '500', color: '#333' }}>From Date</Text>
                            <DatePicker
                                style={{ width: '100%', }}
                                placeholder="From Date"
                                value={ReportFields.FromDate}
                                onChange={(date) => setReportFields({ ...ReportFields, FromDate: date })}
                                allowClear={true}
                            />
                        </div>
                        <div className='col-md-4' style={{ padding: '10px' }}>
                            <Text style={{ fontSize: '16px', fontWeight: '500', color: '#333' }}>To Date</Text>
                            <DatePicker
                                style={{ width: '100%', }}
                                placeholder="To Date"
                                value={ReportFields.ToDate}
                                onChange={(date) => setReportFields({ ...ReportFields, ToDate: date })}
                                allowClear={true}
                            />
                        </div> */}
                        <div className='col-md-4' style={{ padding: '10px' }}>
                            <Text style={{ fontSize: '16px', fontWeight: '500', color: '#333' }}>Date Range</Text>
                            <Select
                                style={{ width: '100%' }}
                                placeholder="Select Date Range"
                                value={ReportFields.DateRange}
                                onChange={handleDateRangeChange}
                            >
                                <Option value="Today">Today</Option>
                                <Option value="This Week">This Week</Option>
                                <Option value="This Month">This Month</Option>
                                <Option value="This Year">This Year</Option>
                                <Option value="Custom">Custom</Option>
                            </Select>
                        </div>
                        {ReportFields.DateRange === 'Custom' && (
                            <>
                                <div className='col-md-4' style={{ padding: '10px' }}>
                                    <div className='row'>
                                        <div className='col-md-6'>
                                            <Text style={{ fontSize: '16px', fontWeight: '500', color: '#333' }}>From Date</Text>
                                            <DatePicker
                                                style={{ width: '100%' }}
                                                placeholder="From Date"
                                                value={ReportFields.FromDate}
                                                onChange={(date) => setReportFields({ ...ReportFields, FromDate: date })}
                                                allowClear
                                            />
                                        </div>
                                        <div className='col-md-6'>
                                            <Text style={{ fontSize: '16px', fontWeight: '500', color: '#333' }}>To Date</Text>
                                            <DatePicker
                                                style={{ width: '100%' }}
                                                placeholder="To Date"
                                                value={ReportFields.ToDate}
                                                onChange={(date) => setReportFields({ ...ReportFields, ToDate: date })}
                                                allowClear
                                            />
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}
                        <div className='col-md-4' style={{ padding: '10px' }}>
                            <Text style={{ fontSize: '16px', fontWeight: '500', color: '#333' }}>Select Ledger</Text>
                            <Select
                                style={{ width: '100%', }}
                                placeholder="Ledger"
                                showSearch
                                optionFilterProp="label"
                                value={ReportFields.Ledger}
                                onChange={(value) => setReportFields({ ...ReportFields, Ledger: value })}
                                allowClear={true}
                            >
                                {LedgerList && LedgerList.length > 0 ? (
                                    LedgerList.map((row) => (
                                        <Option key={row.Value} value={row.Value} label={row.Label}>
                                            {row.Label}
                                        </Option>
                                    ))
                                ) : null}
                            </Select>
                        </div>
                        <div className='col-md-12' style={{ padding: '10px' }}>
                            <Button
                                type="primary"
                                block
                                onClick={handleViewClick}
                                style={{
                                    fontWeight: 'bold',
                                    fontSize: '16px',
                                    borderRadius: '8px',
                                    padding: '12px',
                                    backgroundColor: '#1976d2',
                                    borderColor: '#1976d2',
                                    transition: 'all 0.3s ease',
                                }}
                                onMouseEnter={(e) => e.target.style.backgroundColor = '#1976d2'}
                                onMouseLeave={(e) => e.target.style.backgroundColor = '#1976d2'}
                            >
                                <b>View</b>
                            </Button>
                        </div>
                    </div>
                </div>
                <Divider style={{ borderColor: '#1677ff', }} />

                {ReportTableBody && ReportTableBody.length > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div></div>
                        <div>
                            <Button
                                style={{ backgroundColor: 'green', color: 'white' }}
                                onClick={exportToExcel}
                                size="small"
                            >
                                Export to Excel
                            </Button>
                            &emsp;
                            <Button
                                style={{ backgroundColor: 'red', color: 'white' }}
                                onClick={exportToPDF}
                                size="small"
                            >
                                Download PDF
                            </Button>
                        </div>
                    </div>
                )}

                <TableContainer component={Paper}>
                    <Table size="small" aria-label="a dense table">
                        <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)' }}>
                            <TableRow>
                                {ReportTableHead && ReportTableHead.map((RD, cellIndex) => (
                                    <TableCell key={RD} align={ReportTableRightAlignColumns.includes(cellIndex) ? "right" : "center"}>
                                        <b style={{ color: 'white' }}>{RD}</b>
                                    </TableCell>
                                ))}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {ReportTableBody && ReportTableBody.length > 0 ? (
                                (ReportTableBody && ReportTableBody.map((row, rowIndex) => (
                                    <TableRow key={rowIndex}>
                                        {Object.keys(row).map((key, cellIndex) => (
                                            <TableCell key={cellIndex} align={ReportTableRightAlignColumns.includes(cellIndex) ? "right" : "center"}>
                                                {row[key]}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                )))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={ReportTableHead.length}>
                                        <center>
                                            <b className="text-danger">No Data Found!!</b>
                                        </center>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </div>
        </>
    );
}