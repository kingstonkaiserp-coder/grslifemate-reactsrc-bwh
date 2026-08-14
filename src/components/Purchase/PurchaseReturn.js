import React, { useEffect, useState } from 'react';
import { useNavigate } from "react-router-dom";
import { BASE_URL } from "../../App.js";
import { Input, Button, message, DatePicker, Select, Typography, Divider, Spin, Upload, Tooltip } from 'antd';
import { Backdrop, TextField, TablePagination, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, CircularProgress } from '@mui/material';
import { PullRequestOutlined, SearchOutlined, EditOutlined, CloseCircleOutlined } from '@ant-design/icons';
import axios from 'axios';
import moment from 'moment';

const { Text, Link } = Typography;
const { TextArea } = Input;
const { Option } = Select;

export default function PurchaseReturnPage() {

    const navigate = useNavigate();
    const [messageApi, contextHolder] = message.useMessage();
    const [spinning, setSpinning] = React.useState(false);
    const [ShowLoader, setShowLoader] = React.useState(false);

    const UserID = localStorage.getItem('UserID');
    const locationValue = localStorage.getItem('UserLocation');
    const UserLocation = Number(locationValue);

    const [EnteredPRNumber, setEnteredPRNumber] = useState(null);
    const [PRListData, setPRListData] = useState([]);

    const [rowsPerPage, setRowsPerPage] = React.useState(10);
    const [page, setPage] = React.useState(0);

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    useEffect(() => {
        PRListDataLoad();
    }, []);

    const AlertMsg = (type, msg, duration) => {
        messageApi.open({
            type: type,
            content: msg,
            duration: duration,
        });
    };

    const PRListDataLoad = () => {
        setSpinning(true);

        const datas = { type: "ReturnListLoad" }

        axios.post(BASE_URL + '/PurchaseEntryApi', datas)
            .then(response => {
                setPRListData(response.data.message);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
    };

    const SearchPRNumberChange = (e) => {
        setEnteredPRNumber(e.target.value);
        const PRNo = e.target.value;
        if (PRNo.length >= 2) {
            setShowLoader(true);
            const datas = { type: "PRSearch", PRNumber: PRNo }

            axios.post(BASE_URL + '/PurchaseEntryApi', datas)
                .then(response => {
                    setPRListData(response.data.message);
                }).catch(error => {
                }).finally(() => {
                    setShowLoader(false);
                });
        }

        if (!PRNo) {
            setShowLoader(true);

            const datas = { type: "ReturnListLoad" }

            axios.post(BASE_URL + '/PurchaseEntryApi', datas)
                .then(response => {
                    setPRListData(response.data.message);
                }).catch(error => {
                    AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
                }).finally(() => {
                    setShowLoader(false);
                });
        }

    }

    return (
        <>
            {contextHolder}
            <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={spinning} >
                <CircularProgress color="inherit" />
            </Backdrop>
            <div className="m-4">
                <Divider style={{ borderColor: '#1677ff' }}>
                    <b style={{ fontSize: '12px' }}>
                        <h6><b>Purchase Return</b></h6>
                    </b>
                </Divider>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div></div>
                    <div>
                        <Input
                            placeholder=" Enter Purchase Number"
                            prefix={<SearchOutlined />}
                            value={EnteredPRNumber}
                            onChange={SearchPRNumberChange}
                            // onChange={(e) => setEnteredPRNumber(e.target.value)}
                            allowClear='true'
                        />
                    </div>
                </div>
                <div className="mt-3">
                    <TableContainer component={Paper}>
                        <Spin spinning={ShowLoader}>
                            <Table sx={{ minWidth: 650 }} size="small" aria-label="a dense table">
                                <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)', }}>
                                    <TableRow >
                                        <TableCell align="center"><b style={{color:'white'}}>S.No</b></TableCell>
                                        <TableCell align="center"><b style={{color:'white'}}>Purchase No</b></TableCell>
                                        <TableCell align="center"><b style={{color:'white'}}>Purchase Date</b></TableCell>
                                        <TableCell align="center"><b style={{color:'white'}}>Ref Inv No</b></TableCell>
                                        <TableCell align="center"><b style={{color:'white'}}>Ref Inv Date</b></TableCell>
                                        <TableCell align="center"><b style={{color:'white'}}>Supplier</b></TableCell>
                                        <TableCell align="center"><b style={{color:'white'}}>Action</b></TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {PRListData && PRListData.length > 0 ? (
                                        PRListData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((row, index) => (
                                            <TableRow key={index}>
                                                <TableCell align="center">{index + 1}</TableCell>
                                                <TableCell align="center">{row.PurchaseNo}</TableCell>
                                                <TableCell align="center">{row.PurchaseDate}</TableCell>
                                                <TableCell align="center">{row.RefInvNo || "-"}</TableCell>
                                                <TableCell align="center">{row.RefInvDate || "-"}</TableCell>
                                                <TableCell align="center">{row.Name}</TableCell>
                                                <TableCell align="center">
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
                                                        onClick={() => navigate('/PurchaseReturnEntry',
                                                            { state: { PRNumber: row.PurchaseNo } }
                                                        )}
                                                    >
                                                        Return This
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
                        </Spin>
                    </TableContainer>
                    <TablePagination
                        rowsPerPageOptions={[5, 10, 25]}
                        component="div"
                        count={PRListData.length}
                        rowsPerPage={rowsPerPage}
                        page={page}
                        onPageChange={handleChangePage}
                        onRowsPerPageChange={handleChangeRowsPerPage}
                    />
                </div>
            </div>
        </>
    );
};