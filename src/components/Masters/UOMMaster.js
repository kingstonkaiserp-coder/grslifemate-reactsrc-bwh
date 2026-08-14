import React, { useEffect, useState } from 'react';
import { useNavigate } from "react-router-dom";
import { Input, Button, message, Divider, Modal, Typography, Switch } from 'antd';
import { EditOutlined, UserAddOutlined, SearchOutlined } from '@ant-design/icons';
import StraightenIcon from '@mui/icons-material/Straighten';
import { Backdrop, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, CircularProgress, TablePagination } from '@mui/material';
import axios from 'axios';
import { BASE_URL } from "../../App.js";

const { Text } = Typography;
const { TextArea } = Input;

export default function AddCustomer() {
    const navigate = useNavigate();
    const [spinning, setSpinning] = useState(false);
    const [messageApi, contextHolder] = message.useMessage();
    const [UOMListData, setUOMListData] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    const [searchKeyword, setSearchKeyword] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    const UserName = localStorage.getItem('UserName');

    useEffect(() => {
        UserDataLoad();
    }, []);

    const UserDataLoad = () => {
        setSpinning(true);
        axios.post(BASE_URL + '/CommonApi', { type: "UOMMasterListLoad" })
            .then(response => {
                setUOMListData(response.data.message);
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
        const filtered = UOMListData.filter(supplier =>
            supplier.UOM.toLowerCase().includes(keyword) ||
            supplier.UOM_DES.toLowerCase().includes(keyword)
        );
        setFilteredData(filtered);
    };

    const handlePageChange = (event, newPage) => {
        setPage(newPage);
    };

    const handleRowsPerPageChange = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };


    const [isModalVisible, setIsModalVisible] = useState(false);
    const [uom, setUOM] = useState('');
    const [uomDes, setUOMDes] = useState('');

    const showModal = () => {
        setUOM('');
        setUOMDes('');
        setIsModalVisible(true);
    };

    const handleOk = () => {
        if (!uom || !uomDes) {
            AlertMsg("warning", "Please fill in both fields", 2);
            return;
        }

        setSpinning(true);

        axios.post(BASE_URL + '/CommonApi', {
            type: "NewUOMInsert",
            UOM: uom,
            UOM_DES: uomDes,
            UserName: UserName
        })
            .then(() => {
                AlertMsg("success", "UOM added successfully", 2);
                setIsModalVisible(false);
                UserDataLoad();
            })
            .catch((err) => {
                AlertMsg("error", err?.response?.data?.message || "Failed to add UOM", 2);
            })
            .finally(() => {
                setSpinning(false);
            });
    };

    const handleCancel = () => {
        setIsModalVisible(false);
    };

    const handleStatusToggle = (uom, UOM_DES, currentStatus) => {
        setSpinning(true);

        axios.post(BASE_URL + '/CommonApi', {
            type: "UOMStatusUpdate",
            UOM: uom,
            UOM_DES: UOM_DES,
            IsActive: currentStatus === 1 ? 0 : 1,
            Modified_By: UserName
        })
            .then(() => {
                AlertMsg("success", "Status updated", 2);
                UserDataLoad(); // refresh table
            })
            .catch((err) => {
                AlertMsg("error", err?.response?.data?.message || "Failed to update status", 2);
            })
            .finally(() => {
                setSpinning(false);
            });
    };

    return (
        <>
            {contextHolder}
            <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={spinning}>
                <CircularProgress color="inherit" />
            </Backdrop>
            <div className="m-4">
                <Divider style={{ borderColor: '#1677ff' }}>
                    <h6><b>UOM Master</b></h6>
                </Divider>
                <div className="mb-2" style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Input
                        placeholder="Search by UOM OR UOM Description"
                        prefix={<SearchOutlined />}
                        value={searchKeyword}
                        onChange={handleSearchChange}
                        style={{ width: '300px' }}
                        allowClear
                    />
                    <Button
                        type="primary"
                        shape="round"
                        icon={<StraightenIcon />}
                        size="small"
                        style={{ backgroundColor: 'green', borderColor: 'green' }}
                        onClick={showModal}
                    >
                        Add UOM
                    </Button>

                </div>
                <TableContainer component={Paper}>
                    <Table sx={{ minWidth: 650 }} size="small">
                        <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)' }}>
                            <TableRow>
                                <TableCell><b style={{ color: 'white' }}>S.No</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>UOM</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>UOM Description</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Status</b></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredData.length > 0 ? (
                                filteredData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((row, index) => (
                                    <TableRow key={index}>
                                        <TableCell>{index + 1}</TableCell>
                                        <TableCell>{row.UOM}</TableCell>
                                        <TableCell>{row.UOM_DES}</TableCell>
                                        <TableCell>
                                            <Switch
                                                checked={row.IsActive === 1}
                                                onChange={() => handleStatusToggle(row.UOM, row.UOM_DES, row.IsActive)}
                                                checkedChildren="Active"
                                                unCheckedChildren="InActive"
                                            />
                                        </TableCell>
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
                        rowsPerPageOptions={[5, 10, 15]}
                        component="div"
                        count={filteredData.length}
                        rowsPerPage={rowsPerPage}
                        page={page}
                        onPageChange={handlePageChange}
                        onRowsPerPageChange={handleRowsPerPageChange}
                    />
                </TableContainer>
            </div>


            <Modal
                title="Add UOM"
                open={isModalVisible}
                onOk={handleOk}
                onCancel={handleCancel}
                okText="Save"
                cancelText="Cancel"
            >
                <div className="mb-3">
                    <label>UOM</label>
                    <Input
                        placeholder="Enter UOM (e.g., KG)"
                        value={uom}
                        onChange={(e) => setUOM(e.target.value)}
                    />
                </div>
                <div>
                    <label>UOM Description</label>
                    <Input
                        placeholder="Enter Description (e.g., KG - Kilogram)"
                        value={uomDes}
                        onChange={(e) => setUOMDes(e.target.value)}
                    />
                </div>
            </Modal>

        </>
    );
}
