import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Button, Modal, Divider, message, Typography, Spin, Select, Row, Col, Card, Radio, Switch, Input, Avatar, Image } from 'antd';
import { Backdrop, Paper, CircularProgress, Tabs, Tab, Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, Stack, TextField } from '@mui/material';
import 'antd/dist/reset.css';
import axios from 'axios';
import { BASE_URL } from '../../App';
import Layout1 from '../Images/Layout1.png';
import Layout2 from '../Images/Layout2.png';
import Layout3 from '../Images/Layout3.png';

import { UserOutlined, MailOutlined, AppstoreAddOutlined, FileTextOutlined, UserAddOutlined, SettingOutlined } from '@ant-design/icons';

const { Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;

function App() {
    const [openModal, setOpenModal] = useState({ m1: false, m2: false, m3: false, m4: false, m5: false });
    const showModal = (key) => setOpenModal({ ...openModal, [key]: true });
    const handleClose = (key) => setOpenModal({ ...openModal, [key]: false });

    const navigate = useNavigate();
    const [messageApi, contextHolder] = message.useMessage();
    const [spinning, setSpinning] = React.useState(false);
    const [ShowLoader, setShowLoader] = React.useState(false);

    const [UserDetails, setUserDetails] = useState([]);
    const [DepartmentList, setDepartmentList] = useState([]);
    const [BillNoList, setBillNoList] = useState([]);

    const UserID = localStorage.getItem('UserID');
    const locationValue = localStorage.getItem('UserLocation');

    const AlertMsg = (type, msg, duration) => {
        messageApi.open({
            type: type,
            content: msg,
            duration: duration,
        });
    };

    useEffect(() => {
        if (openModal.m1 || openModal.m2 || openModal.m3 || openModal.m4) {
            ModelDataLoad();
            setMenuSelectedValues(null);
            setMenuDetailsList([]);
            setMailList([]);
        }
    }, [openModal]);

    const ModelDataLoad = () => {
        // setSpinning(true);
        setShowLoader(true);
        const datas = { type: "DashBoardModelsDataLoad" }

        axios.post(BASE_URL + '/DashboardApi', datas)
            .then(response => {
                setUserDetails(response.data.message.UserDetails);
                setDepartmentList(response.data.message.DepartmetList);
                setBillNoList(response.data.message.BillNoList);

                const rawMailList = response.data.message.MailList;
                const formattedList = rawMailList.map((item, index) => ({
                    id: index + 1,
                    toMail: item.ToMailId,
                    ccMail: item.CcMailId
                }));

                setMailList(formattedList);

            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                // setSpinning(false);
                setShowLoader(false);
            });
    }

    // USER DETAILS 
    const [departmentFilter, setDepartmentFilter] = useState('All');

    const handleDepartmentChange = (value) => {
        setDepartmentFilter(value);
    };
    // ---------------------------------------------------------------------------

    // MENU CONFIG'S 
    const [MenuSelectedValues, setMenuSelectedValues] = useState(null);
    const [MenuDetailsList, setMenuDetailsList] = useState([]);

    const DepartAccessMenuLoad = () => {
        // setSpinning(true);
        setShowLoader(true);
        const datas = { type: "DepartAccessMenuLoad", SelectedDepartment: MenuSelectedValues }

        axios.post(BASE_URL + '/DashboardApi', datas)
            .then(response => {
                const data = Object.keys(response.data.message.DashBoard).map((menu) => ({
                    Menu: menu,
                    Dashboard: response.data.message.DashBoard[menu],
                    Report: response.data.message.Report[menu] ?? 0
                }));

                setMenuDetailsList(data);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                // setSpinning(false);
                setShowLoader(false);
            });
    }

    useEffect(() => {
        setMenuDetailsList([]);
    }, [MenuSelectedValues]);

    const handleSwitchChange = (index, field, value) => {
        const updatedList = [...MenuDetailsList];
        updatedList[index][field] = value ? 1 : 0;
        setMenuDetailsList(updatedList);
    };

    const handleUpdateAccess = () => {
        const updatePayload = {
            type: "UpdateDepartAccessMenu",
            SelectedDepartment: MenuSelectedValues,
            UpdatedMenus: MenuDetailsList
        };

        setShowLoader(true);
        axios.post(BASE_URL + '/DashboardApi', updatePayload)
            .then((res) => {
                AlertMsg("success", "Access updated successfully!", 3);
                handleClose('m3');
            })
            .catch((error) => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            })
            .finally(() => setShowLoader(false));
    };
    // ---------------------------------------------------------------------------

    // MAIL CONFIG'S
    const [toMail, setToMail] = useState('');
    const [ccMail, setCcMail] = useState('');
    const [mailList, setMailList] = useState([]);

    const handleAdd = () => {
        if (toMail.trim() !== '') {
            const newEntry = {
                id: mailList.length + 1,
                toMail,
                ccMail
            };
            setMailList([...mailList, newEntry]);
            setToMail('');
            setCcMail('');
        }
    };

    const handleDelete = (id) => {
        const updatedList = mailList.filter(item => item.id !== id);
        setMailList(updatedList);
    };

    const handleUpdate = () => {
        // console.log('Data to send to API:', mailList);

        const updatePayload = {
            type: "MailUpdate",
            MailList: mailList,
            UserID: UserID,
        };

        setShowLoader(true);
        axios.post(BASE_URL + '/CommonApi', updatePayload)
            .then((res) => {
                AlertMsg("success", "Access updated successfully!", 3);
                handleClose('m2');
            })
            .catch((error) => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            })
            .finally(() => {
                setShowLoader(false)
            });
    };
    // ---------------------------------------------------------------------------

    // ENTRY SCREEN SETTINGS CONFIG'S
    const [gstType, setGstType] = useState("Includes");
    const [layout, setLayout] = useState("3");

    useEffect(() => {
        const savedGstType = localStorage.getItem("gstType");
        const savedLayout = localStorage.getItem("Sales_layout");

        if (savedGstType) setGstType(savedGstType);
        if (savedLayout) setLayout(savedLayout);
    }, []);

    // Save to localStorage when gstType changes
    useEffect(() => {
        localStorage.setItem("gstType", gstType);
    }, [gstType]);

    // Save to localStorage when layout changes
    useEffect(() => {
        localStorage.setItem("Sales_layout", layout);
    }, [layout]);
    // ---------------------------------------------------------------------------

    return (
        <>
            {contextHolder}
            <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={spinning} >
                <CircularProgress color="inherit" />
            </Backdrop>
            <div style={{
                display: 'grid',
                gridTemplateColumns: window.innerWidth < 768 ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)',
                gap: '16px',
                justifyItems: 'center',
                padding: '10px',
            }}>

                <Card
                    hoverable
                    style={{
                        width: '100%',
                        boxShadow: '0 6px 15px rgba(0, 0, 0, 0.40)',
                        borderRadius: '12px',
                        textAlign: 'center',
                        background: 'linear-gradient(145deg,rgb(128, 68, 192) 0%,rgb(70, 120, 206) 100%)',
                        color: '#fff',
                        transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                        border: '1px solid transparent',
                        position: 'relative'
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'scale(1.03)';
                        e.currentTarget.style.boxShadow = '0 10px 20px rgba(0, 0, 0, 0.25)';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'scale(1)';
                        e.currentTarget.style.boxShadow = '0 6px 15px rgba(0, 0, 0, 0.40)';
                    }}
                    onClick={() => showModal('m1')}
                >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <UserOutlined style={{ fontSize: '30px', marginRight: '15px' }} />
                        <div style={{ fontSize: '16px', fontWeight: '500' }}>User Details</div>
                    </div>
                </Card>

                <Card
                    hoverable
                    style={{
                        width: '100%',
                        boxShadow: '0 6px 15px rgba(0, 0, 0, 0.40)',
                        borderRadius: '12px',
                        textAlign: 'center',
                        background: 'linear-gradient(145deg, #ff4b1f 0%, #ff9068 100%)',
                        color: '#fff',
                        transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                        border: '1px solid transparent',
                        position: 'relative'
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'scale(1.03)';
                        e.currentTarget.style.boxShadow = '0 10px 20px rgba(0, 0, 0, 0.25)';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'scale(1)';
                        e.currentTarget.style.boxShadow = '0 6px 15px rgba(0, 0, 0, 0.40)';
                    }}
                    onClick={() => showModal('m2')}
                >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <MailOutlined style={{ fontSize: '30px', marginRight: '15px' }} />
                        <div style={{ fontSize: '16px', fontWeight: '500' }}>Mail Config</div>
                    </div>
                </Card>

                <Card
                    hoverable
                    style={{
                        width: '100%',
                        boxShadow: '0 6px 15px rgba(0, 0, 0, 0.40)',
                        borderRadius: '12px',
                        textAlign: 'center',
                        background: 'linear-gradient(145deg, #00b09b 0%, #96c93d 100%)',
                        color: '#fff',
                        transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                        border: '1px solid transparent',
                        position: 'relative'
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'scale(1.03)';
                        e.currentTarget.style.boxShadow = '0 10px 20px rgba(0, 0, 0, 0.25)';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'scale(1)';
                        e.currentTarget.style.boxShadow = '0 6px 15px rgba(0, 0, 0, 0.40)';
                    }}
                    onClick={() => showModal('m3')}
                >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <AppstoreAddOutlined style={{ fontSize: '30px', marginRight: '15px' }} />
                        <div style={{ fontSize: '16px', fontWeight: '500' }}>Menu Config</div>
                    </div>
                </Card>

                <Card
                    hoverable
                    style={{
                        width: '100%',
                        boxShadow: '0 6px 15px rgba(0, 0, 0, 0.40)',
                        borderRadius: '12px',
                        textAlign: 'center',
                        background: 'linear-gradient(145deg, #f79533 0%, #f37055 100%)',
                        color: '#fff',
                        transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                        border: '1px solid transparent',
                        position: 'relative'
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'scale(1.03)';
                        e.currentTarget.style.boxShadow = '0 10px 20px rgba(0, 0, 0, 0.25)';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'scale(1)';
                        e.currentTarget.style.boxShadow = '0 6px 15px rgba(0, 0, 0, 0.40)';
                    }}
                    onClick={() => showModal('m4')}
                >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <FileTextOutlined style={{ fontSize: '30px', marginRight: '10px' }} />
                        <div style={{ fontSize: '16px', fontWeight: '500' }}>Bill No Details</div>
                    </div>
                </Card>

                {/* <Card
                    hoverable
                    style={{
                        width: '100%',
                        boxShadow: '0 6px 15px rgba(0, 0, 0, 0.40)',
                        borderRadius: '12px',
                        textAlign: 'center',
                        background: 'linear-gradient(145deg, #EEAECA 0%, #94BBE9 100%)',
                        color: '#fff',
                        transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                        border: '1px solid transparent',
                        position: 'relative'
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'scale(1.03)';
                        e.currentTarget.style.boxShadow = '0 10px 20px rgba(0, 0, 0, 0.25)';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'scale(1)';
                        e.currentTarget.style.boxShadow = '0 6px 15px rgba(0, 0, 0, 0.40)';
                    }}
                    onClick={() => showModal('m5')}
                >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <SettingOutlined style={{ fontSize: '30px', marginRight: '10px' }} />
                        <div style={{ fontSize: '16px', fontWeight: '500' }}>Entry Screens</div>
                    </div>
                </Card> */}

            </div>

            {/* USER DETAILS MODEL */}
            <Modal
                title={<center>User Details</center>}
                open={openModal.m1}
                onCancel={() => handleClose('m1')}
                footer={null}
                width={900}
            >

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <div style={{ flex: 1 }}>
                        <b>Filter by Department:</b>{' '}
                        <Select
                            allowClear
                            style={{ width: 200 }}
                            placeholder="Select Department"
                            onChange={handleDepartmentChange}
                            value={departmentFilter || null}
                        >
                            <Select.Option value="All">All</Select.Option>
                            {UserDetails && UserDetails.length > 0 ? (
                                UserDetails.map((row) => (
                                    <Select.Option key={row.DepartmentCode} value={row.DepartmentCode} label={row.DepartmentCode}>
                                        {row.DepartmentCode}
                                    </Select.Option>
                                ))
                            ) : null}
                        </Select>
                    </div>

                    <Button
                        type="primary"
                        shape="round"
                        icon={<UserAddOutlined />}
                        size="small"
                        style={{
                            background: 'linear-gradient(145deg, #00c6ff, #0072ff)',
                            borderColor: 'transparent',
                            boxShadow: '0 8px 16px rgba(0, 114, 255, 0.3)',
                            color: '#fff',
                            fontWeight: 'bold',
                        }}
                        onClick={() => navigate('/Add_User')}
                        onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'} // Smooth scale effect on hover
                        onMouseLeave={(e) => e.target.style.transform = 'scale(1)'} // Reset scale on hover out
                    >
                        Create New User
                    </Button>

                </div>

                <Spin spinning={ShowLoader} className='mt-3'>
                    <TableContainer component={Paper}>
                        <Table sx={{ minWidth: 650 }} size="small" aria-label="a dense table">
                            <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)', }}>
                                <TableRow>
                                    <TableCell align="center"><b style={{ color: 'white' }}>S.No</b></TableCell>
                                    <TableCell align="center"><b style={{ color: 'white' }}>Name</b></TableCell>
                                    <TableCell align="center"><b style={{ color: 'white' }}>Email</b></TableCell>
                                    <TableCell align="center"><b style={{ color: 'white' }}>Department</b></TableCell>
                                    <TableCell align="center"><b style={{ color: 'white' }}>Location</b></TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {UserDetails && UserDetails.filter(row =>
                                    !departmentFilter || departmentFilter === "All" || row.DepartmentCode === departmentFilter
                                ).length > 0 ? (
                                    UserDetails.filter(row =>
                                        !departmentFilter || departmentFilter === "All" || row.DepartmentCode === departmentFilter
                                    ).map((row, index) => (
                                        <TableRow key={index}>
                                            <TableCell align="center">{index + 1}</TableCell>
                                            <TableCell align="center">{row.name}</TableCell>
                                            <TableCell align="center">{row.email}</TableCell>
                                            <TableCell align="center">{row.DepartmentCode}</TableCell>
                                            <TableCell align="center">{row.Location}</TableCell>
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
                </Spin>
            </Modal>

            {/* MAIL CONFIG MODEL */}
            <Modal
                title={<center>Mail Config</center>}
                open={openModal.m2}
                onCancel={() => handleClose('m2')}
                footer={null}
                width={900}
            >
                <Spin spinning={ShowLoader} className='mt-3'>
                    <div>
                        <div className='row'>
                            <div className='col-md-4 mt-3'>
                                <Input
                                    style={{ width: '100%' }}
                                    placeholder="To Mail ID"
                                    value={toMail}
                                    onChange={(e) => setToMail(e.target.value)}
                                    allowClear='true'
                                />
                            </div>
                            <div className='col-md-4 mt-3'>
                                <Input
                                    style={{ width: '100%' }}
                                    placeholder="Cc Mail ID"
                                    value={ccMail}
                                    onChange={(e) => setCcMail(e.target.value)}
                                    allowClear='true'
                                />
                            </div>
                            <div className='col-md-4 mt-3'>
                                <Button type="primary" block onClick={handleAdd}>
                                    <b>Add</b>
                                </Button>
                            </div>
                        </div>

                        <TableContainer component={Paper} style={{ marginTop: '20px' }}>
                            <Table sx={{ minWidth: 650 }} size="small" aria-label="a dense table">
                                <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)' }}>
                                    <TableRow>
                                        <TableCell align="center"><b style={{ color: 'white' }}>S.No</b></TableCell>
                                        <TableCell align="center"><b style={{ color: 'white' }}>TO Mail</b></TableCell>
                                        <TableCell align="center"><b style={{ color: 'white' }}>CC Mail</b></TableCell>
                                        <TableCell align="center"><b style={{ color: 'white' }}>Action</b></TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>

                                    {mailList && mailList.length > 0 ? (
                                        mailList.map((item, index) => (
                                            <TableRow key={item.id}>
                                                <TableCell align="center">{index + 1}</TableCell>
                                                <TableCell align="center">{item.toMail}</TableCell>
                                                <TableCell align="center">{item.ccMail}</TableCell>
                                                <TableCell align="center">
                                                    <Button size="small" danger onClick={() => handleDelete(item.id)}>
                                                        Delete
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : null}
                                </TableBody>
                            </Table>
                        </TableContainer>
                        {mailList && mailList.length > 0 ? (
                            <div className="mt-3">
                                <Button type="primary" block onClick={handleUpdate}>
                                    <b>Update</b>
                                </Button>
                            </div>
                        ) : null}
                    </div>
                </Spin>
            </Modal>

            {/* MENU CONFIG MODEL */}
            <Modal
                title={<center>Menu Config</center>}
                open={openModal.m3}
                onCancel={() => handleClose('m3')}
                footer={null}
                width={900}
            >
                <Spin spinning={ShowLoader} className='mt-3'>
                    <Divider variant="dashed" style={{ borderColor: '#1677ff', }} ></Divider>
                    <div className='row'>
                        <div className='col-md-6'>
                            <Select
                                style={{ width: '100%' }}
                                placeholder="Select The Department"
                                showSearch
                                optionFilterProp="label"
                                value={MenuSelectedValues}
                                onChange={(value) => setMenuSelectedValues(value)}
                                onSearch={(value) => setMenuSelectedValues(value)}
                                allowClear='true'
                            >
                                {DepartmentList && DepartmentList.length > 0 ? (
                                    DepartmentList.map((row) => (
                                        <Option key={row.Value} value={row.Value} label={row.Label}>
                                            {row.Label}
                                        </Option>
                                    ))
                                ) : null}
                            </Select>
                        </div>
                        <div className='col-md-6'>
                            <Button type="primary" block onClick={DepartAccessMenuLoad} >
                                <b>View</b>
                            </Button>
                        </div>
                    </div>
                    <Divider variant="dashed" style={{ borderColor: '#1677ff', }} ></Divider>
                    <TableContainer component={Paper}>
                        {MenuDetailsList && MenuDetailsList.length > 0 ? (
                            <Table sx={{ minWidth: 650 }} size="small" aria-label="a dense table">
                                <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)' }}>
                                    <TableRow>
                                        <TableCell align="center"><b style={{ color: 'white' }}>S.No</b></TableCell>
                                        <TableCell align="center"><b style={{ color: 'white' }}>Menu</b></TableCell>
                                        <TableCell align="center"><b style={{ color: 'white' }}>Menu Access</b></TableCell>
                                        <TableCell align="center"><b style={{ color: 'white' }}>Report Access</b></TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {MenuDetailsList && MenuDetailsList.length > 0 && (
                                        MenuDetailsList.map((row, index) => (
                                            <TableRow key={index}>
                                                <TableCell align="center">{index + 1}</TableCell>
                                                <TableCell align="center">{row.Menu}</TableCell>
                                                <TableCell align="center">
                                                    <Switch
                                                        checkedChildren="Active"
                                                        unCheckedChildren="InActive"
                                                        checked={row.Dashboard === 1}
                                                        onChange={(checked) => handleSwitchChange(index, 'Dashboard', checked)}
                                                    />
                                                </TableCell>
                                                <TableCell align="center">
                                                    {(row.Menu === 'Masters' || row.Menu === 'Configs') ? null : (
                                                        <Switch
                                                            checkedChildren="Active"
                                                            unCheckedChildren="InActive"
                                                            checked={row.Report === 1}
                                                            onChange={(checked) => handleSwitchChange(index, 'Report', checked)}
                                                        />
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        ) : null}
                    </TableContainer>
                    <br />
                    {MenuDetailsList && MenuDetailsList.length > 0 && (
                        <Button type="primary" block onClick={handleUpdateAccess}>
                            <b>Update</b>
                        </Button>
                    )}
                </Spin>
            </Modal>

            {/* Bill Number Details MODEL */}
            <Modal
                title={<center>Bill Number Details</center>}
                open={openModal.m4}
                onCancel={() => handleClose('m4')}
                footer={null}
                width={900}
            >
                <Spin spinning={ShowLoader} className='mt-3'>
                    <TableContainer component={Paper}>
                        <Table sx={{ minWidth: 650 }} size="small" aria-label="a dense table">
                            <TableHead style={{ backgroundImage: 'linear-gradient(90deg, #7b81ec, #3bd1d3)', }}>
                                <TableRow>
                                    <TableCell align="center"><b style={{ color: 'white' }}>S.No</b></TableCell>
                                    <TableCell align="center"><b style={{ color: 'white' }}>Module</b></TableCell>
                                    <TableCell align="center"><b style={{ color: 'white' }}>Prefix</b></TableCell>
                                    <TableCell align="center"><b style={{ color: 'white' }}>Financial Year</b></TableCell>
                                    <TableCell align="center"><b style={{ color: 'white' }}>Current Bill Number</b></TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {BillNoList && BillNoList.length > 0 ? (
                                    BillNoList.map((row, index) => (
                                        <TableRow key={index}>
                                            <TableCell align="center">{index + 1}</TableCell>
                                            <TableCell align="center">{(row.particulars).replace(/_/g, ' ')}</TableCell>
                                            <TableCell align="center">{row.prefix}</TableCell>
                                            <TableCell align="center">{row.FYear}</TableCell>
                                            <TableCell align="center">{row.prefix + '/' + row.FYear + '/' + row.value}</TableCell>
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
                </Spin>
            </Modal>

            {/* Entry Screen Settings MODEL */}
            <Modal
                title={<center>Entry Screen Settings</center>}
                open={openModal.m5}
                onCancel={() => handleClose('m5')}
                footer={null}
                width={900}
            >
                <Spin spinning={ShowLoader} className='mt-3'>
                    <div className="row">
                        <div className="col-sm-12 col-12">
                            <b style={{ color: "#333" }}>
                                1.GST Calculation Type
                            </b>
                            <br />
                            <Radio.Group
                                value={gstType}
                                onChange={(e) => setGstType(e.target.value)}
                                defaultValue="Includes"
                                style={{ marginTop: 6 }}
                            >
                                <Radio value="Includes">GST Inclusive</Radio>
                                <Radio value="Excluding">GST Exclusive</Radio>
                            </Radio.Group>

                        </div>
                        <div className="col-sm-12 col-12 mt-3">
                            <b style={{ color: "#333", fontSize: 15 }}>
                                2. Sales Entry Screen Layout
                            </b>
                            <br />

                            <Radio.Group
                                defaultValue="3"
                                style={{ marginTop: 10 }}
                                value={layout}
                                onChange={(e) => setLayout(e.target.value)}
                            >
                                <Radio value="1">
                                    <div
                                        style={{
                                            display: "flex",
                                            flexDirection: "column",
                                            alignItems: "center",
                                            textAlign: "center",
                                            marginRight: 15,
                                        }}
                                    >
                                        <Avatar
                                            shape="square"
                                            size={14}
                                            icon={<Image width={200} src={Layout1} />}
                                            style={{
                                                width: 120,
                                                height: 80,
                                                objectFit: "cover",
                                                border: "2px solid #ddd",
                                                borderRadius: 6,
                                                marginBottom: 6,
                                                transition: "all 0.3s ease",
                                                cursor: "pointer",
                                            }}
                                        />
                                        <span>Layout 1</span>
                                    </div>
                                </Radio>

                                <Radio value="2">
                                    <div
                                        style={{
                                            display: "flex",
                                            flexDirection: "column",
                                            alignItems: "center",
                                            textAlign: "center",
                                            marginRight: 15,
                                        }}
                                    >
                                        <Avatar
                                            shape="square"
                                            size={14}
                                            icon={<Image width={200} src={Layout2} />}
                                            style={{
                                                width: 120,
                                                height: 80,
                                                objectFit: "cover",
                                                border: "2px solid #ddd",
                                                borderRadius: 6,
                                                marginBottom: 6,
                                                transition: "all 0.3s ease",
                                                cursor: "pointer",
                                            }}
                                        />
                                        <span>Layout 2</span>
                                    </div>
                                </Radio>

                                <Radio value="3">
                                    <div
                                        style={{
                                            display: "flex",
                                            flexDirection: "column",
                                            alignItems: "center",
                                            textAlign: "center",
                                            marginRight: 15,
                                        }}
                                    >
                                        <Avatar
                                            shape="square"
                                            size={14}
                                            icon={<Image width={200} src={Layout3} />}
                                            style={{
                                                width: 120,
                                                height: 80,
                                                objectFit: "cover",
                                                border: "2px solid #ddd",
                                                borderRadius: 6,
                                                marginBottom: 6,
                                                transition: "all 0.3s ease",
                                                cursor: "pointer",
                                            }}
                                        />
                                        <span>Layout 3</span>
                                    </div>
                                </Radio>
                            </Radio.Group>
                        </div>
                    </div>
                </Spin>
            </Modal>
        </>
    );
}

export default App;
