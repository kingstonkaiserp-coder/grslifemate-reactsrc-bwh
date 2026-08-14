import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, Link } from "react-router-dom";
import { Backdrop, TextField, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, CircularProgress, Chip } from '@mui/material';
import moment from 'moment';
import BackupIcon from '@mui/icons-material/Backup';
import * as XLSX from 'xlsx';
import { PlusCircleOutlined, MinusCircleOutlined, SearchOutlined, DownloadOutlined } from '@ant-design/icons';
import axios from 'axios';
import { BASE_URL } from "../../../App.js";
import { Input, Button, message, DatePicker, Select, Divider, Typography, Spin } from 'antd';


const { Text } = Typography;
const { Option } = Select;

export default function ItemWiseReport() {
    const [spinning, setSpinning] = React.useState(false);
    const [messageApi, contextHolder] = message.useMessage();

    const [ReportFields, setReportFields] = useState({ FromDate: null, ToDate: null, Item: null });
    const [ItemList, setItemList] = useState([]);
    const [ReportData, setReportData] = useState([]);

    const AlertMsg = (type, msg, duration) => {
        messageApi.open({
            type: type,
            content: msg,
            duration: duration,
        });
    };

    useEffect(() => {
        ItemLoad();
    }, []);

    const ItemLoad = (Value) => {
        setSpinning(true);
        const data = { type: "ItemList", ItemType: Value }

        axios.post(BASE_URL + '/CommonApi', data)
            .then(response => {
                setItemList(response.data.message);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    };

    const handleViewClick = () => {
        setSpinning(true);

        if (!ReportFields.FromDate || !ReportFields.ToDate || !ReportFields.Item) {
            messageApi.open({
                type: 'warning',
                content: 'Please fill in all fields.',
                duration: 2,
            });
            setSpinning(false);
            return;
        }

        const datas = {
            type: "ItemWiseReportDataLoad",
            FromDate: ReportFields.FromDate.format('YYYY-MM-DD'),
            ToDate: ReportFields.ToDate.format('YYYY-MM-DD'),
            Item: ReportFields.Item

        }

        axios.post(BASE_URL + '/PurchaseEntryApi', datas)
            .then(response => {
                setReportData(response.data.message);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    };

    const ExportToExcel = (ReportData) => {
        let exportData = [];

        exportData.push(["S.No", "Supplier", "Purchase No", "Purchase Date", "Created Date", "Created By",]);

        ReportData.forEach((row, index) => {
            exportData.push([index + 1, row.Name, row.PurchaseNo, row.PurchaseDate, row.Created_On, row.Created_By,]);
        });

        const currentDate = new Date().toISOString().split('T')[0];
        const fileName = `ItemWisePurchaseReport_${currentDate}.xlsx`;
        const worksheet = XLSX.utils.aoa_to_sheet(exportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Item Wise Report");
        XLSX.writeFile(workbook, fileName);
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
                        <h6><b>Item Report</b></h6>
                    </b>
                </Divider>
                <div style={{ padding: '20px', border: '2px solid #ccc', borderRadius: '30px' }}>
                    <div className='row'>
                        {/* <div className='col-md-4' style={{ padding: '10px' }}>
                            <Text style={{ fontSize: '16px', fontWeight: '500', color: '#333' }}>From Date</Text>
                            <DatePicker
                                style={{ width: '100%', }}
                                placeholder="From Date"
                                // value={ReportFields.FromDate ? moment(ReportFields.FromDate).startOf('day') : null}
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
                            <Text style={{ fontSize: '16px', fontWeight: '500', color: '#333' }}>Item</Text>
                            <Select
                                style={{ width: '100%', }}
                                placeholder="Item"
                                showSearch
                                optionFilterProp="label"
                                value={ReportFields.Item}
                                onChange={(value) => setReportFields({ ...ReportFields, Item: value })}
                                onSearch={(value) => setReportFields({ ...ReportFields, Item: value })}
                                allowClear={true}
                            >
                                {ItemList && ItemList.length > 0 ? (
                                    ItemList.sort((a, b) => (a?.Label || "").localeCompare(b?.Label || "")).map((row) => (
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
                            <Chip size="small" icon={<BackupIcon />} label="Export To Excel" color="success" onClick={() => ExportToExcel(ReportData)} />
                        </div>
                    </div>
                )}
                <TableContainer component={Paper}>
                    <Table sx={{ minWidth: 650 }} size="small" aria-label="a dense table">
                        <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)', }}>
                            <TableRow>
                                <TableCell><b style={{ color: 'white' }}>S.No</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Supplier</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Purchase No</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Purchase Date</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Purchase Rate</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Created Date</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Created By</b></TableCell>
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
                                        <TableCell>{row.Name}</TableCell>
                                        <TableCell>{row.PurchaseNo}</TableCell>
                                        <TableCell>{row.PurchaseDate}</TableCell>
                                        <TableCell>{row.PurchaseRate}</TableCell>
                                        <TableCell>{row.Created_On}</TableCell>
                                        <TableCell>{row.Created_By}</TableCell>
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