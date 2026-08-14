import React, { useEffect, useState } from 'react';
import { useNavigate } from "react-router-dom";
import { Input, Button, message, Divider, Modal, Typography } from 'antd';
import { EditOutlined, SearchOutlined, PlusCircleOutlined } from '@ant-design/icons';
import { Backdrop, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, CircularProgress, TablePagination } from '@mui/material';
import axios from 'axios';
import { BASE_URL } from "../../App.js";

const { Text } = Typography;

export default function Banks() {
    const navigate = useNavigate();
    const [spinning, setSpinning] = useState(false);
    const [messageApi, contextHolder] = message.useMessage();
    const [BankData, setBankData] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    const [isEditModalVisible, setIsEditModalVisible] = useState(false);
    const [isAddModalVisible, setIsAddModalVisible] = useState(false);
    const [selectedBank, setSelectedBank] = useState(null);
    const [newBank, setNewBank] = useState({ Name: "" });
    const [searchKeyword, setSearchKeyword] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(15);

    const UserID = localStorage.getItem('UserID');

    useEffect(() => {
        BankDataLoad();
    }, []);

    const BankDataLoad = () => {
        setSpinning(true);
        axios.post(BASE_URL + '/CommonApi', { type: "BankDataLoad" })
            .then(response => {
                setBankData(response.data.message);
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

    const showBankDetails = (bank) => {
        setSelectedBank(bank);
        setIsEditModalVisible(true);
    };

    const updateBankData = () => {
        if (!selectedBank.Name) {
            AlertMsg("warning", "Bank Name is required!", 2);
            return;
        }
        setSpinning(true);
        axios.post(BASE_URL + '/CommonApi', { type: "BankUpdate", ID: selectedBank.ID, Name: selectedBank.Name, UserID })
            .then(() => {
                AlertMsg("success", "Bank updated successfully!", 2);
                setIsEditModalVisible(false);
                BankDataLoad();
            })
            .catch((error) => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            })
            .finally(() => {
                setSpinning(false);
            });
    };

    const addBank = () => {
        if (!newBank.Name) {
            AlertMsg("warning", "Bank Name is required!", 2);
            return;
        }
        setSpinning(true);
        axios.post(BASE_URL + '/CommonApi', { type: "BankAddNew", Name: newBank.Name, UserID: UserID })
            .then(() => {
                AlertMsg("success", "Bank added successfully!", 2);
                setIsAddModalVisible(false);
                setNewBank({ Name: "" });
                BankDataLoad();
            })
            .catch((error) => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            })
            .finally(() => {
                setSpinning(false);
            });
    };

    const handleSearchChange = (e) => {
        const keyword = e.target.value.toLowerCase();
        setSearchKeyword(keyword);
        const filtered = BankData.filter(bank =>
            bank.Name.toLowerCase().includes(keyword) || bank.ID.toString().includes(keyword)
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
                    <h6><b>Banks</b></h6>
                </Divider>
                <div className="mb-2" style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Input
                        placeholder="Search by Bank ID or Name"
                        prefix={<SearchOutlined />}
                        value={searchKeyword}
                        onChange={handleSearchChange}
                        style={{ width: '300px' }}
                        allowClear
                    />
                    <Button
                        type="primary"
                        shape="round"
                        icon={<PlusCircleOutlined />}
                        size="small"
                        style={{ backgroundColor: 'green', borderColor: 'green' }}
                        onClick={() => setIsAddModalVisible(true)}
                    >
                        Add New Bank
                    </Button>
                </div>
                <TableContainer component={Paper}>
                    <Table sx={{ minWidth: 650 }} size="small">
                        <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)' }}>
                            <TableRow>
                                <TableCell><b style={{ color: 'white' }}>Bank ID</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Bank Name</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Action</b></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredData.length > 0 ? (
                                filteredData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((row, index) => (
                                    <TableRow key={index}>
                                        <TableCell>{row.ID}</TableCell>
                                        <TableCell>{row.Name}</TableCell>
                                        <TableCell>
                                            <Button
                                                shape="round"
                                                icon={<EditOutlined />}
                                                size="small"
                                                style={{ backgroundColor: '#1976d2', color: '#fff' }}
                                                onClick={() => showBankDetails(row)}
                                            >
                                                Edit
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={3}><center>No Data Found!</center></TableCell>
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

            {/* Add Bank Modal */}
            <Modal
                visible={isAddModalVisible}
                onCancel={() => setIsAddModalVisible(false)}
                footer={null}
                title="Add New Bank"
            >
                <Input
                    placeholder="Bank Name"
                    value={newBank.Name}
                    onChange={(e) => setNewBank({ Name: e.target.value })}
                />
                <Button type="primary" onClick={addBank} style={{ marginTop: '10px' }}>
                    Add Bank
                </Button>
            </Modal>

            {/* Edit Bank Modal */}
            <Modal
                visible={isEditModalVisible}
                onCancel={() => setIsEditModalVisible(false)}
                footer={null}
                title="Edit Bank Details"
            >
                {selectedBank && (
                    <>
                        <Text>Bank ID:</Text>
                        <Input value={selectedBank.ID} disabled />
                        <Text>Bank Name:</Text>
                        <Input
                            value={selectedBank.Name}
                            onChange={(e) => setSelectedBank({ ...selectedBank, Name: e.target.value })}
                        />
                        <Button type="primary" onClick={updateBankData} style={{ marginTop: '10px' }}>
                            Update Bank
                        </Button>
                    </>
                )}
            </Modal>
        </>
    );
}
