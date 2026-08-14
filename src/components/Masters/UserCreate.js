import React, { useEffect, useState } from 'react';
import { useNavigate } from "react-router-dom";
import { Input, Button, message, Divider, Modal, Typography } from 'antd';
import { EditOutlined, UserAddOutlined, SearchOutlined } from '@ant-design/icons';
import { Backdrop, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, CircularProgress, TablePagination } from '@mui/material';
import axios from 'axios';
import { BASE_URL } from "../../App.js";

const { Text } = Typography;
const { TextArea } = Input;

export default function AddCustomer() {
    const navigate = useNavigate();
    const [spinning, setSpinning] = useState(false);
    const [messageApi, contextHolder] = message.useMessage();
    const [SupplierData, setSupplierData] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    const [searchKeyword, setSearchKeyword] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(15);

    const Name = localStorage.getItem('NAME');

    useEffect(() => {
        UserDataLoad();
    }, []);

    const UserDataLoad = () => {
        setSpinning(true);
        axios.post(BASE_URL + '/CommonApi', { type: "UserDataListLoad" })
            .then(response => {
                setSupplierData(response.data.message);
                setFilteredData(response.data.message);
            })
            .catch((error) => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            })
            .finally(() => {
                setSpinning(false);
            });
    };

    const AlertMsg = (type, msg, duration) => {
        messageApi.open({ type, content: msg, duration });
    };

    const handleSearchChange = (e) => {
        const keyword = e.target.value.toLowerCase();
        setSearchKeyword(keyword);
        const filtered = SupplierData.filter(supplier =>
            supplier.name.toLowerCase().includes(keyword) ||
            supplier.email.toLowerCase().includes(keyword) ||
            supplier.location.toLowerCase().includes(keyword)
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


    return (
        <>
            {contextHolder}
            <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={spinning}>
                <CircularProgress color="inherit" />
            </Backdrop>
            <div className="m-4">
                <Divider style={{ borderColor: '#1677ff' }}>
                    <h6><b>User</b></h6>
                </Divider>
                <div className="mb-2" style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Input
                        placeholder="Search by Name, Email, or Location"
                        prefix={<SearchOutlined />}
                        value={searchKeyword}
                        onChange={handleSearchChange}
                        style={{ width: '300px' }}
                        allowClear
                    />
                    <Button
                        type="primary"
                        shape="round"
                        icon={<UserAddOutlined />}
                        size="small"
                        style={{ backgroundColor: 'green', borderColor: 'green' }}
                        onClick={() => navigate('/Add_User')}
                    >
                        Add User
                    </Button>
                </div>
                <TableContainer component={Paper}>
                    <Table sx={{ minWidth: 650 }} size="small">
                        <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)' }}>
                            <TableRow>
                                <TableCell><b style={{ color: 'white' }}>User ID</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Name</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Email</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Location</b></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredData.length > 0 ? (
                                filteredData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((row, index) => (
                                    <TableRow key={index}>
                                        <TableCell>{row.id}</TableCell>
                                        <TableCell>{row.name}</TableCell>
                                        <TableCell>{row.email}</TableCell>
                                        <TableCell>{row.location}</TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={5}><center>No Data Found!</center></TableCell>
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
