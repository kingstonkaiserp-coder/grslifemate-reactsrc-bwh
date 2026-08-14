import React, { useEffect, useState } from 'react';
import { Input, Button, message, Divider, Spin, Typography } from 'antd';
import { DownloadOutlined, SearchOutlined } from '@ant-design/icons';
import { Backdrop, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, CircularProgress, TablePagination } from '@mui/material';
import * as XLSX from 'xlsx';
import axios from "axios";
import { BASE_URL } from "../../App.js";

const { Text } = Typography;

export default function LoginLogs() {
    const [spinning, setSpinning] = useState(false);
    const [messageApi, contextHolder] = message.useMessage();
    const [logsData, setLogsData] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    const [searchKeyword, setSearchKeyword] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(15);

    useEffect(() => {
        loadLogs();
    }, []);

    const loadLogs = () => {
        setSpinning(true);
        axios.get(BASE_URL +'/Login_logs')
            .then(response => {
                // If backend returns {status: true, data: [...]}, handle it, or standard array
                const data = Array.isArray(response.data) ? response.data : (response.data.data || []);
                setLogsData(data);
                setFilteredData(data);
            })
            .catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching login logs", 2);
            })
            .finally(() => {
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

    const handleSearchChange = (e) => {
        const keyword = e.target.value.toLowerCase();
        setSearchKeyword(keyword);
        const filtered = logsData.filter(item =>
            (item.username || '').toLowerCase().includes(keyword) ||
            (item.ip_address || '').toLowerCase().includes(keyword) ||
            (item.browser || '').toLowerCase().includes(keyword) ||
            (item.os || '').toLowerCase().includes(keyword) ||
            (item.status || '').toLowerCase().includes(keyword)
        );
        setPage(0);
        setFilteredData(filtered);
    };

    const handlePageChange = (event, newPage) => {
        setPage(newPage);
    };

    const handleRowsPerPageChange = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const downloadExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(logsData.map(log => ({
            "Log ID": log.id,
            "Username": log.username,
            "IP Address": log.ip_address,
            "Browser": log.browser,
            "OS": log.os,
            "Device": log.device,
            "Status": log.status,
            "Login Time": log.login_time ? new Date(log.login_time).toLocaleString() : '',
            "Logout Time": log.logout_time ? new Date(log.logout_time).toLocaleString() : 'N/A',
        })));
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "LoginLogs");
        XLSX.writeFile(workbook, "UserLoginLogs.xlsx");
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
                        <h6><b>User Login Logs</b></h6>
                    </b>
                </Divider>
                <div className='mb-2' style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Input
                        placeholder="Search by Username, IP, OS, Status..."
                        prefix={<SearchOutlined />}
                        value={searchKeyword}
                        onChange={handleSearchChange}
                        style={{ width: '300px' }}
                        allowClear
                    />
                    <div>
                        <Button
                            type="primary"
                            shape="round"
                            icon={<DownloadOutlined />}
                            size="small"
                            onClick={downloadExcel}
                            style={{
                                backgroundColor: '#1677ff',
                                borderColor: '#1677ff',
                            }}
                        >
                            Download Excel
                        </Button>
                    </div>
                </div>
                <TableContainer component={Paper}>
                    <Table sx={{ minWidth: 650 }} size="small" aria-label="login logs table">
                        <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)' }}>
                            <TableRow>
                                <TableCell><b style={{ color: 'white' }}>Log ID</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Username</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>IP Address</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Browser</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>OS / Device</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Status</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Login Time</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Logout Time</b></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredData.length > 0 ? (
                                filteredData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((row, index) => (
                                    <TableRow key={index}>
                                        <TableCell>{row.id}</TableCell>
                                        <TableCell><b className="text-primary">{row.username}</b></TableCell>
                                        <TableCell>{row.ip_address}</TableCell>
                                        <TableCell>{row.browser}</TableCell>
                                        <TableCell>{row.os} ({row.device})</TableCell>
                                        <TableCell>
                                            <span className={`badge px-2 py-1 ${row.status?.toLowerCase() === 'success' || row.status?.toLowerCase() === 'login'
                                                ? 'bg-success'
                                                : 'bg-danger'
                                                }`}>
                                                {row.status}
                                            </span>
                                        </TableCell>
                                        <TableCell>{row.login_time ? new Date(row.login_time).toLocaleString() : ''}</TableCell>
                                        <TableCell>{row.logout_time ? new Date(row.logout_time).toLocaleString() : <span className="text-muted">Active Session</span>}</TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={8}>
                                        <center>
                                            <b className='text-danger'>No Login Logs Found.!</b>
                                        </center>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                    <TablePagination
                        rowsPerPageOptions={[5, 10, 15, 20, 25]}
                        component="div"
                        count={filteredData.length}
                        rowsPerPage={rowsPerPage}
                        page={page}
                        onPageChange={handlePageChange}
                        onRowsPerPageChange={handleRowsPerPageChange}
                    />
                </TableContainer>
            </div>
        </>
    );
}
