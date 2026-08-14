import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, Link } from "react-router-dom";
import { BASE_URL } from "../../App.js";
import { IMG_BASE_URL } from "../../App.js";
import { Input, Button, message, DatePicker, Select, Typography, Divider, Spin, Upload } from 'antd';
import { Backdrop, TextField, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, CircularProgress } from '@mui/material';
import { DeleteOutlined, UploadOutlined } from '@ant-design/icons';
import axios from 'axios';
import moment from 'moment';


export default function ReportView() {
    const navigate = useNavigate();
    const location = useLocation();
    const [messageApi, contextHolder] = message.useMessage();
    const [spinning, setSpinning] = React.useState(false);
    const [ReportData, setReportData] = useState([]);
    const [TableReportData, setTableReportData] = useState([]);
    const [FileDetails, setFileDetails] = useState([]);

    const [ReportType, setReportType] = useState('');

    // const ReportNo = location.state && location.state.ReportNo;
    const searchParams = new URLSearchParams(location.search);
    const [ReportNo, setReportNo] = useState(
        location.state?.ReportNo || searchParams.get('ReportNo') || ''
    );

    useEffect(() => {
        if (ReportNo) {
            const reportType = ReportNo.substring(0, 4);
            setReportType(reportType);
        }
        ReportDataLoad();
    }, []);

    const ReportDataLoad = () => {
        setSpinning(true);

        const datas = { type: "StockTransferFullReportLoad", ReportNo: ReportNo }

        axios.post(BASE_URL + '/StockAdjustmentApi', datas)
            .then(response => {
                setReportData(response.data.message);
                setTableReportData(response.data.message.TableRow);
                setFileDetails(response.data.message.FileDetails);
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


    return (
        <>
            {contextHolder}
            <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={spinning} >
                <CircularProgress color="inherit" />
            </Backdrop>
            <div className="m-4">
                <center className="mt-2 mb-3">
                    <h4><b>Report No: <span className='text-primary'>{ReportNo}</span></b></h4>
                </center>
                <Divider style={{ borderColor: '#1677ff', }} />
                <center>
                    <div className='row'>
                        <div className='col-md-6'>
                            From Location: <span>{ReportData.from_location}</span><br />
                            Status: <span>{ReportData.request_status}</span><br />
                        </div>
                        <div className='col-md-6'>
                            To Location: <span>{ReportData.to_location}</span><br />
                            Transfer Type: <span>{ReportData.request_status == "SELF_TRANSFER" ? (<b>SELF TRANSFER</b>) : (<b>REQUEST & APPROVE</b>)}</span><br />
                        </div>
                    </div>
                    <Divider style={{ borderColor: '#1677ff', }} />
                    <TableContainer component={Paper} sx={{ boxShadow: 1, borderRadius: 2 }}>
                        <Table sx={{ minWidth: 650, tableLayout: 'auto' }} size="small" aria-label="a dense table">
                            <TableHead>
                                <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                                    <TableCell align="center" sx={{ fontWeight: 'bold', color: '#333', fontSize: '0.875rem', padding: '4px 8px' }}>Product Name</TableCell>
                                    <TableCell align="center" sx={{ fontWeight: 'bold', color: '#333', fontSize: '0.875rem', padding: '4px 8px' }}>Request Quantity</TableCell>
                                    <TableCell align="center" sx={{ fontWeight: 'bold', color: '#333', fontSize: '0.875rem', padding: '4px 8px' }}>Sending Quantity</TableCell>
                                    <TableCell align="center" sx={{ fontWeight: 'bold', color: '#333', fontSize: '0.875rem', padding: '4px 8px' }}>Created By</TableCell>
                                    <TableCell align="center" sx={{ fontWeight: 'bold', color: '#333', fontSize: '0.875rem', padding: '4px 8px' }}>Created On</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {TableReportData.length > 0 ? (
                                    <>
                                        {TableReportData.map((row, index) => (
                                            <TableRow key={index} sx={{ '&:hover': { backgroundColor: '#f1f1f1' }, borderBottom: '1px solid #ddd' }}>
                                                <TableCell align="center" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>{row.product_name}</TableCell>
                                                <TableCell align="center" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>{row.request_quantity}</TableCell>
                                                <TableCell align="center" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>{row.send_quantity}</TableCell>
                                                <TableCell align="center" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>{row.created_by}</TableCell>
                                                <TableCell align="center" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>{row.created_on}</TableCell>

                                            </TableRow>
                                        ))}
                                    </>
                                ) : (
                                    <>
                                        <TableRow>
                                            <TableCell colSpan={8}><center><b className="text-danger">Add Item Details.!</b></center></TableCell>
                                        </TableRow>
                                    </>
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                    <Divider style={{ borderColor: '#1677ff', }} />
                </center>
            </div>
        </>
    );
};