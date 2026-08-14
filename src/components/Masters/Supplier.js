import React, { useEffect, useState } from 'react';
import { useNavigate } from "react-router-dom";
import { Input, Button, message, Divider, Spin, Modal, Typography } from 'antd';
import { EditOutlined, UserAddOutlined, DownloadOutlined, SearchOutlined } from '@ant-design/icons';
import { Backdrop, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TablePagination, Paper, CircularProgress } from '@mui/material';
import * as XLSX from 'xlsx';
import axios from 'axios';
import { BASE_URL } from "../../App.js";

import AddSupplierModal from './AddSupplierModel';

const { Text } = Typography;
const { TextArea } = Input;

export default function AddCustomer() {
    const navigate = useNavigate();
    const [spinning, setSpinning] = useState(false);
    const [messageApi, contextHolder] = message.useMessage();
    const [SupplierData, setSupplierData] = useState([]);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [selectedSupplier, setSelectedSupplier] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [filteredData, setFilteredData] = useState([]);
    const [filterKeyword, setFilterKeyword] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(15);
    const Name = localStorage.getItem('UserID');

    useEffect(() => {
        SupplierDataLoad();
    }, []);

    useEffect(() => {
        const keyword = filterKeyword.toLowerCase();
        setFilteredData(
            SupplierData.filter(supplier =>
                supplier.name.toLowerCase().includes(keyword) ||
                supplier.phone.includes(keyword) ||
                supplier.gstn_code?.toLowerCase().includes(keyword)
            )
        );
    }, [SupplierData, filterKeyword]);


    const SupplierDataLoad = () => {
        setSpinning(true);

        const datas = { type: "SupplierDataLoad" }

        axios.post(BASE_URL + '/CommonApi', datas)
            .then(response => {
                setSupplierData(response.data.message);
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

    const showSupplierDetails = (supplier) => {
        setSelectedSupplier(supplier);
        setIsModalVisible(true);
    };

    const updateSupplierData = () => {
        if (!selectedSupplier.name || !selectedSupplier.phone || !selectedSupplier.address1 && !selectedSupplier.address2) {
            AlertMsg("warning", "All fields are required!", 2);
            return;
        }
        setSpinning(true);

        const data = {
            type: "SupplierMasterUpdate",
            id: selectedSupplier.id,
            name: selectedSupplier.name,
            phone: selectedSupplier.phone,
            gstn_code: selectedSupplier.gstn_code,
            emailid: selectedSupplier.emailid,
            address1: selectedSupplier.address1,
            address2: selectedSupplier.address2,
            credit_days: selectedSupplier.credit_days,
            credit_limits: selectedSupplier.credit_limits,
            ledger_name: selectedSupplier.ledger_name,
            account_ledger_name: selectedSupplier.account_ledger_name,
            account_code: selectedSupplier.account_code,
            pan_no: selectedSupplier.pan_no,
            tin_no: selectedSupplier.tin_no,
            cin_no: selectedSupplier.cin_no,
            LoginUserName: Name,
        };

        axios.post(BASE_URL + '/CommonApi', data)
            .then(response => {
                AlertMsg("success", "Supplier updated successfully!", 2);
                setIsModalVisible(false);
                SupplierDataLoad();
            })
            .catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            })
            .finally(() => {
                setSpinning(false);
            });
    };

    const handleInputChange = (e, field) => {
        const updatedSupplier = { ...selectedSupplier };
        updatedSupplier[field] = e.target.value;
        setSelectedSupplier(updatedSupplier);
    };

    const handleFilterChange = (e) => {
        const keyword = e?.target?.value?.toLowerCase() || '';
        setFilterKeyword(keyword);
        setFilteredData(
            SupplierData.filter(supplier =>
                supplier.name.toLowerCase().includes(keyword) ||
                supplier.phone.includes(keyword) ||
                supplier.gstn_code?.toLowerCase().includes(keyword)
            )
        );
        setPage(0);
    };


    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(+event.target.value);
        setPage(0);
    };

    const handleExportToExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(filteredData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Suppliers");
        XLSX.writeFile(workbook, "Suppliers.xlsx");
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
                        <h6><b>Supplier</b></h6>
                    </b>
                </Divider>
                <div className='mb-2' style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Input
                        placeholder="Search by Item Name"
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
                                boxShadow: '0 4px 8px rgba(0, 128, 0, 0.3)',
                            }}
                            onClick={() => setIsModalOpen(true)}
                        >
                            Add Supplier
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
                                <TableCell align="center"><b style={{ color: 'white' }}>Mobile No</b></TableCell>
                                <TableCell align="center"><b style={{ color: 'white' }}>GST No</b></TableCell>
                                <TableCell align="center"><b style={{ color: 'white' }}>Address 1</b></TableCell>
                                <TableCell align="center"><b style={{ color: 'white' }}>Address 2</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>Action</b></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredData && filteredData.length > 0 ? (
                                filteredData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((row, index) => (
                                    <TableRow key={index}>
                                        <TableCell>{page * rowsPerPage + index + 1}</TableCell>
                                        <TableCell>{row.name}</TableCell>
                                        <TableCell align="right">{row.Advance_Amount}</TableCell>
                                        <TableCell align="center">{row.phone}</TableCell>
                                        <TableCell align="center">{row.gstn_code}</TableCell>
                                        <TableCell align="center">{row.address1}</TableCell>
                                        <TableCell align="center">{row.address2 || '-'}</TableCell>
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
                                                onClick={() => showSupplierDetails(row)}
                                            >
                                                Edit Details
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={7}>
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
                            Supplier Details
                        </b>
                    </center>
                }
            >
                {selectedSupplier && (
                    <div className="row">
                        <div className="col-md-12 mb-2">
                            <Text>Supplier Name: <span className="text-danger"><b>*</b></span></Text>
                            <Input
                                label="Supplier Name"
                                value={selectedSupplier.name}
                                onChange={(e) => handleInputChange(e, 'name')}
                                style={{ width: '100%' }}
                            />
                        </div>
                        <div className="col-md-6 mb-2">
                            <Text>GST No:</Text>
                            <Input
                                label="GST No"
                                value={selectedSupplier.gstn_code}
                                onChange={(e) => handleInputChange(e, 'gstn_code')}
                                style={{ width: '100%' }}
                            />
                        </div>
                        <div className="col-md-6 mb-2">
                            <Text>Mobile No: <span className="text-danger"><b>*</b></span></Text>
                            <Input
                                label="Mobile No"
                                value={selectedSupplier.phone}
                                onChange={(e) => handleInputChange(e, 'phone')}
                                style={{ width: '100%' }}
                            />
                        </div>
                        <div className="col-md-12 mb-2">
                            <Text>Email:</Text>
                            <Input
                                label="Email"
                                value={selectedSupplier.emailid}
                                onChange={(e) => handleInputChange(e, 'emailid')}
                                style={{ width: '100%' }}
                            />
                        </div>
                        <div className="col-md-12 mb-2">
                            <Text>Address 1: <span className="text-danger"><b>*</b></span></Text>
                            <TextArea
                                rows={1}
                                label="Address 1"
                                value={selectedSupplier.address1}
                                onChange={(e) => handleInputChange(e, 'address1')}
                                style={{ width: '100%' }}
                            />
                        </div>
                        <div className="col-md-12 mb-2">
                            <Text>Address 2:</Text>
                            <TextArea
                                rows={1}
                                label="Address 2"
                                value={selectedSupplier.address2}
                                onChange={(e) => handleInputChange(e, 'address2')}
                                style={{ width: '100%' }}
                            />
                        </div>
                        <div className="col-md-6 mt-2">
                            <Text>Credit Days</Text>
                            <Input
                                placeholder="Credit Days"
                                value={selectedSupplier.credit_days}
                                onChange={(e) => handleInputChange(e, 'credit_days')}
                                allowClear
                            />
                        </div>
                        <div className="col-md-6 mt-2">
                            <Text>Credit Amount</Text>
                            <Input
                                placeholder="Credit Amount"
                                value={selectedSupplier.credit_limits}
                                onChange={(e) => handleInputChange(e, 'credit_limits')}
                                allowClear
                            />
                        </div>
                        <div className="col-md-6 mt-2">
                            <Text>Ledger Name</Text>
                            <Input
                                placeholder="Ledger Name"
                                value={selectedSupplier.ledger_name}
                                onChange={(e) => handleInputChange(e, 'ledger_name')}
                                allowClear
                                disabled
                            />
                        </div>
                        <div className="col-md-6 mt-2">
                            <Text>Account Ledger Name</Text>
                            <Input
                                placeholder="Account Ledger Name"
                                value={selectedSupplier.account_ledger_name}
                                onChange={(e) => handleInputChange(e, 'account_ledger_name')}
                                allowClear
                                disabled
                            />
                        </div>
                        <div className="col-md-6 mt-2">
                            <Text>Account Code</Text>
                            <Input
                                placeholder="Account Code"
                                value={selectedSupplier.account_code}
                                onChange={(e) => handleInputChange(e, 'account_code')}
                                allowClear
                                disabled
                            />
                        </div>
                        <div className="col-md-6 mt-2">
                            <Text>Pan Number</Text>
                            <Input
                                placeholder="Pan Number"
                                value={selectedSupplier.pan_no}
                                onChange={(e) => handleInputChange(e, 'pan_no')}
                                allowClear
                            />
                        </div>
                        <div className="col-md-6 mt-2">
                            <Text>Tin Number</Text>
                            <Input
                                placeholder="Tin Number"
                                value={selectedSupplier.tin_no}
                                onChange={(e) => handleInputChange(e, 'tin_no')}
                                allowClear
                            />
                        </div>
                        <div className="col-md-6 mt-2">
                            <Text>Cin Number</Text>
                            <Input
                                placeholder="Cin Number"
                                value={selectedSupplier.cin_no}
                                onChange={(e) => handleInputChange(e, 'cin_no')}
                                allowClear
                            />
                        </div>
                        <div className="col-md-12 mt-2" style={{ textAlign: 'center' }}>
                            <Button
                                type="primary"
                                onClick={updateSupplierData}
                                style={{ backgroundColor: '#4CAF50', borderColor: '#4CAF50' }}
                            >
                                Update Supplier
                            </Button>
                        </div>

                    </div>

                )}
            </Modal>
            <AddSupplierModal isModalOpen={isModalOpen} setIsModalOpen={setIsModalOpen} onSuccess={SupplierDataLoad} />
        </>
    );
}
