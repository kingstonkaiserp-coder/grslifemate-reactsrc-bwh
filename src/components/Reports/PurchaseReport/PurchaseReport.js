import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, Link } from "react-router-dom";
import { Backdrop, TextField, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, CircularProgress } from '@mui/material';
import moment from 'moment';
import { PlusCircleOutlined, MinusCircleOutlined, SearchOutlined, DownloadOutlined } from '@ant-design/icons';
import * as XLSX from 'xlsx';
import axios from 'axios';
import { BASE_URL, NEW_WINDOW_BASE_URL } from "../../../App.js";
import { Input, Button, message, DatePicker, Select, Divider, Typography, Spin } from 'antd';
import { ImportExport } from '@mui/icons-material';

const { Option } = Select;
const { Text } = Typography;

export default function DenseTable() {
    const [spinning, setSpinning] = React.useState(false);
    const [messageApi, contextHolder] = message.useMessage();

    const [ReportFields, setReportFields] = useState({ FromDate: null, ToDate: null, ReportType: null });

    const [ReportData, setReportData] = useState([]);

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
            type: "PurchaseEntryReportDataLoad",
            FromDate: ReportFields.FromDate.format('YYYY-MM-DD'),
            ToDate: ReportFields.ToDate.format('YYYY-MM-DD'),
            ReportType: ReportFields.ReportType

        }

        axios.post(BASE_URL + '/PurchaseEntryApi', datas)
            .then(response => {
                setReportData(response.data.message);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    }

    const handlePOViewClick = (row) => {
        const url = `${NEW_WINDOW_BASE_URL}POReportView?ReportNo=${row.PONo}`;
        window.open(url, "_blank", "width=900,height=900," + "resizable=yes,scrollbars=yes");
    };

    const handlePViewClick = (row) => {
        const url = `${NEW_WINDOW_BASE_URL}PurchaseReportView?ReportNo=${row.PurchaseNo}`;
        window.open(url, "_blank", "width=900,height=900," + "resizable=yes,scrollbars=yes");
    };

    const handlePRViewClick = (row) => {
        const url = `${NEW_WINDOW_BASE_URL}PurchaseReturnReportView?ReportNo=${row.PurchaseNo}`;
        window.open(url, "_blank", "width=900,height=900," + "resizable=yes,scrollbars=yes");
    };

    const [searchText, setSearchText] = useState('');
    const filteredData = ReportData.filter(data => {
        const combinedText = [
            data.PurchaseNo,
            data.PurchaseFrom,
            data.TotalItems,
            data.Total,
        ].map(item => String(item || '')).join(' ').toLowerCase();

        return combinedText.includes(searchText.toLowerCase());
    });

    const handleExportToExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(ReportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "PurchaseReport");
        XLSX.writeFile(workbook, "PurchaseReport.xlsx");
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
                        <h6><b>Purchase Report</b></h6>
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
                                options={[
                                    { value: 'PurchaseOrder', label: 'Purchase Order Report' },
                                    { value: 'Purchase', label: 'Purchase Report' },
                                    { value: 'PurchaseReturn', label: 'Purchase Return Report' },
                                    // { value: 'All', label: 'Purchase & Expense Report' },
                                    // { value: 'StockTransfer', label: 'Stock Transfer Report' },
                                ]}
                            />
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
                                type="primary"
                                shape="round"
                                icon={<DownloadOutlined />}
                                size="small"
                                onClick={handleExportToExcel}
                            >
                                Export to Excel
                            </Button>
                        </div>
                    </div>
                )}
                <TableContainer component={Paper}>
                    <Table sx={{ minWidth: 650 }} size="small" aria-label="a dense table">
                        <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)', }}>
                            <TableRow>
                                <TableCell><b style={{ color: 'white' }}>S.No</b></TableCell>
                                {(ReportFields.ReportType === "Purchase" || ReportFields.ReportType === "PurchaseOrder") ? (
                                    <>
                                        <TableCell><b style={{ color: 'white' }}>Purchase No</b></TableCell>
                                        <TableCell><b style={{ color: 'white' }}>Purchase Date</b></TableCell>
                                    </>
                                ) : (
                                    <>
                                        <TableCell><b style={{ color: 'white' }}>Purchase Return No</b></TableCell>
                                        <TableCell><b style={{ color: 'white' }}>Purchase Return Date</b></TableCell>
                                    </>
                                )}
                                {ReportFields.ReportType === "PurchaseOrder" && (
                                    <>
                                        <TableCell><b style={{ color: 'white' }}>PO No</b></TableCell>
                                        <TableCell><b style={{ color: 'white' }}>PO Date</b></TableCell>
                                    </>
                                )}
                                <TableCell><b style={{ color: 'white' }}>Purchase From</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>Total Items</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>Total</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>View</b></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredData && filteredData.length > 0 ? (
                                filteredData.map((row, index) => (
                                    <TableRow
                                        key={index}
                                        sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                                    >
                                        <TableCell component="th" scope="row">{index + 1}</TableCell>
                                        <TableCell component="th" scope="row">{row.PurchaseNo || '-'}</TableCell>
                                        <TableCell component="th" scope="row">{row.PurchaseDate || '-'}</TableCell>
                                        {ReportFields.ReportType === "PurchaseOrder" && (
                                            <>
                                                <TableCell>{row.PONo || '-'}</TableCell>
                                                <TableCell>{row.PODate || '-'}</TableCell>
                                            </>
                                        )}
                                        <TableCell>{row.PurchaseFrom || '-  '}</TableCell>
                                        <TableCell align="right">{row.TotalItems}</TableCell>
                                        <TableCell align="right">
                                            {(row.Total || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}
                                        </TableCell>
                                        <TableCell align="right">
                                            {ReportFields.ReportType === "PurchaseOrder" && (
                                                <Link onClick={() => handlePOViewClick(row)} style={{ textDecoration: 'none' }}>
                                                    View Report
                                                </Link>
                                            )}
                                            {ReportFields.ReportType === "Purchase" && (
                                                <Link onClick={() => handlePViewClick(row)} style={{ textDecoration: 'none' }}>
                                                    View Report
                                                </Link>
                                            )}
                                            {ReportFields.ReportType === "PurchaseReturn" && (
                                                <Link onClick={() => handlePRViewClick(row)} style={{ textDecoration: 'none' }}>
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
            </div>
        </>
    );
}