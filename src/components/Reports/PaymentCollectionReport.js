import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, Link } from "react-router-dom";
import { Backdrop, TextField, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, CircularProgress, Chip } from '@mui/material';
import moment from 'moment';
import * as XLSX from 'xlsx';
import BackupIcon from '@mui/icons-material/Backup';


import axios from 'axios';
import { BASE_URL } from "../../App.js";
import { Input, Button, message, DatePicker, Select, Divider, Typography, Spin } from 'antd';


const { Text } = Typography;
const { Option } = Select;

export default function PaymentSettlementReport() {
    const [spinning, setSpinning] = React.useState(false);
    const [messageApi, contextHolder] = message.useMessage();

    const [ReportFields, setReportFields] = useState({ FromDate: null, ToDate: null, ReportType: null });
    const [HeaderTableData, setHeaderTableData] = useState([]);
    const [TrailerTableData, setTrailerTableData] = useState([]);
    const [OpeningBalance, setOpeningBalance] = useState([]);
    const [ClosingBalance, setClosingBalance] = useState([]);

    const AlertMsg = (type, msg, duration) => {
        messageApi.open({
            type: type,
            content: msg,
            duration: duration,
        });
    };

    const handleViewClick = () => {
        setSpinning(true);
        if (!ReportFields.FromDate || !ReportFields.ToDate || !ReportFields.ReportType) {
            messageApi.open({
                type: 'warning',
                content: 'Please fill in all fields.',
                duration: 2,
            });
            setSpinning(false);
            return;
        }

        const datas = {
            type: "PCReportView",
            FromDate: ReportFields.FromDate.format('YYYY-MM-DD'),
            ToDate: ReportFields.ToDate.format('YYYY-MM-DD'),
            ReportType: ReportFields.ReportType,
        }

        axios.post(BASE_URL + '/CommonApi', datas)
            .then(response => {
                setHeaderTableData(response.data.message.HeaderTable);
                setTrailerTableData(response.data.message.TrailerTable);
                setOpeningBalance(response.data.message.OpeningBalance);
                setClosingBalance(response.data.message.ClosingBalance);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    }

    const totalValues = TrailerTableData.reduce((acc, row) => {
        const factor = (row.PaymentModule === "PurchaseReturn" || row.PaymentModule === "Sales") ? 1 : -1;
        acc.BillAmount += (row.BillAmount || 0) * factor;
        acc.Cash += (row.Cash || 0) * factor;
        acc.Bank += (row.Bank || 0) * factor;
        acc.Cheque += (row.Cheque || 0) * factor;
        acc.Credit += (row.Credit || 0) * factor;
        acc.S_Cash += (row.S_Cash || 0) * factor;
        acc.S_Bank += (row.S_Bank || 0) * factor;
        return acc;
    }, { BillAmount: 0, Cash: 0, Bank: 0, Cheque: 0, Credit: 0, S_Cash: 0, S_Bank: 0 });

    const Headertotal = HeaderTableData.reduce((acc, row) => {
        acc.Cash += row.Cash || 0;
        acc.Bank += row.Bank || 0;
        acc.Cheque += row.Cheque || 0;
        acc.Credit += row.Credit || 0;
        return acc;
    }, { Cash: 0, Bank: 0, Cheque: 0, Credit: 0 });

    const TrailerExportToExcel = (openingBalance, tableData, closingBalance) => {
        let exportData = [];

        exportData.push([
            "S.No", "Bill No", "Bill Date", "Bill Amount",
            "Cash", "Bank", "Cheque", "Credit",
            // "Settlement Cash", "Settlement Bank"
        ]);

        if (openingBalance.length > 0) {
            exportData.push([
                "Opening Balance", "", "", "",
                openingBalance[0].Cash, openingBalance[0].Bank, openingBalance[0].Cheque,
                openingBalance[0].Credit
                // , openingBalance[0].S_Cash, openingBalance[0].S_Bank
            ]);
        }

        tableData.forEach((row, index) => {
            exportData.push([
                index + 1, row.BillNo, row.BillDate, row.BillAmount,
                row.Cash, row.Bank, row.Cheque, row.Credit,
                // row.S_Cash, row.S_Bank
            ]);
        });

        if (closingBalance.length > 0) {
            exportData.push([
                "Closing Balance", "", "", "",
                closingBalance[0].Cash, closingBalance[0].Bank, closingBalance[0].Cheque,
                closingBalance[0].Credit
                // , closingBalance[0].S_Cash, closingBalance[0].S_Bank
            ]);
        }

        let totalValues = tableData.reduce((acc, row) => {
            const factor = (row.PaymentModule === "PurchaseReturn" || row.PaymentModule === "Sales") ? 1 : -1;
            acc.BillAmount += (row.BillAmount || 0) * factor;
            acc.Cash += (row.Cash || 0) * factor;
            acc.Bank += (row.Bank || 0) * factor;
            acc.Cheque += (row.Cheque || 0) * factor;
            acc.Credit += (row.Credit || 0) * factor;
            // acc.S_Cash += (row.S_Cash || 0) * factor;
            // acc.S_Bank += (row.S_Bank || 0) * factor;
            return acc;
        }, { BillAmount: 0, Cash: 0, Bank: 0, Cheque: 0, Credit: 0 });
        // }, { BillAmount: 0, Cash: 0, Bank: 0, Cheque: 0, Credit: 0, S_Cash: 0, S_Bank: 0 });

        exportData.push([
            "Final Total", "", "", totalValues.BillAmount,
            totalValues.Cash, totalValues.Bank, totalValues.Cheque, totalValues.Credit,
            // totalValues.S_Cash, totalValues.S_Bank
        ]);

        const currentDate = new Date().toISOString().split('T')[0];
        const fileName = `DayWiseCollection_${currentDate}.xlsx`;
        const worksheet = XLSX.utils.aoa_to_sheet(exportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Day Wise Collection");
        XLSX.writeFile(workbook, fileName);
    };

    const HeaderExportToExcel = (HeaderTableData) => {
        let exportData = [];

        exportData.push([
            "S.No", "User", "Cash", "Bank", "Cheque", "Credit", "Total"
        ]);

        HeaderTableData.forEach((row, index) => {
            exportData.push([
                index + 1, row.CollectedBy, row.Cash, row.Bank, row.Cheque, row.Credit, (row.Cash + row.Bank + row.Cheque + row.Credit)
            ]);
        });

        let totalValues = HeaderTableData.reduce((acc, row) => {
            acc.Cash += row.Cash || 0;
            acc.Bank += row.Bank || 0;
            acc.Cheque += row.Cheque || 0;
            acc.Credit += row.Credit || 0;
            return acc;
        }, { Cash: 0, Bank: 0, Cheque: 0, Credit: 0 });

        exportData.push(["", "Final Total", totalValues.Cash, totalValues.Bank, totalValues.Cheque, totalValues.Credit, (totalValues.Cash + totalValues.Bank + totalValues.Cheque + totalValues.Credit)]);

        const currentDate = new Date().toISOString().split('T')[0];
        const fileName = `UserWiseCollection_${currentDate}.xlsx`;
        const worksheet = XLSX.utils.aoa_to_sheet(exportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "User Wise Collection");
        XLSX.writeFile(workbook, fileName);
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
                        <h6><b>Payment Collection Report</b></h6>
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
                            <Text style={{ fontSize: '16px', fontWeight: '500', color: '#333' }}>Report Type</Text>
                            <Select
                                style={{ width: '100%', }}
                                placeholder="Report Type"
                                showSearch
                                optionFilterProp="label"
                                value={ReportFields.ReportType}
                                onChange={(value) => setReportFields({ ...ReportFields, ReportType: value })}
                                onSearch={(value) => setReportFields({ ...ReportFields, ReportType: value })}
                                allowClear={true}
                            >
                                <Option value="DayWiseCollectionSales">Day Wise Collection-Sales</Option>
                                <Option value="DayWiseCollectionPurchase">Day Wise Collection-Purchase</Option>
                                {/* <Option value="AdvsanceAmount">Advance Amount History</Option> */}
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

                {HeaderTableData.length > 0 && (
                    <>
                        <Divider style={{ borderColor: '#1677ff', }}><b style={{ fontSize: '11px' }}>User Wise Collection Data</b></Divider>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div></div>
                            <div>
                                <Chip size="small" icon={<BackupIcon />} label="Export To Excel" color="success" onClick={() => HeaderExportToExcel(HeaderTableData)} />
                            </div>
                        </div>
                        <TableContainer component={Paper}>
                            <Table sx={{ minWidth: 650 }} size="small" aria-label="a dense table">
                                <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)' }}>
                                    <TableRow>
                                        <TableCell><b style={{ color: 'white' }}>S.No</b></TableCell>
                                        <TableCell align="right"><b style={{ color: 'white' }}>User</b></TableCell>
                                        <TableCell align="right"><b style={{ color: 'white' }}>Cash</b></TableCell>
                                        <TableCell align="right"><b style={{ color: 'white' }}>Bank</b></TableCell>
                                        <TableCell align="right"><b style={{ color: 'white' }}>Cheque</b></TableCell>
                                        <TableCell align="right"><b style={{ color: 'white' }}>Credit</b></TableCell>
                                        <TableCell align="right"><b style={{ color: 'white' }}>Total</b></TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {HeaderTableData && HeaderTableData.length > 0 ? (
                                        <>
                                            {HeaderTableData.map((row, index) => (
                                                <TableRow
                                                    key={index}
                                                    sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                                                >
                                                    <TableCell component="th" scope="row">{index + 1}</TableCell>
                                                    <TableCell align="right">{row.CollectedBy}</TableCell>
                                                    <TableCell align="right">{(row.Cash || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</TableCell>
                                                    <TableCell align="right">{(row.Bank || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</TableCell>
                                                    <TableCell align="right">{(row.Cheque || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</TableCell>
                                                    <TableCell align="right">{(row.Credit || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</TableCell>
                                                    <TableCell align="right">{(row.Cash + row.Bank + row.Cheque + row.Credit || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</TableCell>
                                                </TableRow>
                                            ))}
                                            <TableRow>
                                                <TableCell align="right" colspan={2}><b>Total</b></TableCell>
                                                <TableCell align="right"><b>{Headertotal.Cash.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</b></TableCell>
                                                <TableCell align="right"><b>{Headertotal.Bank.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</b></TableCell>
                                                <TableCell align="right"><b>{Headertotal.Cheque.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</b></TableCell>
                                                <TableCell align="right"><b>{Headertotal.Credit.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</b></TableCell>
                                                <TableCell align="right"><b>{(Headertotal.Cash + Headertotal.Bank + Headertotal.Cheque + Headertotal.Credit || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</b></TableCell>
                                            </TableRow>
                                        </>
                                    ) : (
                                        <TableRow sx={{ '&:last-child td, &:last-child th': { border: 0 } }} >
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
                        <br />
                    </>
                )}

                {(TrailerTableData.length > 0 || OpeningBalance.length > 0 || ClosingBalance.length > 0) && (
                    <>
                        <Divider style={{ borderColor: '#1677ff', }}><b style={{ fontSize: '11px' }}>Day Wise Collection Data</b></Divider>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div></div>
                            <div>
                                <Chip size="small" icon={<BackupIcon />} label="Export To Excel" color="success" onClick={() => TrailerExportToExcel(OpeningBalance, TrailerTableData, ClosingBalance)} />
                            </div>
                        </div>
                        <TableContainer component={Paper}>
                            <Table sx={{ minWidth: 650 }} size="small" aria-label="a dense table">
                                <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)' }}>
                                    <TableRow>
                                        <TableCell><b style={{ color: 'white' }}>S.No</b></TableCell>
                                        <TableCell><b style={{ color: 'white' }}>Bill No</b></TableCell>
                                        <TableCell><b style={{ color: 'white' }}>Bill Date</b></TableCell>
                                        <TableCell align="right"><b style={{ color: 'white' }}>Bill Amount</b></TableCell>
                                        <TableCell align="right"><b style={{ color: 'white' }}>Cash</b></TableCell>
                                        <TableCell align="right"><b style={{ color: 'white' }}>Bank</b></TableCell>
                                        <TableCell align="right"><b style={{ color: 'white' }}>Cheque</b></TableCell>
                                        <TableCell align="right"><b style={{ color: 'white' }}>Credit</b></TableCell>
                                        {/* <TableCell align="right"><b style={{ color: 'white' }}>Settlement<br />Cash</b></TableCell>
                                        <TableCell align="right"><b style={{ color: 'white' }}>Settlement<br />Bank</b></TableCell> */}
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {TrailerTableData && TrailerTableData.length > 0 ? (
                                        <>
                                            {OpeningBalance && OpeningBalance.length > 0 && (
                                                <TableRow>
                                                    <TableCell colSpan={4} align="center"><b>Opening Balance</b></TableCell>
                                                    <TableCell align="right">
                                                        <span className="text-primary">{(OpeningBalance[0].Cash || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</span>
                                                    </TableCell>
                                                    <TableCell align="right">
                                                        <span className="text-primary">{(OpeningBalance[0].Bank || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</span>
                                                    </TableCell>
                                                    <TableCell align="right">
                                                        <span className="text-primary">{(OpeningBalance[0].Cheque || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</span>
                                                    </TableCell>
                                                    <TableCell align="right">
                                                        <span className="text-primary">{(OpeningBalance[0].Credit || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</span>
                                                    </TableCell>
                                                    {/* <TableCell align="right">
                                                        <span className="text-primary">{(OpeningBalance[0].S_Cash || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</span>
                                                    </TableCell>
                                                    <TableCell align="right">
                                                        <span className="text-primary">{(OpeningBalance[0].S_Bank || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</span>
                                                    </TableCell> */}
                                                </TableRow>
                                            )}
                                            {TrailerTableData.map((row, index) => (
                                                <TableRow
                                                    key={index}
                                                    sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                                                >
                                                    <TableCell component="th" scope="row"><span>{index + 1}</span></TableCell>
                                                    <TableCell><span>{row.BillNo}</span></TableCell>
                                                    <TableCell><span>{row.BillDate}</span></TableCell>
                                                    <TableCell align="right">
                                                        <span className={row.PaymentModule === "PurchaseReturn" || row.PaymentModule === "Sales" ? "text-success" : "text-danger"}>{(row.BillAmount || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</span>
                                                    </TableCell>
                                                    <TableCell align="right">
                                                        <span className={row.PaymentModule === "PurchaseReturn" || row.PaymentModule === "Sales" ? "text-success" : "text-danger"}>{(row.Cash || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</span>
                                                    </TableCell>
                                                    <TableCell align="right">
                                                        <span className={row.PaymentModule === "PurchaseReturn" || row.PaymentModule === "Sales" ? "text-success" : "text-danger"}>{(row.Bank || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</span>
                                                    </TableCell>
                                                    <TableCell align="right">
                                                        <span className={row.PaymentModule === "PurchaseReturn" || row.PaymentModule === "Sales" ? "text-success" : "text-danger"}>{(row.Cheque || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</span>
                                                    </TableCell>
                                                    <TableCell align="right">
                                                        <span className={row.PaymentModule === "PurchaseReturn" || row.PaymentModule === "Sales" ? "text-success" : "text-danger"}>{(row.Credit || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</span>
                                                    </TableCell>
                                                    {/* <TableCell align="right">
                                                        <span className={row.PaymentModule === "PurchaseReturn" || row.PaymentModule === "Sales" ? "text-success" : "text-danger"}>{(row.S_Cash || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</span>
                                                    </TableCell>
                                                    <TableCell align="right">
                                                        <span className={row.PaymentModule === "PurchaseReturn" || row.PaymentModule === "Sales" ? "text-success" : "text-danger"}>{(row.S_Bank || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</span>
                                                    </TableCell> */}
                                                </TableRow>
                                            ))}
                                            {ClosingBalance && ClosingBalance.length > 0 && (
                                                <TableRow>
                                                    <TableCell colSpan={4} align="center"><b>Closing Balance</b></TableCell>
                                                    <TableCell align="right">
                                                        <span className="text-primary">{(ClosingBalance[0].Cash || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</span>
                                                    </TableCell>
                                                    <TableCell align="right">
                                                        <span className="text-primary">{(ClosingBalance[0].Bank || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</span>
                                                    </TableCell>
                                                    <TableCell align="right">
                                                        <span className="text-primary">{(ClosingBalance[0].Cheque || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</span>
                                                    </TableCell>
                                                    <TableCell align="right">
                                                        <span className="text-primary">{(ClosingBalance[0].Credit || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</span>
                                                    </TableCell>
                                                    {/* <TableCell align="right">
                                                        <span className="text-primary">{(ClosingBalance[0].S_Cash || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</span>
                                                    </TableCell>
                                                    <TableCell align="right">
                                                        <span className="text-primary">{(ClosingBalance[0].S_Bank || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</span>
                                                    </TableCell> */}
                                                </TableRow>
                                            )}
                                            <TableRow>
                                                <TableCell colSpan={3} align="center"><b>Final Total</b></TableCell>
                                                <TableCell align="right">{totalValues.BillAmount.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</TableCell>
                                                <TableCell align="right">{totalValues.Cash.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</TableCell>
                                                <TableCell align="right">{totalValues.Bank.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</TableCell>
                                                <TableCell align="right">{totalValues.Cheque.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</TableCell>
                                                <TableCell align="right">{totalValues.Credit.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</TableCell>
                                                {/* <TableCell align="right">{totalValues.S_Cash.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</TableCell>
                                                <TableCell align="right">{totalValues.S_Bank.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</TableCell> */}
                                            </TableRow>
                                        </>
                                    ) : (
                                        <TableRow sx={{ '&:last-child td, &:last-child th': { border: 0 } }} >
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
                    </>
                )}
            </div>
        </>
    );
}