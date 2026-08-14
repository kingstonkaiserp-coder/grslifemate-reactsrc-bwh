import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Stack } from '@mui/material';
import { styled } from '@mui/material/styles';
import { PlusCircleOutlined, MinusCircleOutlined, SearchOutlined, DownloadOutlined } from '@ant-design/icons';
import * as XLSX from 'xlsx';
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
    const [InputDetails, setInputDetails] = useState({ Item: null, Location: null, Supplier: null });

    const [ItemList, setItemList] = useState([]);
    const [LocationList, setLocationList] = useState([]);
    const [SupplierList, setSupplierList] = useState([]);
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
        ItemLoad();
        LocationLoad();
        SupplierLoad();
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

    const LocationLoad = (Value) => {
        setSpinning(true);
        const data = { type: "LocationList", ItemType: Value }

        axios.post(BASE_URL + '/CommonApi', data)
            .then(response => {
                setLocationList(response.data.message);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    };

    const SupplierLoad = (Value) => {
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

        const data = {
            type: "StockReportView",
            Item: InputDetails.Item,
            Location: InputDetails.Location,
            Supplier: InputDetails.Supplier,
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

    const handleExportToExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(ReportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "StockReport");
        XLSX.writeFile(workbook, "StockReport.xlsx");
    };

    const [searchText, setSearchText] = useState('');
    const filteredData = ReportData.filter(data => {
        const combinedText = [
            data.Item,
            data.Location,
            data.quantity,
            data.reference,
            data.stocktype,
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
                    <b style={{ fontSize: '12px' }}>
                        <h6><b>Stock Report</b></h6>
                    </b>
                </Divider>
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
                    <div className="col-md-3 mt-2">
                        <Text>Location <b className="text-danger"> *</b></Text>
                        <Select
                            style={{ width: '100%' }}
                            placeholder="Name"
                            value={InputDetails.Location}
                            onChange={(value) => setInputDetails({ ...InputDetails, Location: value })}
                            showSearch
                            optionFilterProp="label"
                            allowClear
                            required
                        >
                            <Option value="All">All</Option>
                            {LocationList && LocationList.length > 0 ? (
                                LocationList.map((row) => (
                                    <Option key={row.Value} value={row.Value} label={row.Label}>
                                        {row.Label}
                                    </Option>
                                ))
                            ) : null}
                        </Select>
                    </div>
                    <div className="col-md-3 mt-2">
                        <Text>Supplier <b className="text-danger"> *</b></Text>
                        <Select
                            style={{ width: '100%' }}
                            placeholder="Name"
                            value={InputDetails.Supplier}
                            onChange={(value) => setInputDetails({ ...InputDetails, Supplier: value })}
                            showSearch
                            optionFilterProp="label"
                            allowClear
                            required
                        >
                            <Option value="All">All</Option>
                            {SupplierList && SupplierList.length > 0 ? (
                                SupplierList.map((row) => (
                                    <Option key={row.Value} value={row.Value} label={row.Label}>
                                        {row.Label}
                                    </Option>
                                ))
                            ) : null}
                        </Select>
                    </div>
                    <div className="col-md-3 mt-2">
                        <br />
                        <Button type="primary" block onClick={handleViewClick}>
                            <b>View</b>
                        </Button>
                    </div>
                </div>
                <Divider />
                <div className="mb-3" style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Input
                        placeholder="Enter text to search"
                        prefix={<SearchOutlined />}
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                        style={{ width: '300px' }}
                        allowClear
                    />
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
                <TableContainer component={Paper}>
                    <Table sx={{ minWidth: 650 }} size="small" aria-label="a dense table">
                        <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)', }}>
                            <TableRow>
                                <TableCell><b style={{ color: 'white' }}>S.No</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Item</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Location</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Quantity</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Reference</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Stock Type</b></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredData.length > 0 ? (
                                filteredData.map((row, index) => (
                                    <TableRow key={row.createdon} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                                        <TableCell>{index + 1}</TableCell>
                                        <TableCell>{row.Item}</TableCell>
                                        <TableCell>{row.Location}</TableCell>
                                        <TableCell>{row.quantity}</TableCell>
                                        <TableCell>{row.reference}</TableCell>
                                        <TableCell>{row.stocktype}</TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <>
                                    <TableRow>
                                        <TableCell colSpan={20}>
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

            </div>
        </>
    );
}