import React, { useEffect, useState } from 'react';
import { useNavigate } from "react-router-dom";
import { Input, Button, message, Divider, Spin, Modal, Typography, Select } from 'antd';
import { EditOutlined, UserAddOutlined, DownloadOutlined, SearchOutlined } from '@ant-design/icons';
import { Backdrop, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TablePagination, Paper, CircularProgress } from '@mui/material';
import * as XLSX from 'xlsx';
import axios from 'axios';
import { BASE_URL } from "../../App.js";
import AddCustomerModal from './AddCustomerModal';

const { Text } = Typography;
const { TextArea } = Input;

export default function Customer() {
    const navigate = useNavigate();
    const [spinning, setSpinning] = useState(false);
    const [messageApi, contextHolder] = message.useMessage();
    const [CustomerData, setCustomerData] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    const [filterKeyword, setFilterKeyword] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(15);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const Name = localStorage.getItem('UserID');
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        CustomerDataLoad();
    }, []);

    const CustomerDataLoad = () => {
        setSpinning(true);

        const datas = { type: "CustomerDataLoad" };

        axios.post(BASE_URL + '/CommonApi', datas)
            .then(response => {
                setCustomerData(response.data.message);
                setFilteredData(response.data.message);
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

    const showCustomerDetails = (supplier) => {
        setSelectedCustomer(supplier);
        setIsModalVisible(true);
    };

    const updateCustomerData = () => {
        if (!selectedCustomer.name) {
            AlertMsg("warning", "Enter The Customer Name.!", 2);
            setSpinning(false);
            return false;
        } else if (!selectedCustomer.phone) {
            AlertMsg("warning", "Enter The Mobile Number.!", 2);
            setSpinning(false);
            return false;
        } else if (!selectedCustomer.address1) {
            AlertMsg("warning", "Enter The Address 1.!", 2);
            setSpinning(false);
            return false;
        } else if (!selectedCustomer.email) {
            AlertMsg("warning", "Enter The Email.!", 2);
            setSpinning(false);
            return false;
        } else if (!selectedCustomer.Pincode) {
            AlertMsg("warning", "Enter The Pincode.!", 2);
            setSpinning(false);
            return false;
        }

        setSpinning(true);

        const data = {
            type: "CustomerMasterUpdate",
            id: selectedCustomer.id,
            name: selectedCustomer.name,
            phone: selectedCustomer.phone,
            GST_No: selectedCustomer.GST_No,
            email: selectedCustomer.email,
            Pincode: selectedCustomer.Pincode,
            address1: selectedCustomer.address1,
            address2: selectedCustomer.address2,
            credit_days: selectedCustomer.credit_days,
            credit_limits: selectedCustomer.credit_limits,
            account_code: selectedCustomer.account_code,
            LedgerName: selectedCustomer.LedgerName,
            RateMapping: selectedCustomer.RateMapping,
            LoginUserName: Name,
        };

        axios.post(BASE_URL + '/CommonApi', data)
            .then(response => {
                AlertMsg("success", "Customer updated successfully!", 2);
                setIsModalVisible(false);
                CustomerDataLoad();
            })
            .catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            })
            .finally(() => {
                setSpinning(false);
            });
    };

    const handleInputChange = (e, field) => {
        const updatedCustomer = { ...selectedCustomer };
        updatedCustomer[field] = e.target.value;
        setSelectedCustomer(updatedCustomer);
    };

    const handleInputChangeSelect = (value, field) => {
        setSelectedCustomer((prevState) => ({
            ...prevState,
            [field]: value,
        }));
    };

    const handleFilterChange = (e) => {
        const keyword = e.target.value.toLowerCase();
        setFilterKeyword(keyword);
        setFilteredData(
            CustomerData.filter(customer =>
                customer.name.toLowerCase().includes(keyword) ||
                customer.phone.toLowerCase().includes(keyword)
            )
        );
        setPage(0);
    };

    const handleExportToExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(CustomerData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Customers");
        XLSX.writeFile(workbook, "Customers.xlsx");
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
                    <h6><b>Customers</b></h6>
                </Divider>
                <div className="mb-2" style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Input
                        placeholder="Search by name or phone"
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
                            icon={<UserAddOutlined />}
                            size="small"
                            style={{
                                backgroundColor: 'green',
                                borderColor: 'green',
                                marginRight: '10px',
                            }}
                            onClick={() => setIsModalOpen(true)}
                        >
                            Add Customer
                        </Button>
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
                                <TableCell align="right"><b style={{ color: 'white' }}>Advance Amount</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>Billing Rate Type</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>Mobile No</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>GST No</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>Address 1</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>Address 2</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>Action</b></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredData.length > 0 ? (
                                filteredData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((row, index) => (
                                    <TableRow key={index}>
                                        <TableCell>{page * rowsPerPage + index + 1}</TableCell>
                                        <TableCell>{row.name}</TableCell>
                                        <TableCell align="right">{(row.Advance_Amount || 0).toFixed(2)}</TableCell>
                                        <TableCell align="right">{row.RateMapping}-Rate</TableCell>
                                        <TableCell align="right">{row.phone || '-'}</TableCell>
                                        <TableCell align="right">{row.GST_No}</TableCell>
                                        <TableCell align="right">{row.address1}</TableCell>
                                        <TableCell align="right">{row.address2 || '-'}</TableCell>
                                        <TableCell align="right">
                                            <Button
                                                shape="round"
                                                icon={<EditOutlined />}
                                                size="small"
                                                style={{
                                                    color: '#fff',
                                                    backgroundColor: '#1976d2',
                                                    borderColor: '#040404',
                                                    boxShadow: '0 4px 8px rgba(0, 128, 0, 0.3)',
                                                }}
                                                onClick={() => showCustomerDetails(row)}
                                            >
                                                Edit Details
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
                    rowsPerPageOptions={[5, 10, 15, 20, 25]}
                    component="div"
                    count={filteredData.length}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                />
            </div>

            <Modal
                visible={isModalVisible}
                onCancel={() => setIsModalVisible(false)}
                footer={null}
                width={800}
                title={
                    <center>
                        <b style={{ width: '100%', textAlign: 'center' }}>
                            Customer Details
                        </b>
                    </center>
                }
            >
                {selectedCustomer && (
                    <div className="row">
                        <div className="col-md-6 mb-2">
                            <Text>Customer Name: <b className='text-danger'>*</b></Text>
                            <Input
                                label="Customer Name"
                                value={selectedCustomer.name}
                                onChange={(e) => handleInputChange(e, 'name')}
                                style={{ width: '100%' }}
                            />
                        </div>
                        <div className="col-md-6 mb-2">
                            <Text>GST No:</Text>
                            <Input
                                label="GST No"
                                value={selectedCustomer.GST_No}
                                onChange={(e) => handleInputChange(e, 'GST_No')}
                                style={{ width: '100%' }}
                            />
                        </div>
                        <div className="col-md-4 mb-2">
                            <Text>Mobile No: <b className='text-danger'>*</b></Text>
                            <Input
                                label="Mobile No"
                                value={selectedCustomer.phone}
                                onChange={(e) => handleInputChange(e, 'phone')}
                                style={{ width: '100%' }}
                            />
                        </div>
                        <div className="col-md-4 mb-2">
                            <Text>Email: <b className='text-danger'>*</b></Text>
                            <Input
                                label="Email"
                                value={selectedCustomer.email}
                                onChange={(e) => handleInputChange(e, 'email')}
                                style={{ width: '100%' }}
                            />
                        </div>
                        <div className="col-md-4 mb-2">
                            <Text>Pincode: <b className='text-danger'>*</b></Text>
                            <Input
                                label="Pincode"
                                value={selectedCustomer.Pincode}
                                onChange={(e) => handleInputChange(e, 'Pincode')}
                                style={{ width: '100%' }}
                            />
                        </div>
                        <div className="col-md-6 mb-2">
                            <Text>Address 1: <b className='text-danger'>*</b></Text>
                            <TextArea
                                rows={1}
                                label="Address 1"
                                value={selectedCustomer.address1}
                                onChange={(e) => handleInputChange(e, 'address1')}
                                style={{ width: '100%' }}
                            />
                        </div>
                        <div className="col-md-6 mb-2">
                            <Text>Address 2:</Text>
                            <TextArea
                                rows={1}
                                label="Address 2"
                                value={selectedCustomer.address2}
                                onChange={(e) => handleInputChange(e, 'address2')}
                                style={{ width: '100%' }}
                            />
                        </div>
                        <div className="col-md-6 mt-2">
                            <Text>Credit Days</Text>
                            <Input
                                placeholder="Credit Days"
                                value={selectedCustomer.credit_days}
                                onChange={(e) => handleInputChange(e, 'credit_days')}
                                allowClear
                            />
                        </div>
                        <div className="col-md-6 mt-2">
                            <Text>Credit Amount</Text>
                            <Input
                                placeholder="Credit Amount"
                                value={selectedCustomer.credit_limits}
                                onChange={(e) => handleInputChange(e, 'credit_limits')}
                                allowClear
                            />
                        </div>
                        <div className="col-md-6 mt-2">
                            <Text>Account Code</Text>
                            <Input
                                placeholder="Account Code"
                                value={selectedCustomer.account_code}
                                onChange={(e) => handleInputChange(e, 'account_code')}
                                allowClear
                                disabled
                            />
                        </div>
                        <div className="col-md-6 mt-2">
                            <Text>Ledger Name</Text>
                            <Input
                                placeholder="Ledger Name"
                                value={selectedCustomer.LedgerName}
                                onChange={(e) => handleInputChange(e, 'LedgerName')}
                                allowClear
                                disabled
                            />
                        </div>
                        <div className="col-md-12 mt-2">
                            <Text>Billing Rate Type</Text>
                            <Select
                                style={{ width: '100%' }}
                                placeholder="Billing Rate Type"
                                value={selectedCustomer.RateMapping}
                                onChange={(value) => handleInputChangeSelect(value, 'RateMapping')}
                                allowClear='true'
                                options={[
                                    { value: 'F1', label: 'F1-Rate' },
                                    { value: 'F2', label: 'F2-Rate' },
                                    { value: 'F3', label: 'F3-Rate' },
                                    { value: 'F4', label: 'F4-Rate' },
                                ]}
                            />
                        </div>
                        <div className="col-md-12 mt-2" style={{ textAlign: 'center' }}>
                            <Button
                                type="primary"
                                onClick={updateCustomerData}
                                style={{ backgroundColor: '#4CAF50', borderColor: '#4CAF50' }}
                            >
                                Update Customer
                            </Button>
                        </div>

                    </div>

                )}
            </Modal>


            <AddCustomerModal isModalOpen={isModalOpen} setIsModalOpen={setIsModalOpen} onSuccess={CustomerDataLoad} />
        </>
    );
}
