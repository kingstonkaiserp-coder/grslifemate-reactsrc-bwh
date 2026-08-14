import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, Link } from "react-router-dom";
import { BASE_URL } from "../../../App.js";
import { IMG_BASE_URL } from "../../../App.js";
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
    const gstType = localStorage.getItem('gstType');

    useEffect(() => {
        if (ReportNo) {
            const reportType = ReportNo.substring(0, 4);
            setReportType(reportType);
        }
        ReportDataLoad();
    }, []);

    const ReportDataLoad = () => {
        setSpinning(true);

        const datas = { type: "FullReportDataLoad", ReportNo: ReportNo }

        axios.post(BASE_URL + '/PurchaseEntryApi', datas)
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
                <>
                    <center>
                        <div className='row'>
                            <div className='col-md-6'>
                                Name: <span>{ReportData.Name}</span><br />
                                Mobile No: <span>{ReportData.MobileNo}</span><br />
                                GST No: <span>{ReportData.GSTNo}</span><br />
                                Address: <span>{ReportData.Address}</span><br />
                            </div>
                            <div className='col-md-6'>
                                Date: <span>{ReportData.Date}</span><br />
                                PO Number: <span>{ReportData.PONumber || '-'}</span><br />
                                Status: <span>{ReportData.Status}</span><br />
                                Type: <span>{ReportData.Type}</span><br />
                            </div>
                        </div>
                        <Divider style={{ borderColor: '#1677ff', }} />
                        <TableContainer component={Paper} sx={{ boxShadow: 1, borderRadius: 2 }}>
                            <Table sx={{ minWidth: 650, tableLayout: 'auto' }} size="small">
                                <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)', }}>
                                    <TableRow>
                                        <TableCell><b style={{ color: 'white' }}>Item Name</b></TableCell>
                                        <TableCell align="right"><b style={{ color: 'white' }}>Quantity</b></TableCell>
                                        <TableCell align="right"><b style={{ color: 'white' }}>Price</b></TableCell>
                                        <TableCell align="right"><b style={{ color: 'white' }}>Disc(%)</b></TableCell>
                                        <TableCell align="right"><b style={{ color: 'white' }}>Disc(value)</b></TableCell>
                                        <TableCell align="right"><b style={{ color: 'white' }}>GST(%)</b></TableCell>
                                        <TableCell align="right"><b style={{ color: 'white' }}>GST(value)</b></TableCell>
                                        <TableCell align="right"><b style={{ color: 'white' }}>Total</b></TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {TableReportData && TableReportData.length > 0 ? (
                                        <>
                                            {TableReportData.map((row, index) => (
                                                <TableRow key={index} sx={{ '&:hover': { backgroundColor: '#f1f1f1' }, borderBottom: '1px solid #ddd' }}>
                                                    <TableCell sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>{row.Item}</TableCell>
                                                    <TableCell align="right" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>{row.Qunatity}</TableCell>
                                                    <TableCell align="right" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>
                                                        {/* {row.Price} */}
                                                        {gstType === 'Includes'
                                                            ? ((row.Price) / (1 + row.IGST_percentage / 100)).toFixed(2) || 0
                                                            : row.Price.toFixed(2) || 0
                                                        }
                                                    </TableCell>
                                                    <TableCell align="right" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>{row.Discount_Percentage}%</TableCell>
                                                    <TableCell align="right" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>{(row.Discount_Value && !isNaN(row.Discount_Value) ? row.Discount_Value.toFixed(2) : 0)}</TableCell>
                                                    <TableCell align="right" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>{row.IGST_percentage}%</TableCell>
                                                    <TableCell align="right" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>{(row.IGST_value && !isNaN(row.IGST_value) ? row.IGST_value.toFixed(2) : 0)}</TableCell>
                                                    <TableCell align="right" sx={{ fontSize: '0.875rem', padding: '4px 8px' }}>
                                                        {/* {((row.Qunatity || 0) * (row.Price || 0) + (row.IGST_value) - (row.Discount_Value)).toFixed(2)} */}
                                                        {gstType === 'Includes'
                                                            ? ((row.Qunatity || 0) * (row.Price || 0) - (row.Discount_Value)).toFixed(2)
                                                            : ((row.Qunatity || 0) * (row.Price || 0) + (row.IGST_value) - (row.Discount_Value)).toFixed(2)
                                                        }
                                                    </TableCell>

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
                        <div className='row'>
                            <div className='col-4'>Round Of: <span>{ReportData.RoundOff_Sign} {ReportData.RoundOff_Value}</span></div>
                            <div className='col-4'>Over All Discount: <span>{ReportData.Over_All_Discount}</span></div>
                            <div className='col-4'>Additional Charge: <span>{ReportData.Additional_Charge}</span></div>
                            <div className='col-4'>Cooly: <span>{ReportData.CoolyAmt || 0}</span></div>
                            <div className='col-4'>TCS: <span>{ReportData.TCSAmt || 0}</span></div>
                            <div className='col-4'>Packing: <span>{ReportData.PackingAmt || 0}</span></div>
                            <div className='col-4'>Freight: <span>{ReportData.FreightAmt || 0}</span></div>
                            <div className='col-4'>Insurance: <span>{ReportData.InsuranceAmt || 0}</span></div>
                            <div className='col-4'>
                                Total: <span>
                                    {ReportData.RoundOff_Sign == "+" ? (
                                        ReportData.TOTAL - ReportData.Over_All_Discount + ReportData.Additional_Charge + ReportData.RoundOff_Value + ReportData.CoolyAmt + ReportData.TCSAmt + ReportData.PackingAmt + ReportData.FreightAmt + ReportData.InsuranceAmt
                                    ) : (
                                        ReportData.TOTAL - ReportData.Over_All_Discount + ReportData.Additional_Charge - ReportData.RoundOff_Value + ReportData.CoolyAmt + ReportData.TCSAmt + ReportData.PackingAmt + ReportData.FreightAmt + ReportData.InsuranceAmt
                                    )}
                                </span>
                            </div>
                        </div>
                        {FileDetails && FileDetails.length > 0 && (
                            <Divider style={{ borderColor: '#1677ff', }} ><b style={{ fontSize: '12px' }}>Uploaded Files</b></Divider>
                        )}
                    </center>
                    <div>
                        {FileDetails && FileDetails.length > 0 && (
                            <ol>
                                {FileDetails.map((row, index) => (
                                    <li key={index}>
                                        <a href={`${IMG_BASE_URL}${row.Img_Path}`} target='_blank' rel='noopener noreferrer'>
                                            {row.Img_Name}
                                        </a>
                                    </li>
                                ))}
                            </ol>
                        )}
                    </div>
                </>
            </div>
        </>
    );
};