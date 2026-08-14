import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, Link } from "react-router-dom";
import { Backdrop, TextField, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, CircularProgress } from '@mui/material';
import moment from 'moment';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

import axios from 'axios';
import { BASE_URL } from "../../../App.js";
import { Input, Button, message, DatePicker, Select, Divider, Typography, Spin } from 'antd';
import { PlusCircleOutlined, MinusCircleOutlined, SearchOutlined, DownloadOutlined } from '@ant-design/icons';

const { Text } = Typography;
const { Option } = Select;

export default function GSTReport() {
    const [spinning, setSpinning] = React.useState(false);
    const [messageApi, contextHolder] = message.useMessage();

    const [ReportFields, setReportFields] = useState({ FromDate: null, ToDate: null, ReportType: null });
    const [ReportTypeList, setReportTypeList] = useState([]);
    const [ReportData, setReportData] = useState([]);
    const [ReportTableHead, setReportTableHead] = useState([]);
    const [ReportTableBody, setReportTableBody] = useState([]);
    const [ReportTableRightAlignColumns, setReportTableRightAlignColumns] = useState([]);

    const AlertMsg = (type, msg, duration) => {
        messageApi.open({
            type: type,
            content: msg,
            duration: duration,
        });
    };

    useEffect(() => {
        ReportTypeLoad();
    }, []);

    const ReportTypeLoad = () => {
        setSpinning(true);

        const datas = {
            type: "CommonAccountsReportTypeLoad",
        }

        axios.post(BASE_URL + '/CommonApi', datas)
            .then(response => {
                setReportTypeList(response.data.message);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    }

    const handleViewClick = () => {
        setSpinning(true);

        if (!ReportFields.ReportType) {
            messageApi.open({
                type: 'info',
                content: 'Please Select The Report Type.!',
                duration: 2,
            });
            setSpinning(false);
            return;
        }

        const datas = {
            type: "CommonAccountsReportView",
            ReportType: ReportFields.ReportType,
        }

        axios.post(BASE_URL + '/CommonApi', datas)
            .then(response => {
                // setReportData(response.data.message);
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
        XLSX.utils.book_append_sheet(wb, ws, ReportFields.ReportType);
        XLSX.writeFile(wb, ReportFields.ReportType+".xlsx");
    };

    const exportToPDF = () => {
        const doc = new jsPDF();
        doc.text(ReportFields.ReportType + " GST Report", 14, 10);
        doc.autoTable({ head: [ReportTableHead], body: ReportTableBody.map(row => Object.values(row)) });
        doc.save(ReportFields.ReportType+".pdf");
    };

    const [searchText, setSearchText] = useState('');
    const filteredData = ReportTableBody.filter(row => {
        const combinedText = Object.values(row).join(' ').toLowerCase();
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
                        <h6><b>Common Accounts Reports</b></h6>
                    </b>
                </Divider>
                <div style={{ padding: '20px', border: '2px solid #ccc', borderRadius: '30px' }}>
                    <div className='row'>
                        <div className='col-md-6' style={{ padding: '10px' }}>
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
                                {ReportTypeList && ReportTypeList.length > 0 ? (
                                    ReportTypeList.map((row) => (
                                        <Option key={row.Value} value={row.Value} label={row.Label}>
                                            {row.Label}
                                        </Option>
                                    ))
                                ) : null}
                            </Select>
                        </div>
                        <div className='col-md-6' style={{ padding: '10px' }}>
                            <br/>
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
                            {filteredData && filteredData.length > 0 ? (
                                (filteredData && filteredData.map((row, rowIndex) => (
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
            <br/>
            <br/>
            <br/>
        </>
    );
}