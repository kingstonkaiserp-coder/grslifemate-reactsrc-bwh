import React, { useEffect, useState } from 'react';
import { useNavigate } from "react-router-dom";
import { Input, Button, message, Divider, Spin, Modal, Typography, Avatar } from 'antd';
import { Payments as PaymentsIcon } from '@mui/icons-material';
import { Backdrop, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TablePagination, Paper, CircularProgress } from '@mui/material';
import * as XLSX from 'xlsx';

import { EditOutlined, UserAddOutlined, DownloadOutlined, SearchOutlined } from '@ant-design/icons';
import axios from 'axios';
import { BASE_URL } from "../../App.js";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable"

const { Text } = Typography;
const { TextArea } = Input;

export default function SupplierSettlement() {
    const navigate = useNavigate();
    const [spinning, setSpinning] = useState(false);
    const [messageApi, contextHolder] = message.useMessage();
    const [SettlementData, setSettlementData] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    const [filterKeyword, setFilterKeyword] = useState(null);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(15);

    const UserID = localStorage.getItem('UserID');
    const UserLocation = localStorage.getItem('UserLocation');

    useEffect(() => {
        TempBillsLoad();
    }, []);

    useEffect(() => {
        setFilteredData(SettlementData);
    }, [SettlementData]);

    const TempBillsLoad = () => {
        setSpinning(true);

        const datas = { type: "SupplierSettlementLoad" }

        axios.post(BASE_URL + '/SettlementEntryApi', datas)
            .then(response => {
                setSettlementData(response.data.message);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    };

    const AlertMsg = (type, msg, duration) => {
        messageApi.open({
            type: type,
            content: msg,
            duration: duration,
        });
    };

    const handleFilterChange = (e) => {
        const keyword = e.target.value.toLowerCase();
        setFilterKeyword(keyword);
        setFilteredData(
            SettlementData.filter(data =>
                data.Name.toLowerCase().includes(keyword) ||
                data.MobileNo.includes(keyword) ||
                String(data.Amount).includes(keyword) ||
                String(data.ReceivedAmount).includes(keyword) ||
                String(data.BalanceAmount).includes(keyword) ||
                String(data.AvailableAdvance).includes(keyword)
            )
        );
    };

    const handleExportToExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(SettlementData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "SupplierSettlement");
        XLSX.writeFile(workbook, "SupplierSettlements.xlsx");
    };

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };


    return (
        <>
            {contextHolder}
            <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={spinning} >
                <CircularProgress color="inherit" />
            </Backdrop>
            <div className="m-4">
                <Divider style={{ borderColor: '#1677ff' }}>
                    <b style={{ fontSize: '12px' }}>
                        <h6><b>Supplier Settlement List</b></h6>
                    </b>
                </Divider>
                <div className="mb-2" style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Input
                        placeholder="Enter To Search"
                        value={filterKeyword}
                        onChange={handleFilterChange}
                        style={{ width: '300px' }}
                        allowClear
                        prefix={<SearchOutlined style={{ color: 'rgba(0,0,0,0.45)' }} />}
                    />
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
                <TableContainer component={Paper}>
                    <Table sx={{ minWidth: 650 }} size="small" aria-label="a dense table">
                        <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)', }}>
                            <TableRow>
                                <TableCell><b style={{ color: 'white' }}>S.No</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Name</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>MobileNo</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Amount</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Received Amount</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Balance Amount</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Available Advance</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Action</b></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredData && filteredData.length > 0 ? (
                                filteredData.map((row, index) => (
                                    <TableRow key={index}>
                                        <TableCell>{index + 1}</TableCell>
                                        <TableCell>{row.Name}</TableCell>
                                        <TableCell>{row.MobileNo}</TableCell>
                                        <TableCell>{(row.Amount || 0).toLocaleString('en-IN', { currency: 'INR' })}</TableCell>
                                        <TableCell>{(row.ReceivedAmount || 0).toLocaleString('en-IN', { currency: 'INR' })}</TableCell>
                                        <TableCell>{(row.BalanceAmount || 0).toLocaleString('en-IN', { currency: 'INR' })}</TableCell>
                                        <TableCell>{(row.AvailableAdvance || 0).toLocaleString('en-IN', { currency: 'INR' })}</TableCell>
                                        <TableCell>
                                            <Button
                                                shape="round"
                                                icon={<PaymentsIcon />}
                                                size="small"
                                                style={{
                                                    color: '#fff',
                                                    backgroundColor: '#1976d2',
                                                    borderColor: '#040404',
                                                    boxShadow: '0 4px 8px rgba(0, 128, 0, 0.3)',
                                                }}
                                                onClick={() => navigate('/SupplierSettlementEntry',
                                                    {
                                                        state: {
                                                            SupplierId: row.SupplierId,
                                                            SupplierName: row.Name,
                                                            Amount: row.Amount,
                                                            ReceivedAmount: row.ReceivedAmount,
                                                            BalanceAmount: row.BalanceAmount,
                                                        }
                                                    }
                                                )}
                                            >
                                                <b>Make Payment</b>
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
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
                <TablePagination
                    rowsPerPageOptions={[5, 10, 15]}
                    component="div"
                    count={filteredData.length}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                />
            </div>
        </>
    );
}
