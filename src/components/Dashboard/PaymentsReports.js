import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMediaQuery } from '@mui/material';
import { Button, Modal, message, Typography, Spin, Select, Card, Divider } from 'antd';
import { Backdrop, Paper, CircularProgress, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, useTheme } from '@mui/material';
import 'antd/dist/reset.css';
import axios from 'axios';
import { BASE_URL } from '../../App';

import CName from './CName'

const { Text } = Typography;
const { Option } = Select;

function App() {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    const [openModal, setOpenModal] = useState(null);
    const navigate = useNavigate();
    const [messageApi, contextHolder] = message.useMessage();
    const [spinning, setSpinning] = useState(false);
    const [ShowLoader, setShowLoader] = useState(false);
    const [TableReportData, setTableReportData] = useState([]);
    const [OverAllOutstanding, setOverAllOutstanding] = useState([]);
    const [MainTableData, setMainTableData] = useState([]);

    const [filter1, setFilter1] = useState({
        selectedHeading: null,
        selectedRowValue: null,
        rowDataOptions: []
    });

    const [filter2, setFilter2] = useState({
        selectedHeading: null,
        selectedRowValue: null,
        rowDataOptions: []
    });

    const keyMap = {
        "User Type": "UserType",
        "Name": "Name",
        "Payment Type": "PaymentType",
        "Payment Module": "PaymentModule",
        "Pending Amount": "PendingAmount",
        "Days Count": "Days",
    };

    const keyMap2 = {
        "User Type": "UserType",
        "Name": "Name",
        "Out Standing Amount": "OutStandingAmount"
    };

    useEffect(() => {
        ModelDataLoad();
    }, []);

    useEffect(() => {
        if (openModal) {
            ModelDataLoad();
            setFilter1({ selectedHeading: null, selectedRowValue: null, rowDataOptions: [] });
            setFilter2({ selectedHeading: null, selectedRowValue: null, rowDataOptions: [] });
        }
    }, [openModal]);

    useEffect(() => {
        if (filter1.selectedHeading && TableReportData.length > 0) {
            const colKey = keyMap[filter1.selectedHeading];
            const uniqueValues = [...new Set(TableReportData.map(row => row[colKey]))];
            setFilter1(prev => ({ ...prev, rowDataOptions: uniqueValues }));
        } else {
            setFilter1(prev => ({ ...prev, rowDataOptions: [] }));
        }
    }, [filter1.selectedHeading, TableReportData]);

    useEffect(() => {
        if (filter2.selectedHeading && OverAllOutstanding.length > 0) {
            const colKey = keyMap2[filter2.selectedHeading];
            const uniqueValues = [...new Set(OverAllOutstanding.map(row => row[colKey]))];
            setFilter2(prev => ({ ...prev, rowDataOptions: uniqueValues }));
        } else {
            setFilter2(prev => ({ ...prev, rowDataOptions: [] }));
        }
    }, [filter2.selectedHeading, OverAllOutstanding]);

    const filteredTableData1 = TableReportData.filter(row => {
        if (filter1.selectedHeading && filter1.selectedRowValue) {
            const key = keyMap[filter1.selectedHeading];
            return String(row[key]) === String(filter1.selectedRowValue);
        }
        return true;
    });

    const filteredTableData2 = OverAllOutstanding.filter(row => {
        if (filter2.selectedHeading && filter2.selectedRowValue) {
            const key = keyMap2[filter2.selectedHeading];
            return String(row[key]) === String(filter2.selectedRowValue);
        }
        return true;
    });

    const showModal = (key) => setOpenModal(key);
    const handleClose = () => setOpenModal(null);

    const AlertMsg = (type, msg, duration) => {
        messageApi.open({ type, content: msg, duration });
    };

    const ModelDataLoad = () => {
        setShowLoader(true);
        axios.post(BASE_URL + '/DashboardApi', { type: "DashBoardPaymentReportDataLoad" })
            .then(response => {
                setTableReportData(response.data.message.ReportData);
                setOverAllOutstanding(response.data.message.OutstandingAmount);
                setMainTableData(response.data.message.MainTableData);
            }).catch((error) => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setShowLoader(false);
            });
    };

    const css = `
    .grid-title { font-size: 12px; margin-bottom: 10px; font-weight: 600; color: #2c3e50; text-align: center; }
    `;

    return (
        <>
            {contextHolder}
            <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={spinning}>
                <CircularProgress color="inherit" />
            </Backdrop>

            <div style={{
                display: 'grid',
                gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)',
                gap: '20px',
                padding: '20px',
            }}>
                {/* Table Section */}
                <Paper elevation={3} style={{
                    width: '100%',
                    padding: '20px',
                    borderRadius: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '16px',
                    transition: '0.3s',
                }}>
                    <Spin spinning={ShowLoader}>
                        <TableContainer component={Paper} elevation={0} style={{ maxHeight: '500px', overflowY: 'auto', borderRadius: '8px' }}>
                            <h2 className="grid-title" style={{ textAlign: 'center', marginBottom: 16, color: '#4a4a4a' }}>
                                <u>Outstanding Amount</u>
                            </h2>
                            <Table size="small">
                                <TableHead style={{ background: 'linear-gradient(90deg, #7b81ec, #3bd1d3)' }}>
                                    <TableRow>
                                        <TableCell align="center" style={{ color: 'white' }}>S.No</TableCell>
                                        {/* <TableCell align="center" style={{ color: 'white' }}>User Type</TableCell>
                                        <TableCell align="center" style={{ color: 'white' }}>Name</TableCell> */}
                                        <TableCell align="right" style={{ color: 'white' }}>Pending Amount</TableCell>
                                        <TableCell align="center" style={{ color: 'white' }}>Days Count</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {MainTableData.length > 0 ? (
                                        MainTableData.map((row, index) => (
                                            <TableRow key={index}>
                                                <TableCell align="center">{index + 1}</TableCell>
                                                {/* <TableCell align="center">{row.UserType}</TableCell>
                                                <TableCell align="center">{row.Name}</TableCell> */}
                                                {row.Days === "120+ Days" ? (
                                                    <TableCell align="right"><span className='text-danger'>{(row.PendingAmount || 0).toFixed(2)}</span></TableCell>
                                                ) : (
                                                    <TableCell align="right">{(row.PendingAmount || 0).toFixed(2)}</TableCell>
                                                )}
                                                <TableCell align="center">{row.Days}</TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={5}>
                                                <div style={{ textAlign: 'center', color: 'red', fontWeight: 'bold' }}>
                                                    No Data Found.!
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                        <br />
                        <center>
                            <span>View: <span onClick={() => { showModal("m1") }} className='text-primary' style={{ fontSize: '11px', cursor: 'pointer' }}>Payment Summary by Date Range</span></span>
                            <br />
                            <span>View: <span onClick={() => { showModal("m2") }} className='text-primary' style={{ fontSize: '11px', cursor: 'pointer' }}>Outstanding Amount</span></span>&emsp;
                        </center>
                    </Spin>
                </Paper>

                {/* Cards Section */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', gridColumn: isMobile ? '1' : 'span 2' }}>
                    {[
                        { title: 'Payment Summary by Date Range', modalId: 'm1' },
                        { title: 'Outstanding Amount', modalId: 'm2' },
                    ].map(({ title, modalId }) => (
                        <Card
                            key={modalId}
                            hoverable
                            onClick={() => showModal(modalId)}
                            style={{
                                width: '100%',
                                boxShadow: '0 6px 15px rgba(0, 0, 0, 0.4)',
                                borderRadius: '12px',
                                textAlign: 'center',
                                background: 'linear-gradient(145deg, rgb(128, 68, 192) 0%, rgb(70, 120, 206) 100%)',
                                color: '#fff',
                                // padding: '20px',
                                // fontWeight: 500,
                                // fontSize: '16px',
                                transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'scale(1.03)';
                                e.currentTarget.style.boxShadow = '0 10px 20px rgba(0, 0, 0, 0.25)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'scale(1)';
                                e.currentTarget.style.boxShadow = '0 6px 15px rgba(0, 0, 0, 0.4)';
                            }}
                        >
                            {title}
                        </Card>
                    ))}

                    <CName />
                </div>
            </div>

            {/* Modal 1 - Payment Summary */}
            <Modal title={<center>Payment Summary by Date Range</center>} open={openModal === 'm1'} onCancel={handleClose} footer={null} width={1200}>
                <Divider />
                <div style={{ display: 'flex', gap: '20px', marginBottom: '10px' }}>
                    <Select
                        allowClear
                        style={{ width: 200 }}
                        placeholder="Select Heading"
                        value={filter1.selectedHeading}
                        onChange={(value) => setFilter1(prev => ({ ...prev, selectedHeading: value, selectedRowValue: null }))}
                    >
                        {Object.keys(keyMap).map((heading) => (
                            <Option key={heading} value={heading}>{heading}</Option>
                        ))}
                    </Select>

                    {filter1.selectedHeading && (
                        <Select
                            allowClear
                            style={{ width: 200 }}
                            placeholder="Select Value"
                            value={filter1.selectedRowValue}
                            onChange={(value) => setFilter1(prev => ({ ...prev, selectedRowValue: value }))}
                        >
                            {filter1.rowDataOptions.map((val, i) => (
                                <Option key={i} value={val}>{val}</Option>
                            ))}
                        </Select>
                    )}

                    <Button type="primary" onClick={() => setFilter1({ selectedHeading: null, selectedRowValue: null, rowDataOptions: [] })}>Reset Filters</Button>
                </div>

                <Spin spinning={ShowLoader}>
                    <TableContainer component={Paper} style={{ maxHeight: '600px', overflowY: 'auto', borderRadius: '8px' }}>
                        <Table size="small">
                            <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)' }}>
                                <TableRow>
                                    <TableCell align="center"><b style={{ color: 'white' }}>S.No</b></TableCell>
                                    <TableCell align="center"><b style={{ color: 'white' }}>User Type</b></TableCell>
                                    <TableCell align="center"><b style={{ color: 'white' }}>Name</b></TableCell>
                                    <TableCell align="center"><b style={{ color: 'white' }}>Payment Type</b></TableCell>
                                    <TableCell align="center"><b style={{ color: 'white' }}>Payment Module</b></TableCell>
                                    <TableCell align="right"><b style={{ color: 'white' }}>Pending Amount</b></TableCell>
                                    <TableCell align="right"><b style={{ color: 'white' }}>Days Count</b></TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {filteredTableData1.length > 0 ? filteredTableData1.map((row, index) => (
                                    <TableRow key={index}>
                                        <TableCell align="center">{index + 1}</TableCell>
                                        <TableCell align="center">{row.UserType}</TableCell>
                                        <TableCell align="center">{row.Name}</TableCell>
                                        <TableCell align="center">{row.PaymentType}</TableCell>
                                        <TableCell align="center">{row.PaymentModule}</TableCell>
                                        <TableCell align="right">{(row.PendingAmount || 0).toFixed(2)}</TableCell>
                                        <TableCell align="right">{row.Days}</TableCell>
                                    </TableRow>
                                )) : (
                                    <TableRow>
                                        <TableCell colSpan={7}><center><b>No Data Found.!</b></center></TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Spin>
            </Modal>

            {/* Modal 2 - Outstanding Amount */}
            <Modal title={<center>Outstanding Amount</center>} open={openModal === 'm2'} onCancel={handleClose} footer={null} width={1200}>
                <Divider />
                <div style={{ display: 'flex', gap: '20px', marginBottom: '10px' }}>
                    <Select
                        allowClear
                        style={{ width: 200 }}
                        placeholder="Select Heading"
                        value={filter2.selectedHeading}
                        onChange={(value) => setFilter2(prev => ({ ...prev, selectedHeading: value, selectedRowValue: null }))}
                    >
                        {Object.keys(keyMap2).map((heading) => (
                            <Option key={heading} value={heading}>{heading}</Option>
                        ))}
                    </Select>

                    {filter2.selectedHeading && (
                        <Select
                            allowClear
                            style={{ width: 200 }}
                            placeholder="Select Value"
                            value={filter2.selectedRowValue}
                            onChange={(value) => setFilter2(prev => ({ ...prev, selectedRowValue: value }))}
                        >
                            {filter2.rowDataOptions.map((val, i) => (
                                <Option key={i} value={val}>{val}</Option>
                            ))}
                        </Select>
                    )}

                    <Button type="primary" onClick={() => setFilter2({ selectedHeading: null, selectedRowValue: null, rowDataOptions: [] })}>Reset Filters</Button>
                </div>

                <Spin spinning={ShowLoader}>
                    <TableContainer component={Paper} style={{ maxHeight: '600px', overflowY: 'auto', borderRadius: '8px' }}>
                        <Table size="small">
                            <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)' }}>
                                <TableRow>
                                    <TableCell align="center"><b style={{ color: 'white' }}>S.No</b></TableCell>
                                    <TableCell align="center"><b style={{ color: 'white' }}>User Type</b></TableCell>
                                    <TableCell align="center"><b style={{ color: 'white' }}>Name</b></TableCell>
                                    <TableCell align="right"><b style={{ color: 'white' }}>Out Standing Amount</b></TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {filteredTableData2.length > 0 ? filteredTableData2.map((row, index) => (
                                    <TableRow key={index}>
                                        <TableCell align="center">{index + 1}</TableCell>
                                        <TableCell align="center">{row.UserType}</TableCell>
                                        <TableCell align="center">{row.Name}</TableCell>
                                        <TableCell align="right">{(row.OutStandingAmount || 0).toFixed(2)}</TableCell>
                                    </TableRow>
                                )) : (
                                    <TableRow>
                                        <TableCell colSpan={4}><center><b>No Data Found.!</b></center></TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Spin>
            </Modal>

            <style>{css}</style>
        </>
    );
}

export default App;
