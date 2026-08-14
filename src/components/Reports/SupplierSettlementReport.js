import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, Link } from "react-router-dom";
import { Backdrop, TextField, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, CircularProgress } from '@mui/material';
import moment from 'moment';

import axios from 'axios';
import { BASE_URL } from "../../App.js";
import { Input, Button, message, DatePicker, Select, Divider, Typography, Spin } from 'antd';


const { Text } = Typography;
const { Option } = Select;

export default function SupplierSettlementReport() {
    const [spinning, setSpinning] = React.useState(false);
    const [messageApi, contextHolder] = message.useMessage();

    const [ReportFields, setReportFields] = useState({ FromDate: null, ToDate: null, Supplier: null });
    const [SupplierList, setSupplierList] = useState([]);
    const [Headers, setHeaders] = useState([]);
    const [ReportData, setReportData] = useState([]);
    const [AdvanceReceivedDetails, setAdvanceReceivedDetails] = useState([]);

    const AlertMsg = (type, msg, duration) => {
        messageApi.open({
            type: type,
            content: msg,
            duration: duration,
        });
    };

    useEffect(() => {
        SupplierListLoad();
    }, []);

    const SupplierListLoad = (Value) => {
        setSpinning(true);
        const data = { type: "SupplierList", ItemType: Value }

        axios.post(BASE_URL + '/CommonApi', data)
            .then(response => {
                setSupplierList(response.data.message);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    };

    const handleViewClick = () => {
        setSpinning(true);

        if (!ReportFields.FromDate || !ReportFields.ToDate || !ReportFields.Supplier) {
            messageApi.open({
                type: 'warning',
                content: 'Please fill in all fields.',
                duration: 2,
            });
            setSpinning(false);
            return;
        }

        const datas = {
            type: "SSReportView",
            FromDate: ReportFields.FromDate.format('YYYY-MM-DD'),
            ToDate: ReportFields.ToDate.format('YYYY-MM-DD'),
            Supplier: ReportFields.Supplier,
        }

        axios.post(BASE_URL + '/CommonApi', datas)
            .then(response => {
                setHeaders(response.data.message.SupplierDetails[0]);
                setReportData(response.data.message.TableData);
                setAdvanceReceivedDetails(response.data.message.AdvanceDetails);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    }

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
                        <h6><b>Supplier Settlement Report</b></h6>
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
                            <Text style={{ fontSize: '16px', fontWeight: '500', color: '#333' }}>Supplier</Text>
                            <Select
                                style={{ width: '100%', }}
                                placeholder="Supplier"
                                showSearch
                                optionFilterProp="label"
                                value={ReportFields.Supplier}
                                onChange={(value) => setReportFields({ ...ReportFields, Supplier: value })}
                                allowClear={true}
                            >
                                {/* <Option value="All">All</Option> */}
                                {SupplierList && SupplierList.length > 0 ? (
                                    SupplierList.map((row) => (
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

                <div className="row">
                    <div className='col-md-4 mb-3'>
                        <Text style={{ fontSize: '14px', color: '#333' }}>Total Bill Amount</Text>
                        <Input
                            placeholder='Total Amount'
                            value={(Headers.Amount || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}
                            disabled
                        />
                    </div>
                    <div className='col-md-4 mb-3'>
                        <Text style={{ fontSize: '14px', color: '#333' }}>Received Amount</Text>
                        <Input
                            placeholder='Received Amount'
                            value={(Headers.ReceivedAmount || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}
                            disabled
                        />
                    </div>
                    <div className='col-md-4 mb-3'>
                        <Text style={{ fontSize: '14px', color: '#333' }}>Balance Amount</Text>
                        <Input
                            placeholder='Balance Amount'
                            value={(Headers.BalanceAmount || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}
                            disabled
                        />
                    </div>
                    <div className='col-md-4 mb-3'>
                        <Text style={{ fontSize: '14px', color: '#333' }}>Total Advance Amount</Text>
                        <Input
                            placeholder='Total Advance Amount'
                            value={(Headers.TotalAdvance || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}
                            disabled
                        />
                    </div>
                    <div className='col-md-4 mb-3'>
                        <Text style={{ fontSize: '14px', color: '#333' }}>Used Advance Amount</Text>
                        <Input
                            placeholder='Used Advance Amount'
                            value={(Headers.UsedAdvance || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}
                            disabled
                        />
                    </div>
                    <div className='col-md-4 mb-3'>
                        <Text style={{ fontSize: '14px', color: '#333' }}>Pending Advance Amount</Text>
                        <Input
                            placeholder='Pending Advance Amount'
                            value={(Headers.PendingAdvance || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}
                            disabled
                        />
                    </div>
                </div>
                <Divider style={{ borderColor: '#1677ff', }}><b style={{ fontSize: '11px' }}>Advance Collection Details</b></Divider>
                <TableContainer component={Paper}>
                    <Table sx={{ minWidth: 650 }} size="small" aria-label="a dense table">
                        <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)' }}>
                            <TableRow>
                                <TableCell><b style={{ color: 'white' }}>S.No</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Received Date</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>Received Amount</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>Balanced Amount</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>Mood Of Payment</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>Cheque No</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>Cheque Date</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>NEFT</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>UPI</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>Transaction ID</b></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {AdvanceReceivedDetails && AdvanceReceivedDetails.length > 0 ? (
                                <>
                                    {AdvanceReceivedDetails.map((row, index) => (
                                        <TableRow
                                            key={index}
                                            sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                                        >
                                            <TableCell component="th" scope="row">{index + 1}</TableCell>
                                            <TableCell>{row.ReceivedDate}</TableCell>
                                            <TableCell align="right">{(row.ReceivedAmount || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</TableCell>
                                            <TableCell align="right">{(row.BalanceAmount || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</TableCell>
                                            <TableCell align="right">{row.ModeOfPayment}</TableCell>
                                            <TableCell align="right">{row.ChequeNo || '-'}</TableCell>
                                            <TableCell align="right">{row.ChequeDate || '-'}</TableCell>
                                            <TableCell align="right">{row.NEFT || '-'}</TableCell>
                                            <TableCell align="right">{row.UPI || '-'}</TableCell>
                                            <TableCell align="right">{row.TransactionID}</TableCell>
                                        </TableRow>
                                    ))}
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

                <Divider style={{ borderColor: '#1677ff', }}><b style={{ fontSize: '11px' }}>Advance Used Details</b></Divider>
                <TableContainer component={Paper}>
                    <Table sx={{ minWidth: 650 }} size="small" aria-label="a dense table">
                        <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)' }}>
                            <TableRow>
                                <TableCell><b style={{ color: 'white' }}>S.No</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Supplier</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>BillNo</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>Bill Date</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>Bill Amount</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>Paid Amount</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>Pending Amount</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>Used Advance</b></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {ReportData && ReportData.length > 0 ? (
                                <>
                                    {ReportData.map((row, index) => (
                                        <TableRow
                                            key={index}
                                            sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                                        >
                                            <TableCell component="th" scope="row">{index + 1}</TableCell>
                                            <TableCell>{row.Party}</TableCell>
                                            <TableCell align="right">{row.BillNo}</TableCell>
                                            <TableCell align="right">{row.SettlementDate}</TableCell>
                                            <TableCell align="right">{row.BillTotal.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</TableCell>
                                            <TableCell align="right"><b className='text-success'>{(row.BillPaidAmount || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</b></TableCell>
                                            <TableCell align="right"><b className='text-danger'>{(row.BillBalanceAmount || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</b></TableCell>
                                            <TableCell align="right"><b className="text-primary">{row.UsedAdvance.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</b></TableCell>
                                        </TableRow>
                                    ))}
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
            </div>
            <br />
            <br />
        </>
    );
}