import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, Link } from "react-router-dom";
import { Backdrop, TextField, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, CircularProgress } from '@mui/material';
import moment from 'moment';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

import axios from 'axios';
import { BASE_URL, NEW_WINDOW_BASE_URL } from "../../../App.js";
import { Input, Button, message, DatePicker, Select, Divider, Typography, Spin } from 'antd';
import { PlusCircleOutlined, MinusCircleOutlined, SearchOutlined, DownloadOutlined } from '@ant-design/icons';

const { Text } = Typography;
const { Option } = Select;
export default function DenseTable() {
    const [spinning, setSpinning] = React.useState(false);
    const [messageApi, contextHolder] = message.useMessage();

    const [ReportFields, setReportFields] = useState({ FromDate: null, ToDate: null, MobileNo: null });
    const [ReportData, setReportData] = useState([]);
    const [ReportCommonData, setReportCommonData] = useState([]);

    useEffect(() => {
        MobileNoLoad();
    }, []);

    const MobileNoLoad = () => {
        setSpinning(true);

        const datas = {
            type: "MobileNoWiseSalesDataLoad",
        }

        axios.post(BASE_URL + '/CommonApi', datas)
            .then(response => {
                setReportCommonData(response.data.message);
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

    const handleViewClick = () => {
        setSpinning(true);

        if (!ReportFields.FromDate || !ReportFields.ToDate || !ReportFields.MobileNo) {
            messageApi.open({
                type: 'warning',
                content: 'Please fill in all fields.',
                duration: 2,
            });
            setSpinning(false);
            return;
        }

        const datas = {
            type: "SalesReportDataLoad",
            FromDate: ReportFields.FromDate.format('YYYY-MM-DD'),
            ToDate: ReportFields.ToDate.format('YYYY-MM-DD'),
            MobileNo: ReportFields.MobileNo,
            ReportType: "MobileNowiseReport",

        }

        axios.post(BASE_URL + '/SalesEntryApi', datas)
            .then(response => {
                setReportData(response.data.message);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    }

    const handleClick = (row) => {
        const url = `${NEW_WINDOW_BASE_URL}SalesReportView?ReportNo=${row.SalesNo}`;
        // window.open(url, '_blank', 'noopener,noreferrer');
        window.open(url, "_blank", "width=900,height=900," + "resizable=yes,scrollbars=yes");
    };

    const handleClick2 = (row) => {
        const url = `${NEW_WINDOW_BASE_URL}SalesReturnReportView?ReportNo=${row.SalesNo}`;
        // window.open(url, '_blank', 'noopener,noreferrer');
        window.open(url, "_blank", "width=900,height=900," + "resizable=yes,scrollbars=yes");
    };

    const exportToExcel = () => {
        const ws = XLSX.utils.json_to_sheet(ReportData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, ReportFields.MobileNo);
        XLSX.writeFile(wb, ReportFields.FromDate.format('DD_MM') + '_TO_' + ReportFields.ToDate.format('DD_MM') + ReportFields.MobileNo + "_Report.xlsx");
    };

    const [searchText, setSearchText] = useState('');
    const filteredData = ReportData.filter(data => {
        const combinedText = [
            data.PurchaseNo,
            data.PurchaseDate,
            data.Created_On,
            data.Created_By,
        ].map(item => String(item || '')).join(' ').toLowerCase();

        return combinedText.includes(searchText.toLowerCase());
    });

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
                        <h6><b>Mobile Number Wise Sales Report</b></h6>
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
                                value={ReportFields.MobileNo}
                                onChange={(value) => setReportFields({ ...ReportFields, MobileNo: value })}
                                onSearch={(value) => setReportFields({ ...ReportFields, MobileNo: value })}
                                allowClear={true}
                            >
                                {ReportCommonData && ReportCommonData.length > 0 ? (
                                    ReportCommonData.map((row) => (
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
                {ReportData && ReportData.length > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                        <div>
                            <Input
                                placeholder="Enter text to search"
                                prefix={<SearchOutlined />}
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                                style={{ width: '300px' }}
                                allowClear
                            />
                        </div>
                        <div>
                            <Button
                                style={{ backgroundColor: 'green', color: 'white' }}
                                onClick={exportToExcel}
                                size="small"
                            >
                                Export to Excel
                            </Button>
                        </div>
                    </div>
                )}
                {ReportData && ReportData.length > 0 && (
                    <TableContainer component={Paper}>
                        <Table sx={{ minWidth: 650 }} size="small" aria-label="a dense table">
                            <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)', }}>
                                <TableRow>
                                    <TableCell><b style={{ color: 'white' }}>S.No</b></TableCell>
                                    <TableCell><b style={{ color: 'white' }}>Sales Date</b></TableCell>
                                    <TableCell><b style={{ color: 'white' }}>Sales No</b></TableCell>
                                    <TableCell align="right"><b style={{ color: 'white' }}>Sales To</b></TableCell>
                                    <TableCell align="right"><b style={{ color: 'white' }}>Bill Type</b></TableCell>
                                    <TableCell align="right"><b style={{ color: 'white' }}>Payment Type</b></TableCell>
                                    <TableCell align="right"><b style={{ color: 'white' }}>Total Items</b></TableCell>
                                    <TableCell align="right"><b style={{ color: 'white' }}>Total</b></TableCell>
                                    <TableCell align="right"><b style={{ color: 'white' }}>View</b></TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {ReportData && ReportData.length > 0 ? (
                                    ReportData.map((row, index) => (
                                        <TableRow
                                            key={index}
                                            sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                                        >
                                            <TableCell component="th" scope="row">{index + 1}</TableCell>
                                            <TableCell component="th" scope="row">{row.SalesDate}</TableCell>
                                            <TableCell component="th" scope="row">{row.SalesNo}</TableCell>
                                            <TableCell align="right">{row.SalesTo}</TableCell>
                                            <TableCell align="right">{(row.BillType || '-')}</TableCell>
                                            <TableCell align="right">{(row.PaymentType || '-')}</TableCell>
                                            <TableCell align="right">{(row.TotalItems || '-')}</TableCell>
                                            <TableCell align="right">
                                                {(row.Total || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}
                                            </TableCell>
                                            <TableCell align="right">

                                                {ReportFields.MobileNo === "SalesReturn" ? (
                                                    <Link onClick={() => handleClick2(row)} style={{ textDecoration: 'none' }}>
                                                        View Report
                                                    </Link>
                                                ) : (
                                                    <Link onClick={() => handleClick(row)} style={{ textDecoration: 'none' }}>
                                                        View Report
                                                    </Link>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow sx={{ '&:last-child td, &:last-child th': { border: 0 } }} >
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
                )}
            </div >
        </>
    );
}