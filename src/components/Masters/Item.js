import React, { useEffect, useState } from 'react';
import { useNavigate } from "react-router-dom";
import { Input, Button, message, Divider, Spin, Modal, Typography, Select, Switch } from 'antd';
import { EditOutlined, PlusCircleOutlined, DownloadOutlined, SearchOutlined } from '@ant-design/icons';
import { Backdrop, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TablePagination, Paper, IconButton, CircularProgress } from '@mui/material';
import axios from 'axios';
import { BASE_URL } from "../../App.js";
import AddItemModel from './AddItemModel';
import * as XLSX from 'xlsx';

const { Text } = Typography;
const { Option } = Select;

export default function AddCustomer() {
    const navigate = useNavigate();
    const [spinning, setSpinning] = useState(false);
    const [messageApi, contextHolder] = message.useMessage();
    const [ItemListData, setItemListData] = useState([]);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [selectedItem, setselectedItem] = useState(null);
    const [checked, setChecked] = useState(true);
    const [isModalItemOpen, setIsItemModalOpen] = useState(false);
    const UserID = localStorage.getItem('UserID');
    const [rowsPerPage, setRowsPerPage] = React.useState(15);
    const [page, setPage] = React.useState(0);
    const [filteredData, setFilteredData] = useState([]);
    const [filterKeyword, setFilterKeyword] = useState('');
    const [UOMList, setUOMList] = useState([]);

    useEffect(() => {
        ItemListDataLoad();
        UOMListLoad();
    }, []);


    const UOMListLoad = () => {
        setSpinning(true);

        const datas = { type: "UOMList" }

        axios.post(BASE_URL + '/CommonApi', datas)
            .then(response => {
                setUOMList(response.data.message);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    };

    useEffect(() => {
        const filtered = ItemListData.filter((item) =>
            item.Name.toLowerCase().includes(filterKeyword.toLowerCase())
        );
        setFilteredData(filtered);
    }, [filterKeyword, ItemListData]);

    const ItemListDataLoad = () => {
        setSpinning(true);

        const datas = { type: "ItemMasterListLoad" }

        axios.post(BASE_URL + '/CommonApi', datas)
            .then(response => {
                setItemListData(response.data.message);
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
        setselectedItem(supplier);
        setIsModalVisible(true);
    };

    const updateItemListData = () => {
        if (!selectedItem.Name || !selectedItem.itemtype || !selectedItem.SGST || !selectedItem.CGST || !selectedItem.IGST) {
            AlertMsg("warning", "All fields are required!", 2);
            return;
        }

        setSpinning(true);

        const data = {
            type: "ItemUpdate",
            id: selectedItem.id,
            ItemCode: selectedItem.Code,
            ItemName: selectedItem.Name,
            ItemType: selectedItem.itemtype,
            SGST: selectedItem.SGST,
            CGST: selectedItem.CGST,
            IGST: selectedItem.IGST,
            HSNCode: selectedItem.hsncode,
            ROQ: selectedItem.ROQ,
            ROL: selectedItem.ROL,
            UOM: selectedItem.UOM,
            LoginUserName: UserID,
        };


        axios.post(BASE_URL + '/CommonApi', data)
            .then(response => {
                AlertMsg("success", "Item updated successfully!", 2);
                setIsModalVisible(false);
                ItemListDataLoad();
            })
            .catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            })
            .finally(() => {
                setSpinning(false);
            });
    };

    const handleInputChange = (e, field) => {
        const updatedSupplier = { ...selectedItem };
        updatedSupplier[field] = e.target.value;
        setselectedItem(updatedSupplier);
    };

    const handleInputChangeSelect = (value, field) => {
        setselectedItem((prevState) => ({
            ...prevState,
            [field]: value,
        }));
    };

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const toggleStatus = (item) => {
        setSpinning(true);

        const updatedStatus = item.status === 1 ? 0 : 1;

        axios.post(BASE_URL + '/CommonApi', {
            type: "UpdateItemStatus",
            id: item.id,
            status: updatedStatus,
            UserID: UserID,
        }).then(() => {
            AlertMsg("success", "Item status updated!", 2);
            setItemListData((prevData) =>
                prevData.map((i) =>
                    i.id === item.id ? { ...i, status: updatedStatus } : i
                )
            );
        }).catch((error) => {
            AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
        }).finally(() => {
            setSpinning(false);
        });
    };

    const handleExportToExcel = () => {
        const data = filteredData.map(({ id, Name, itemtype, SGST, CGST, IGST, status }) => ({ ID: id, Name, Type: itemtype, SGST, CGST, IGST, Status: status === 1 ? 'Active' : 'Inactive', }));

        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Items');
        XLSX.writeFile(workbook, 'ItemList.xlsx');
    };

    const handleFilterChange = (e) => {
        setFilterKeyword(e.target.value);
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
                        <h6><b>Items</b></h6>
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
                            icon={<PlusCircleOutlined />}
                            size="small"
                            style={{
                                backgroundColor: 'green',
                                borderColor: 'green',
                                boxShadow: '0 4px 8px rgba(0, 128, 0, 0.3)',
                            }}
                            onClick={() => setIsItemModalOpen(true)}

                        >
                            Add New Item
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
                                <TableCell><b style={{ color: 'white' }}>Item Name</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>Item Type</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>SGST</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>CGST</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>IGST</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>Status</b></TableCell>
                                <TableCell align="right"><b style={{ color: 'white' }}>Action</b></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredData && filteredData.length > 0 ? (
                                filteredData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((row, index) => (
                                    <TableRow key={index}>
                                        <TableCell>{page * rowsPerPage + index + 1}</TableCell>
                                        <TableCell>{row.Name}</TableCell>
                                        <TableCell align="right">{row.itemtype}</TableCell>
                                        <TableCell align="right">{row.SGST}</TableCell>
                                        <TableCell align="right">{row.CGST}</TableCell>
                                        <TableCell align="right">{row.IGST}</TableCell>
                                        <TableCell align="right">
                                            <Switch
                                                checked={row.status === 1}
                                                onChange={() => toggleStatus(row)}
                                                checkedChildren="Active"
                                                unCheckedChildren="InActive"
                                                style={{ backgroundColor: row.status === 1 ? "green" : "" }}
                                            />
                                        </TableCell>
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
                                    <TableCell colSpan={8} align="center">
                                        <b className='text-danger'>No Data Found.!</b>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
                <TablePagination
                    rowsPerPageOptions={[5, 10, 15, 20, 25]}
                    component="div"
                    count={ItemListData.length}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                />
            </div >

            <Modal
                visible={isModalVisible}
                onCancel={() => setIsModalVisible(false)}
                footer={null}
                width={800}
                title={
                    <center>
                        <b style={{ width: '100%', textAlign: 'center' }}>
                            Item Details
                        </b>
                    </center>
                }
            >
                {selectedItem && (
                    <div className='row'>
                        <div className='col-md-3 mb-2'>
                            <Text>Item Code:</Text>
                            <Input
                                label="Item Code"
                                value={selectedItem.Code}
                                onChange={(e) => handleInputChange(e, 'Code')}
                                style={{ width: '100%' }}
                            />
                        </div>
                        <div className='col-md-9 mb-2'>
                            <Text>Item Name:</Text>
                            <Input
                                label="Item Name"
                                value={selectedItem.Name}
                                onChange={(e) => handleInputChange(e, 'Name')}
                                style={{ width: '100%' }}
                            />
                        </div>
                        <div className='col-md-4 mb-2'>
                            <Text>Item Category:</Text>
                            <Select
                                style={{ width: '100%' }}
                                placeholder="Item Type"
                                value={selectedItem.itemtype}
                                onChange={(value) => handleInputChangeSelect(value, 'itemtype')}
                                allowClear='true'
                                options={[
                                    { value: 'nonserialnumber', label: 'Non Serial No Item' },
                                    { value: 'batchwise', label: 'Batch Item' },
                                    { value: 'serialnowise', label: 'Serial No Item' },
                                ]}
                            />
                        </div>
                        <div className='col-md-4 mb-2'>
                            <Text>HSN Code:</Text>
                            <Input
                                label="HSN Code"
                                value={selectedItem.hsncode}
                                onChange={(e) => handleInputChange(e, 'hsncode')}
                                style={{ width: '100%' }}
                            />
                        </div>
                        <div className='col-md-4 mb-2'>
                            <Text>UOM:</Text>
                            {/* <Input
                                label="UOM"
                                value={selectedItem.UOM}
                                onChange={(e) => handleInputChange(e, 'UOM')}
                                style={{ width: '100%' }}
                            /> */}
                            <Select
                                style={{ width: '100%' }}
                                placeholder="UOM"
                                value={selectedItem.UOM}
                                onChange={(value) => handleInputChangeSelect(value, 'UOM')}
                            >
                                {UOMList && UOMList.length > 0 ? (
                                    UOMList.map((row) => (
                                        <Option key={row.Value} value={row.Value} label={row.Label}>
                                            {row.Label}
                                        </Option>
                                    ))
                                ) : null}
                            </Select>
                        </div>
                        <div className='col-md-12 mb-2'>
                            <div className="row">
                                <div className="col-4">
                                    <Text>SGST:</Text>
                                    <Input
                                        label="SGST"
                                        value={selectedItem.SGST}
                                        onChange={(e) => handleInputChange(e, 'SGST')}
                                        style={{ width: '100%' }}
                                    />
                                </div>
                                <div className="col-4">
                                    <Text>CGST:</Text>
                                    <Input
                                        label="CGST"
                                        value={selectedItem.CGST}
                                        onChange={(e) => handleInputChange(e, 'CGST')}
                                        style={{ width: '100%' }}
                                    />
                                </div>
                                <div className="col-4">
                                    <Text>IGST:</Text>
                                    <Input
                                        label="IGST"
                                        value={selectedItem.IGST}
                                        onChange={(e) => handleInputChange(e, 'IGST')}
                                        style={{ width: '100%' }}
                                    />
                                </div>
                            </div>
                        </div>
                        <div className='col-md-6 mb-2'>
                            <Text>ROL:</Text>
                            <Input
                                label="ROL"
                                value={selectedItem.ROL}
                                onChange={(e) => handleInputChange(e, 'ROL')}
                                style={{ width: '100%' }}
                            />
                        </div>
                        <div className='col-md-6 mb-2'>
                            <Text>ROQ:</Text>
                            <Input
                                label="ROQ"
                                value={selectedItem.ROQ}
                                onChange={(e) => handleInputChange(e, 'ROQ')}
                                style={{ width: '100%' }}
                            />
                        </div>
                        <div style={{ marginTop: 16, textAlign: 'center' }}>
                            <Button
                                type="primary"
                                onClick={updateItemListData}
                                style={{ backgroundColor: '#4CAF50', borderColor: '#4CAF50' }}
                            >
                                Update Item Details
                            </Button>
                        </div>
                    </div>
                )}
            </Modal>

            <AddItemModel
                isModalOpen={isModalItemOpen}
                setIsModalOpen={setIsItemModalOpen}
                onItemAdded={ItemListDataLoad}
            />
        </>
    );
}
