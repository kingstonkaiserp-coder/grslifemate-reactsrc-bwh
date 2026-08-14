import React, { useEffect, useState } from 'react';
import { useNavigate } from "react-router-dom";
import { Input, Button, message, Divider, Modal, Typography, Select } from 'antd';
import { PlusCircleOutlined, MinusCircleOutlined, DownloadOutlined } from '@ant-design/icons';
import { Backdrop, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, CircularProgress, TablePagination } from '@mui/material';
import axios from 'axios';
import * as XLSX from 'xlsx';
import { BASE_URL } from "../../App.js";

const { Text } = Typography;
const { Option } = Select;

export default function AccountGroupMaster() {
    const navigate = useNavigate();
    const [spinning, setSpinning] = useState(false);
    const [messageApi, contextHolder] = message.useMessage();
    const [LedgerMasterList, setLedgerMasterList] = useState([]);
    const [MasterList, setMasterList] = useState([]);
    const [GroupNameList, setGroupNameList] = useState([]);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const UserID = localStorage.getItem('UserID');
    const [rowsPerPage, setRowsPerPage] = useState(15);
    const [page, setPage] = useState(0);
    const [searchTerm, setSearchTerm] = useState('');
    const [groups, setGroups] = useState([]);
    const [newGroup, setNewGroup] = useState({ type: null, name: null, LedgerName: null });

    useEffect(() => {
        AccountGeneralLedgerLoad();
    }, []);

    useEffect(() => {
        setGroups([]);
        setNewGroup({ type: null, name: null, LedgerName: null });
    }, [isModalVisible]);

    const AccountGeneralLedgerLoad = () => {
        setSpinning(true);
        axios.post(BASE_URL + '/CommonApi', { type: "AccountGeneralLedgerLoad" })
            .then(response => {
                setLedgerMasterList(response.data.message.AccountGeneralLedger);
                setMasterList(response.data.message.GroupMaster);
            })
            .catch((error) => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            })
            .finally(() => {
                setSpinning(false);
            });
    };

    const AccountTypeMasterChange = (value) => {
        setSpinning(true);
        setNewGroup({ ...newGroup, type: value });
        axios.post(BASE_URL + '/CommonApi', { type: "AccountTypeMasterChange", TypeGroup: value })
            .then(response => {
                setGroupNameList(response.data.message.GroupNameList);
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

    const addNewGroup = () => {
        if (newGroup.type && newGroup.name && newGroup.LedgerName) {
            setGroups([...groups, { id: Date.now(), ...newGroup }]);
            setNewGroup({ type: null, name: null, LedgerName: null });
        }
    };

    const removeGroup = (id) => {
        setGroups(groups.filter((group) => group.id !== id));
    };

    const submitGroups = () => {
        if (groups.some(group => !group.type || !group.name || !group.LedgerName)) {
            AlertMsg("warning", "All fields are required!", 2);
            return;
        }

        const data = {
            TableData: groups,
            UserID: UserID,
            type: "AccountGeneralLedgerAdd"
        };

        setSpinning(true);
        axios.post(BASE_URL + '/CommonApi', data)
            .then(() => {
                AlertMsg("success", "Ledger saved successfully!", 2);
                setIsModalVisible(false);
                AccountGeneralLedgerLoad();
            })
            .catch((error) => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            })
            .finally(() => {
                setSpinning(false);
            });
    };

    const handleSearchChange = (e) => {
        setSearchTerm(e.target.value);
        setPage(0);
    };

    const filteredLedgerMasterList = LedgerMasterList.filter(row =>
        // row.Name.toLowerCase().includes(searchTerm.toLowerCase())\
        row.TypeCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        row.TypeGroupCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        row.Code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        row.Name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const downloadExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(filteredLedgerMasterList);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "AccountLedger");
        XLSX.writeFile(workbook, "AccountLedger.xlsx");
    };

    return (
        <>
            {contextHolder}
            <Backdrop sx={{ color: '#fff', zIndex: theme => theme.zIndex.drawer + 1 }} open={spinning}>
                <CircularProgress color="inherit" />
            </Backdrop>
            <div className="m-4">
                <Divider style={{ borderColor: '#1677ff' }}>
                    <h6><b>Account General Ledger</b></h6>
                </Divider>
                <div className='d-flex justify-content-between mb-2'>
                    <Input
                        placeholder="Search by Name"
                        value={searchTerm}
                        onChange={handleSearchChange}
                        style={{ width: '300px' }}
                    />
                    <div>
                        <Button
                            type="primary"
                            shape="round"
                            icon={<PlusCircleOutlined />}
                            size="small"
                            style={{ backgroundColor: 'green', borderColor: 'green', marginRight: '10px' }}
                            onClick={() => setIsModalVisible(true)}
                        >
                            Add New Ledger
                        </Button>
                        <Button
                            type="primary"
                            icon={<DownloadOutlined />}
                            onClick={downloadExcel}
                        >
                            Export to Excel
                        </Button>
                    </div>
                </div>
                <TableContainer component={Paper}>
                    <Table sx={{ minWidth: 650 }} size="small">
                        <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)' }}>
                            <TableRow>
                                <TableCell><b style={{ color: 'white' }}>S.No</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Type Code</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Type Group Code</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Code</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Name</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Created By</b></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredLedgerMasterList.length > 0 ? (
                                filteredLedgerMasterList.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((row, index) => (
                                    <TableRow key={index}>
                                        <TableCell>{page * rowsPerPage + index + 1}</TableCell>
                                        <TableCell>{row.TypeCode}</TableCell>
                                        <TableCell>{row.TypeGroupCode}</TableCell>
                                        <TableCell>{row.Code}</TableCell>
                                        <TableCell>{row.Name}</TableCell>
                                        <TableCell>{row.Created_By}</TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={20} align="center">
                                        <b className='text-danger'>No Data Found!</b>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                    <TablePagination
                        rowsPerPageOptions={[5, 10, 15, 20, 25]}
                        component="div"
                        count={filteredLedgerMasterList.length}
                        rowsPerPage={rowsPerPage}
                        page={page}
                        onPageChange={handleChangePage}
                        onRowsPerPageChange={handleChangeRowsPerPage}
                    />
                </TableContainer>
            </div>

            <Modal visible={isModalVisible} onCancel={() => setIsModalVisible(false)} footer={null} width={800}>
                <center><b>Account General Ledger Create</b></center>
                <Divider style={{ borderColor: '#1677ff' }} />
                <div className="row mb-3">
                    <div className="col-3">
                        <label>Type Name:</label>
                        <Select
                            placeholder="Type Name"
                            style={{ width: "100%" }}
                            value={newGroup.type}
                            onChange={AccountTypeMasterChange}
                        >
                            {MasterList && MasterList.length > 0 ? (
                                MasterList.map((row) => (
                                    <Option key={row.Value} value={row.Value}>{row.Label}</Option>
                                ))
                            ) : null}
                        </Select>
                    </div>
                    <div className="col-3">
                        <label>Group Name:</label>
                        <Select
                            style={{ width: "100%" }}
                            placeholder="Group Name"
                            value={newGroup.name}
                            onChange={(value) => setNewGroup({ ...newGroup, name: value })}
                        >
                            {GroupNameList && GroupNameList.length > 0 ? (
                                GroupNameList.map((row) => (
                                    <Option key={row.Value} value={row.Value}>{row.Label}</Option>
                                ))
                            ) : null}
                        </Select>
                    </div>
                    <div className="col-3">
                        <label>Ledger Name:</label>
                        <Input
                            placeholder="Ledger Name"
                            value={newGroup.LedgerName}
                            onChange={(e) => setNewGroup({ ...newGroup, LedgerName: e.target.value.toUpperCase() })}
                            style={{ width: "100%" }}
                        />
                    </div>
                    <div className="col-3 d-flex align-items-end">
                        <Button type="primary" block onClick={addNewGroup}>Add</Button>
                    </div>
                </div>

                {groups.length > 0 && groups.map((group) => (
                    <div className='row mb-3' key={group.id}>
                        <div className='col-3'>
                            <Input value={group.type} disabled style={{ width: '100%' }} />
                        </div>
                        <div className='col-3'>
                            <Input value={group.name} disabled style={{ width: '100%' }} />
                        </div>
                        <div className='col-3'>
                            <Input value={group.LedgerName} disabled style={{ width: '100%' }} />
                        </div>
                        <div className='col-3'>
                            <Button color="danger" variant="solid" block icon={<MinusCircleOutlined />} onClick={() => removeGroup(group.id)}>Remove</Button>
                        </div>
                    </div>
                ))}

                <center>
                    <Button type="primary" onClick={submitGroups}>Submit</Button>
                </center>
            </Modal>
        </>
    );
}
