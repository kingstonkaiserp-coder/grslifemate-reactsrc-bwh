import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Stack } from '@mui/material';
import { styled } from '@mui/material/styles';
import { Input, Button, message, DatePicker, Select, Typography, Divider, Spin, Upload } from 'antd';
import { Backdrop, TextField, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, CircularProgress } from '@mui/material';
import moment from 'moment';
import dayjs from 'dayjs';
import axios from 'axios';
import { BASE_URL } from '../../App';


const { Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;

export default function ReportPage() {

    const [messageApi, contextHolder] = message.useMessage();
    const [spinning, setSpinning] = React.useState(false);
    const [SelectedType, setSelectedType] = useState(null);
    const [InputDetails, setInputDetails] = useState({ Item: null, FromDate: null, ToDate: null, BatchNo: null, SerialNo: null });

    const [ItemList, setItemList] = useState([]);
    const [LocationList, setLocationList] = useState([]);
    const [BatchList, setBatchList] = useState([]);
    const [SerialNoList, setSerialNoList] = useState([]);
    const [ReportData, setReportData] = useState([]);

    const UserId = localStorage.getItem('UserID');
    const UserLocation = localStorage.getItem('UserLocation');


    const AlertMsg = (type, msg, duration) => {
        messageApi.open({
            type: type,
            content: msg,
            duration: duration,
        });
    };

    useEffect(() => {

    }, []);

    const ItemLoad = (Value) => {
        setSpinning(true);
        const data = { type: "StockItemListLoad", ItemType: Value }

        axios.post(BASE_URL + '/StockAdjustmentApi', data)
            .then(response => {
                setItemList(response.data.message.ItemList);
                setLocationList(response.data.message.LocationList);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    };

    const BatchWiseItemChange = (value) => {
        setSpinning(true);
        setInputDetails({ ...InputDetails, Item: value })

        const data = {
            type: "BatchListLoad",
            Item: value,
            Location: UserLocation,
        }

        axios.post(BASE_URL + '/StockAdjustmentApi', data)
            .then(response => {
                setBatchList(response.data.message);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            })
    }

    const SerialNoWiseItemChange = (value) => {
        setSpinning(true);
        setInputDetails({ ...InputDetails, Item: value })

        const data = {
            type: "SerialNoListLoad",
            Item: value,
            Location: UserLocation,
        };

        axios.post(`${BASE_URL}/StockAdjustmentApi`, data)
            .then((response) => {
                setSerialNoList(response.data.message);
            })
            .catch((error) => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            })
            .finally(() => {
                setSpinning(false);
            });

    }

    const handleViewClick = () => {
        setSpinning(true);

        const data = {
            type: "ReportDataLoad",
            SelectedType: SelectedType,
            Item: InputDetails.Item,
            FromDate: InputDetails.FromDate.format('YYYY-MM-DD'),
            ToDate: InputDetails.ToDate.format('YYYY-MM-DD'),
            BatchNo: InputDetails.BatchNo,
            SerialNo: InputDetails.SerialNo,
        }

        axios.post(BASE_URL + '/StockAdjustmentApi', data)
            .then(response => {
                setReportData(response.data.message);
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

        setInputDetails({ ...InputDetails, DateRange: value, FromDate: fromDate, ToDate: toDate, });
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
                        <h6><b>Stock Adjustment Report</b></h6>
                    </b>
                </Divider>
                <div className='row'>
                    <div className="col-md-12 mt-2">
                        <Text>Select Type</Text>
                        <Select
                            style={{ width: '100%' }}
                            placeholder="Name"
                            value={SelectedType}
                            onChange={(value) => {
                                setSelectedType(value);
                                setReportData([]);
                                setInputDetails({ Item: null, FromDate: null, ToDate: null, BatchNo: null, SerialNo: null });
                                if (value) {
                                    ItemLoad(value);
                                }
                            }}
                            showSearch
                            optionFilterProp="label"
                            allowClear
                            required
                        >
                            <Option value="NonSerialNumbers">Non Serial Number Items</Option>
                            <Option value="BatchWise">Batch Items</Option>
                            <Option value="SerialNoWise">Serial Numbers Item</Option>
                        </Select>
                    </div>
                </div>
                <Divider />

                {SelectedType === "NonSerialNumbers" && (
                    <>
                        <div className='row'>
                            <div className="col-md-3 mt-2">
                                <Text>Item <b className="text-danger"> *</b></Text>
                                <Select
                                    style={{ width: '100%' }}
                                    placeholder="Name"
                                    value={InputDetails.Item}
                                    onChange={(value) => setInputDetails({ ...InputDetails, Item: value })}
                                    showSearch
                                    optionFilterProp="label"
                                    allowClear
                                    required
                                >
                                    <Option value="All">All</Option>
                                    {ItemList && ItemList.length > 0 ? (
                                        ItemList.sort((a, b) => (a?.Label || "").localeCompare(b?.Label || "")).map((row) => (
                                            <Option key={row.Value} value={row.Value} label={row.Label}>
                                                {row.Label}
                                            </Option>
                                        ))
                                    ) : null}
                                </Select>
                            </div>
                            <div className='col-md-3 mt-2'>
                                <Text style={{ fontSize: '16px', fontWeight: '500', color: '#333' }}>Date Range</Text>
                                <Select
                                    style={{ width: '100%' }}
                                    placeholder="Select Date Range"
                                    value={InputDetails.DateRange}
                                    onChange={handleDateRangeChange}
                                >
                                    <Option value="Today">Today</Option>
                                    <Option value="This Week">This Week</Option>
                                    <Option value="This Month">This Month</Option>
                                    <Option value="This Year">This Year</Option>
                                    <Option value="Custom">Custom</Option>
                                </Select>
                            </div>
                            {InputDetails.DateRange === 'Custom' && (
                                <>
                                    <div className='col-md-3 mt-2'>
                                        <div className='row'>
                                            <div className='col-md-6'>
                                                <Text style={{ fontSize: '16px', fontWeight: '500', color: '#333' }}>From Date</Text>
                                                <DatePicker
                                                    style={{ width: '100%' }}
                                                    placeholder="From Date"
                                                    value={InputDetails.FromDate}
                                                    onChange={(date) => setInputDetails({ ...InputDetails, FromDate: date })}
                                                    allowClear
                                                />
                                            </div>
                                            <div className='col-md-6'>
                                                <Text style={{ fontSize: '16px', fontWeight: '500', color: '#333' }}>To Date</Text>
                                                <DatePicker
                                                    style={{ width: '100%' }}
                                                    placeholder="To Date"
                                                    value={InputDetails.ToDate}
                                                    onChange={(date) => setInputDetails({ ...InputDetails, ToDate: date })}
                                                    allowClear
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )}
                            {/* <div className="col-md-3 mt-2">
                                <Text>From Date</Text>
                                <DatePicker
                                    style={{ width: '100%', }}
                                    placeholder="From Date"
                                    value={InputDetails.FromDate}
                                    onChange={(date) => setInputDetails({ ...InputDetails, FromDate: date })}
                                    allowClear={true}
                                />
                            </div>
                            <div className="col-md-3 mt-2">
                                <Text>To Date</Text>
                                <DatePicker
                                    style={{ width: '100%', }}
                                    placeholder="To Date"
                                    value={InputDetails.ToDate}
                                    onChange={(date) => setInputDetails({ ...InputDetails, ToDate: date })}
                                    allowClear={true}
                                />
                            </div> */}
                            <div className="col-md-3 mt-2">
                                <br />
                                <Button type="primary" block onClick={handleViewClick}>
                                    <b>Add</b>
                                </Button>
                            </div>
                        </div>
                    </>
                )}

                {SelectedType === "BatchWise" && (
                    <>
                        <div className='row'>
                            <div className="col-md-3 mt-2">
                                <Text>Item <b className="text-danger"> *</b></Text>
                                <Select
                                    style={{ width: '100%' }}
                                    placeholder="Name"
                                    value={InputDetails.Item}
                                    onChange={BatchWiseItemChange}
                                    // onChange={(value) => setInputDetails({ ...InputDetails, Item: value })}
                                    showSearch
                                    optionFilterProp="label"
                                    allowClear
                                    required
                                >
                                    <Option value="All">All</Option>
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
                                <Text>Batch No</Text>
                                <Select
                                    style={{ width: '100%' }}
                                    placeholder="Batch No"
                                    value={InputDetails.BatchNo}
                                    onChange={(value) => setInputDetails({ ...InputDetails, BatchNo: value })}
                                    showSearch
                                    optionFilterProp="label"
                                    allowClear
                                    required
                                >
                                    <Option value="All">All</Option>
                                    {BatchList && BatchList.length > 0 ? (
                                        BatchList.map((row) => (
                                            <Option key={row.Value} value={row.Value} label={row.Label}>
                                                {row.Label}
                                            </Option>
                                        ))
                                    ) : null}
                                </Select>
                            </div>
                            {/* <div className="col-md-3 mt-2">
                                <Text>From Date</Text>
                                <DatePicker
                                    style={{ width: '100%', }}
                                    placeholder="From Date"
                                    value={InputDetails.FromDate ? dayjs(InputDetails.FromDate, 'YYYY-MM-DD') : null}
                                    onChange={(date) => setInputDetails({ ...InputDetails, FromDate: date ? date.format('YYYY-MM-DD') : null })}
                                    allowClear={true}
                                />
                            </div>
                            <div className="col-md-3 mt-2">
                                <Text>To Date</Text>
                                <DatePicker
                                    style={{ width: '100%', }}
                                    placeholder="To Date"
                                    value={InputDetails.ToDate ? dayjs(InputDetails.ToDate, 'YYYY-MM-DD') : null}
                                    onChange={(date) => setInputDetails({ ...InputDetails, ToDate: date ? date.format('YYYY-MM-DD') : null })}
                                    allowClear={true}
                                />
                            </div> */}
                            <div className='col-md-3 mt-2'>
                                <Text style={{ fontSize: '16px', fontWeight: '500', color: '#333' }}>Date Range</Text>
                                <Select
                                    style={{ width: '100%' }}
                                    placeholder="Select Date Range"
                                    value={InputDetails.DateRange}
                                    onChange={handleDateRangeChange}
                                >
                                    <Option value="Today">Today</Option>
                                    <Option value="This Week">This Week</Option>
                                    <Option value="This Month">This Month</Option>
                                    <Option value="This Year">This Year</Option>
                                    <Option value="Custom">Custom</Option>
                                </Select>
                            </div>
                            {InputDetails.DateRange === 'Custom' && (
                                <>
                                    <div className='col-md-3 mt-2'>
                                        <div className='row'>
                                            <div className='col-md-6'>
                                                <Text style={{ fontSize: '16px', fontWeight: '500', color: '#333' }}>From Date</Text>
                                                <DatePicker
                                                    style={{ width: '100%' }}
                                                    placeholder="From Date"
                                                    value={InputDetails.FromDate}
                                                    onChange={(date) => setInputDetails({ ...InputDetails, FromDate: date })}
                                                    allowClear
                                                />
                                            </div>
                                            <div className='col-md-6'>
                                                <Text style={{ fontSize: '16px', fontWeight: '500', color: '#333' }}>To Date</Text>
                                                <DatePicker
                                                    style={{ width: '100%' }}
                                                    placeholder="To Date"
                                                    value={InputDetails.ToDate}
                                                    onChange={(date) => setInputDetails({ ...InputDetails, ToDate: date })}
                                                    allowClear
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )}
                            <div className="col-md-12 mt-3">
                                <Button type="primary" block onClick={handleViewClick}>
                                    <b>Add</b>
                                </Button>
                            </div>
                        </div>
                    </>
                )}

                {SelectedType === "SerialNoWise" && (
                    <>
                        <div className='row'>
                            <div className="col-md-3 mt-2">
                                <Text>Item <b className="text-danger"> *</b></Text>
                                <Select
                                    style={{ width: '100%' }}
                                    placeholder="Name"
                                    value={InputDetails.Item}
                                    onChange={SerialNoWiseItemChange}
                                    // onChange={(value) => setInputDetails({ ...InputDetails, Item: value })}
                                    showSearch
                                    optionFilterProp="label"
                                    allowClear
                                    required
                                >
                                    <Option value="All">All</Option>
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
                                <Text>Serial No</Text>
                                <Select
                                    style={{ width: '100%' }}
                                    placeholder="Serial No"
                                    value={InputDetails.SerialNo}
                                    onChange={(value) => setInputDetails({ ...InputDetails, SerialNo: value })}
                                    showSearch
                                    optionFilterProp="label"
                                    allowClear
                                    required
                                >
                                    <Option value="All">All</Option>
                                    {SerialNoList && SerialNoList.length > 0 ? (
                                        SerialNoList.map((row) => (
                                            <Option key={row.Value} value={row.Value} label={row.Label}>
                                                {row.Label}
                                            </Option>
                                        ))
                                    ) : null}
                                </Select>
                            </div>
                            {/* <div className="col-md-3 mt-2">
                                <Text>From Date</Text>
                                <DatePicker
                                    style={{ width: '100%', }}
                                    placeholder="From Date"
                                    value={InputDetails.FromDate ? dayjs(InputDetails.FromDate, 'YYYY-MM-DD') : null}
                                    onChange={(date) => setInputDetails({ ...InputDetails, FromDate: date ? date.format('YYYY-MM-DD') : null })}
                                    allowClear={true}
                                />
                            </div>
                            <div className="col-md-3 mt-2">
                                <Text>To Date</Text>
                                <DatePicker
                                    style={{ width: '100%', }}
                                    placeholder="To Date"
                                    value={InputDetails.ToDate ? dayjs(InputDetails.ToDate, 'YYYY-MM-DD') : null}
                                    onChange={(date) => setInputDetails({ ...InputDetails, ToDate: date ? date.format('YYYY-MM-DD') : null })}
                                    allowClear={true}
                                />
                            </div> */}
                            <div className='col-md-3 mt-2'>
                                <Text style={{ fontSize: '16px', fontWeight: '500', color: '#333' }}>Date Range</Text>
                                <Select
                                    style={{ width: '100%' }}
                                    placeholder="Select Date Range"
                                    value={InputDetails.DateRange}
                                    onChange={handleDateRangeChange}
                                >
                                    <Option value="Today">Today</Option>
                                    <Option value="This Week">This Week</Option>
                                    <Option value="This Month">This Month</Option>
                                    <Option value="This Year">This Year</Option>
                                    <Option value="Custom">Custom</Option>
                                </Select>
                            </div>
                            {InputDetails.DateRange === 'Custom' && (
                                <>
                                    <div className='col-md-3 mt-2'>
                                        <div className='row'>
                                            <div className='col-md-6'>
                                                <Text style={{ fontSize: '16px', fontWeight: '500', color: '#333' }}>From Date</Text>
                                                <DatePicker
                                                    style={{ width: '100%' }}
                                                    placeholder="From Date"
                                                    value={InputDetails.FromDate}
                                                    onChange={(date) => setInputDetails({ ...InputDetails, FromDate: date })}
                                                    allowClear
                                                />
                                            </div>
                                            <div className='col-md-6'>
                                                <Text style={{ fontSize: '16px', fontWeight: '500', color: '#333' }}>To Date</Text>
                                                <DatePicker
                                                    style={{ width: '100%' }}
                                                    placeholder="To Date"
                                                    value={InputDetails.ToDate}
                                                    onChange={(date) => setInputDetails({ ...InputDetails, ToDate: date })}
                                                    allowClear
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )}
                            <div className="col-md-12 mt-3">
                                <Button type="primary" block onClick={handleViewClick}>
                                    <b>Add</b>
                                </Button>
                            </div>
                        </div>
                    </>
                )}

                {(SelectedType === "SerialNoWise" || SelectedType === "BatchWise" || SelectedType === "NonSerialNumbers") && (
                    <>
                        <Divider />
                        <TableContainer component={Paper}>
                            <Table sx={{ minWidth: 650 }} size="small" aria-label="a dense table">
                                <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)', }}>
                                    <TableRow>
                                        <TableCell><b style={{ color: 'white' }}>S.No</b></TableCell>
                                        <TableCell><b style={{ color: 'white' }}>Date</b></TableCell>
                                        <TableCell><b style={{ color: 'white' }}>Item</b></TableCell>
                                        <TableCell><b style={{ color: 'white' }}>Quantity</b></TableCell>
                                        <TableCell><b style={{ color: 'white' }}>Reference</b></TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {ReportData.length > 0 ? (
                                        ReportData.map((row, index) => (
                                            <TableRow key={row.createdon} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                                                <TableCell>{index + 1}</TableCell>
                                                <TableCell>{row.createdon}</TableCell>
                                                <TableCell>{row.itemcode}</TableCell>
                                                <TableCell>{row.quantity}</TableCell>
                                                <TableCell>{row.reference}</TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <>
                                            <TableRow>
                                                <TableCell colSpan={5}>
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
                    </>
                )}

            </div>
        </>
    );
}