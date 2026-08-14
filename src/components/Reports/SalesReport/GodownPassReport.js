import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from "react-router-dom";
import { Backdrop, TextField, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, CircularProgress } from '@mui/material';
import moment from 'moment';
import axios from 'axios';
import { BASE_URL, NEW_WINDOW_BASE_URL } from "../../../App.js";
import GodownPassCreate from "../../Sales/GodownPassCreate";
import { PlusCircleOutlined, MinusCircleOutlined, SearchOutlined, DownloadOutlined } from '@ant-design/icons';
import * as XLSX from 'xlsx';

import { Button, message, DatePicker, Select, Divider, Typography, Input } from 'antd';

const { Option } = Select;
const { Text } = Typography;

export default function DenseTable() {
    const [spinning, setSpinning] = useState(false);
    const [messageApi, contextHolder] = message.useMessage();

    const [ReportFields, setReportFields] = useState({ FromDate: null, ToDate: null, ReportType: null });
    const [ReportData, setReportData] = useState([]);

    const [isModalGPassOpen, setIsModalGPassOpen] = useState(false);
    const [GPassBillNo, setGPassBillNo] = useState(0);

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
            type: "GodownPassReportDataLoad",
            FromDate: ReportFields.FromDate.format('YYYY-MM-DD'),
            ToDate: ReportFields.ToDate.format('YYYY-MM-DD'),
            ReportType: ReportFields.ReportType
        };

        axios.post(BASE_URL + '/SalesEntryApi', datas)
            .then(response => {
                setReportData(response.data.message);
            })
            .catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            })
            .finally(() => {
                setSpinning(false);
            });
    };

    const handleClick = (row) => {
        const url = `${NEW_WINDOW_BASE_URL}SalesReportView?ReportNo=${row.SalesNo}`;
        // window.open(url, '_blank', 'noopener,noreferrer');
        window.open(url, "_blank", "width=900,height=900," + "resizable=yes,scrollbars=yes");
    };

    const handleGDPassClick = (row) => {
        // const url = `${NEW_WINDOW_BASE_URL}SalesReportView?ReportNo=${row.SalesNo}`;
        setIsModalGPassOpen(true);
        setGPassBillNo(row.SalesNo);
    };

    const handleExportToExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(ReportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "GodownPassReport");
        XLSX.writeFile(workbook, "GodownPassReport.xlsx");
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
            <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={spinning}>
                <CircularProgress color="inherit" />
            </Backdrop>

            <div className='m-4'>
                <Divider style={{ borderColor: '#1677ff' }}>
                    <h6><b>Godown Pass Report</b></h6>
                </Divider>

                <div style={{ padding: '20px', border: '2px solid #ccc', borderRadius: '30px' }}>
                    <div className='row'>
                        {/* <div className='col-md-4' style={{ padding: '10px' }}>
                            <Text>From Date</Text>
                            <DatePicker
                                style={{ width: '100%' }}
                                placeholder="From Date"
                                value={ReportFields.FromDate}
                                onChange={(date) => setReportFields({ ...ReportFields, FromDate: date })}
                                allowClear
                            />
                        </div>
                        <div className='col-md-4' style={{ padding: '10px' }}>
                            <Text>To Date</Text>
                            <DatePicker
                                style={{ width: '100%' }}
                                placeholder="To Date"
                                value={ReportFields.ToDate}
                                onChange={(date) => setReportFields({ ...ReportFields, ToDate: date })}
                                allowClear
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
                            <Text>Report Type</Text>
                            <Select
                                style={{ width: '100%' }}
                                placeholder="Report Type"
                                showSearch
                                optionFilterProp="label"
                                value={ReportFields.ReportType}
                                onChange={(value) => setReportFields({ ...ReportFields, ReportType: value })}
                                allowClear
                                options={[{ value: 'GodownPass', label: 'Godown Pass Report' }]}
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
                                }}
                            >
                                <b>View</b>
                            </Button>
                        </div>
                    </div>
                </div>
                <Divider style={{ borderColor: '#1677ff' }} />
                {ReportData && ReportData.length > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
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

                {filteredData && filteredData.length > 0 && (
                    <TableContainer component={Paper}>
                        <Table sx={{ minWidth: 650 }} size="small">
                            <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)' }}>
                                <TableRow>
                                    <TableCell><b style={{ color: 'white' }}>S.No</b></TableCell>
                                    <TableCell><b style={{ color: 'white' }}>GodownPassNo</b></TableCell>
                                    <TableCell><b style={{ color: 'white' }}>SalesNo</b></TableCell>
                                    <TableCell><b style={{ color: 'white' }}>Item Count</b></TableCell>
                                    <TableCell><b style={{ color: 'white' }}>PrintCount</b></TableCell>
                                    <TableCell><b style={{ color: 'white' }}>Sales Bill</b></TableCell>
                                    <TableCell><b style={{ color: 'white' }}>Godown Pass</b></TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {filteredData.map((row, index) => (
                                    <TableRow key={index}>
                                        <TableCell>{index + 1}</TableCell>
                                        <TableCell>{row.GodownPassNo}</TableCell>
                                        <TableCell>{row.SalesNo}</TableCell>
                                        <TableCell>{row.Item}</TableCell>
                                        <TableCell>{row.PrintCount}</TableCell>
                                        <TableCell>
                                            <Link onClick={() => handleClick(row)} style={{ textDecoration: 'none' }}>
                                                View Report
                                            </Link>
                                        </TableCell>
                                        <TableCell>
                                            <Link onClick={() => handleGDPassClick(row)} style={{ textDecoration: 'none' }}>
                                                View Report
                                            </Link>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                )}
            </div>

            <GodownPassCreate
                isModalOpen={isModalGPassOpen}
                setIsModalOpen={setIsModalGPassOpen}
                BillNo={GPassBillNo}
            />
        </>
    );
}
