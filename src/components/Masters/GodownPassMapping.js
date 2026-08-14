import React, { useEffect, useState } from 'react';
import { useNavigate } from "react-router-dom";
import { Input, Button, message, Divider, Spin, Modal, Typography, Select, Switch, Radio, DatePicker } from 'antd';
import { Backdrop, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TablePagination, Paper, IconButton, CircularProgress } from '@mui/material';
import axios from 'axios';
import { BASE_URL } from "../../App.js";
import { PlusCircleOutlined, SearchOutlined, EditOutlined, CloseCircleOutlined, FilePdfOutlined, UndoOutlined } from '@ant-design/icons';

import GodownPassCreate from "../Sales/GodownPassCreate.js";

const { Text, Link } = Typography;
const { TextArea } = Input;
const { Option } = Select;
const { RangePicker } = DatePicker;

export default function AddCustomer() {
    const navigate = useNavigate();
    const [spinning, setSpinning] = useState(false);
    const [messageApi, contextHolder] = message.useMessage();
    const [ItemListData, setItemListData] = useState([]);
    const [rowsPerPage, setRowsPerPage] = React.useState(10);
    const [page, setPage] = React.useState(0);
    const [isModalGPassOpen, setIsModalGPassOpen] = useState(false);

    const UserID = localStorage.getItem('UserID');
    const [FilterFields, setFilterFields] = useState({ Status: "All", ItemName: null });

    useEffect(() => {
        const data = {
            type: "GodownPassMappingListLoad",
            Status: FilterFields.Status,
            ItemName: FilterFields.ItemName,
        }
        SearchAPI(data);
    }, []);

    const handleRadioChange = (e) => {
        setFilterFields({ ...FilterFields, Status: e.target.value });
        const Status = e.target.value;
        if (Status) {
            const data = {
                type: "GodownPassMappingListLoad",
                Status: Status,
                ItemName: FilterFields.ItemName,
            }
            SearchAPI(data);
        }
    };

    const handleItemEnterd = (e) => {
        setFilterFields({ ...FilterFields, ItemName: e.target.value });
        const ItemName = e.target.value;
        if (ItemName.length >= 2) {
            const data = {
                type: "GodownPassMappingListLoad",
                Status: FilterFields.Status,
                ItemName: ItemName,
            }
            SearchAPI(data);
        }

        if (ItemName.length == 0) {
            const data = {
                type: "GodownPassMappingListLoad",
                Status: FilterFields.Status,
                ItemName: "",
            }
            SearchAPI(data);
        }

    };

    const SearchAPI = (data) => {
        setSpinning(true);

        axios.post(BASE_URL + '/CommonApi', data)
            .then(response => {
                setItemListData(response.data.message);
            }).catch((error) => {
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

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const toggleStatus = (item) => {
        setSpinning(true);

        const updatedStatus = item.GodownPass === 1 ? 0 : 1;

        axios.post(BASE_URL + '/CommonApi', {
            type: "UpdateItemGodownPass",
            id: item.id,
            status: updatedStatus,
            UserID: UserID,
        }).then(() => {
            AlertMsg(
                "success",
                updatedStatus === 1 ? "Item Godown Pass Activated.!" : "Item Godown Pass Disabled.!",
                2
            );

            setItemListData((prevData) =>
                prevData.map((i) =>
                    i.id === item.id ? { ...i, GodownPass: updatedStatus } : i
                )
            );
        }).catch((error) => {
            AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
        }).finally(() => {
            setSpinning(false);
        });
    };

    const options = [
        {
            label: 'All',
            value: 'All',
        },
        {
            label: 'Active',
            value: '1',
        },
        {
            label: 'InActive',
            value: '0',
        },
    ];

    return (
        <>
            {contextHolder}
            <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={spinning} >
                <CircularProgress color="inherit" />
            </Backdrop>
            <div className="m-4">
                <Divider style={{ borderColor: '#1677ff' }}>
                    <b style={{ fontSize: '12px' }}>
                        <h6><b>Godown Pass Mapping</b></h6>
                    </b>
                </Divider>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', borderRadius: '10px', marginBottom: '10px' }}>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                        <Input
                            placeholder="Search Item"
                            prefix={<SearchOutlined />}
                            value={FilterFields.ItemName}
                            onChange={handleItemEnterd}
                            allowClear
                            size="small"
                            style={{ width: '250px', borderRadius: '8px', }}
                        />
                        &emsp;&emsp;
                        <Radio.Group
                            options={options}
                            defaultValue="All"
                            onChange={handleRadioChange}
                            style={{ background: '#fff', borderRadius: '8px' }}
                            size="small"
                        />
                    </div>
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
                            onClick={() => setIsModalGPassOpen(true)}
                        >
                            Create New Godown Pass
                        </Button>
                    </div>
                </div>
                <TableContainer component={Paper}>
                    <Table sx={{ minWidth: 650 }} size="small" aria-label="a dense table">
                        <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)', }}>
                            <TableRow>
                                <TableCell><b style={{ color: 'white' }}>S.No</b></TableCell>
                                <TableCell><b style={{ color: 'white' }}>Item</b></TableCell>
                                <TableCell align="center"><b style={{ color: 'white' }}>Status</b></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {ItemListData && ItemListData.length > 0 ? (
                                ItemListData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((row, index) => (
                                    <TableRow key={index}>
                                        <TableCell>{page * rowsPerPage + index + 1}</TableCell>
                                        <TableCell>{row.Name}</TableCell>
                                        <TableCell align="center">
                                            <Switch
                                                checked={row.GodownPass === 1}
                                                onChange={() => toggleStatus(row)}
                                                checkedChildren="Active"
                                                unCheckedChildren="InActive"
                                                style={{ backgroundColor: row.GodownPass === 1 ? "green" : "" }}
                                            />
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
                    rowsPerPageOptions={[5, 10, 25]}
                    component="div"
                    count={ItemListData.length}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                />
            </div>

            <GodownPassCreate
                isModalOpen={isModalGPassOpen}
                setIsModalOpen={setIsModalGPassOpen}
            />
        </>
    );
}
