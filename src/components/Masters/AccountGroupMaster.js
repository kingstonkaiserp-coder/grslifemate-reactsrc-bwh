import React, { useEffect, useState } from 'react';
import { useNavigate } from "react-router-dom";
import { Input, Button, message, Divider, Modal, Typography, Select } from 'antd';
import { PlusCircleOutlined, MinusCircleOutlined, SearchOutlined, DownloadOutlined } from '@ant-design/icons';
import { Backdrop, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, CircularProgress, TablePagination } from '@mui/material';
import * as XLSX from 'xlsx';
import axios from 'axios';
import { BASE_URL } from "../../App.js";

const { Text } = Typography;
const { Option } = Select;

export default function AccountGroupMaster() {
    const navigate = useNavigate();
    const [spinning, setSpinning] = useState(false);
    const [messageApi, contextHolder] = message.useMessage();
    const [TypeMasterList, setTypeMasterList] = useState([]);
    const [filteredTypeMasterList, setFilteredTypeMasterList] = useState([]);
    const [MasterList, setMasterList] = useState([]);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [searchKeyword, setSearchKeyword] = useState('');
    const UserID = localStorage.getItem('UserID');
    const [rowsPerPage, setRowsPerPage] = useState(15);
    const [page, setPage] = useState(0);

    const [groups, setGroups] = useState([]);
    const [newGroup, setNewGroup] = useState({ type: null, name: null });

    useEffect(() => {
        AccountTypeMasterLoad();
    }, []);

    useEffect(() => {
        setFilteredTypeMasterList(TypeMasterList);
    }, [TypeMasterList]);

    const AccountTypeMasterLoad = () => {
        setSpinning(true);
        axios.post(BASE_URL + '/CommonApi', { type: "AccountTypeMasterLoad" })
            .then(response => {
                setTypeMasterList(response.data.message.AccountGroup);
                setFilteredTypeMasterList(response.data.message.AccountGroup);
                setMasterList(response.data.message.GroupMaster);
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
        if (!newGroup.type || !newGroup.name) {
            AlertMsg("warning", "Both Type and Group Name are required!", 2);
            return;
        }
        setGroups([...groups, { id: Date.now(), ...newGroup }]);
        setNewGroup({ type: "", name: "" });
    };

    const removeGroup = (id) => {
        setGroups(groups.filter((group) => group.id !== id));
    };

    const submitGroups = () => {
        if (groups.some(group => !group.type || !group.name)) {
            AlertMsg("warning", "All fields are required for all groups!", 2);
            return;
        }

        const data = {
            TableData: groups,
            UserID: UserID,
            type: "AccountTypeMasterAdd"
        };

        setSpinning(true);
        axios.post(BASE_URL + '/CommonApi', data)
            .then(() => {
                AlertMsg("success", "Groups saved successfully!", 2);
                setIsModalVisible(false);
                AccountTypeMasterLoad();
            })
            .catch((error) => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            })
            .finally(() => {
                setSpinning(false);
            });
    };

    const handleSearch = (e) => {
        const keyword = e.target.value.toLowerCase();
        setSearchKeyword(keyword);
        const filtered = TypeMasterList.filter(row =>
            row.TypeCode.toLowerCase().includes(keyword) ||
            row.Code.toLowerCase().includes(keyword) ||
            row.Name.toLowerCase().includes(keyword)
        );
        setPage(0);
        setFilteredTypeMasterList(filtered);
    };

    const handlePageChange = (event, newPage) => {
        setPage(newPage);
    };

    const handleRowsPerPageChange = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const handleExportToExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(TypeMasterList);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "AccountGroupMaster");
        XLSX.writeFile(workbook, "AccountGroupMaster.xlsx");
    };

    return (
        <>
            {contextHolder}
            <Backdrop sx={{ color: '#fff', zIndex: theme => theme.zIndex.drawer + 1 }} open={spinning}>
                <CircularProgress color="inherit" />
            </Backdrop>
            <div className="m-4">
                <Divider style={{ borderColor: '#1677ff' }}>
                    <h6><b>Account Group Master</b></h6>
                </Divider>
                <div className="mb-3" style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Input
                        placeholder="Search by Type Code, Name, or Created By"
                        prefix={<SearchOutlined />}
                        value={searchKeyword}
                        onChange={handleSearch}
                        style={{ width: '300px' }}
                    />
                    <div>
                        <Button
                            type="primary"
                            shape="round"
                            icon={<PlusCircleOutlined />}
                            size="small"
                            style={{ backgroundColor: 'green', borderColor: 'green' }}
                            onClick={() => setIsModalVisible(true)}
                        >
                            Add New Account Group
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
                    <Table sx={{ minWidth: 650 }} size="small">
                        <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)' }}>
                            <TableRow>
                                <TableCell><b style={{ color: 'white' }}>S.No</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Type Code</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Code</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Name</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Created By</b></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredTypeMasterList.length > 0 ? (
                                filteredTypeMasterList.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((row, index) => (
                                    <TableRow key={index}>
                                        <TableCell>{page * rowsPerPage + index + 1}</TableCell>
                                        <TableCell>{row.TypeCode}</TableCell>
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
                        count={filteredTypeMasterList.length}
                        rowsPerPage={rowsPerPage}
                        page={page}
                        onPageChange={handlePageChange}
                        onRowsPerPageChange={handleRowsPerPageChange}
                    />
                </TableContainer>
            </div>

            <Modal visible={isModalVisible} onCancel={() => setIsModalVisible(false)} footer={null} width={800}>
                <center><b>Account Group Master Create</b></center>
                <Divider style={{ borderColor: '#1677ff' }} />

                <div className="row mb-3">
                    <div className="col-5">
                        <label>Type Name:</label>
                        <Select
                            style={{ width: "100%" }}
                            value={newGroup.type}
                            onChange={(value) => setNewGroup({ ...newGroup, type: value })}
                        >
                            {MasterList.map((row) => (
                                <Option key={row.Value} value={row.Value}>{row.Label}</Option>
                            ))}
                        </Select>
                    </div>
                    <div className="col-5">
                        <label>Group Name:</label>
                        <Input
                            value={newGroup.name}
                            onChange={(e) => setNewGroup({ ...newGroup, name: e.target.value.toUpperCase() })}
                            style={{ width: "100%" }}
                        />
                    </div>
                    <div className="col-2 d-flex align-items-end">
                        <Button type="primary" onClick={addNewGroup}>Add</Button>
                    </div>
                </div>

                {groups.length > 0 && groups.map((group) => (
                    <div className='row mb-3' key={group.id}>
                        <div className='col-5'>
                            <Input value={group.type} disabled style={{ width: '100%' }} />
                        </div>
                        <div className='col-5'>
                            <Input value={group.name} disabled style={{ width: '100%' }} />
                        </div>
                        <div className='col-2'>
                            <Button danger icon={<MinusCircleOutlined />} onClick={() => removeGroup(group.id)}>Remove</Button>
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
