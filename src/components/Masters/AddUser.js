
import React, { useEffect, useState, useRef } from 'react';
import { useNavigate, useParams } from "react-router-dom";
import { Input, Button, message, DatePicker, Select, Divider, Typography, Spin } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { Backdrop, TextField, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, CircularProgress } from '@mui/material';
import axios from 'axios';
import { BASE_URL } from "../../App.js";


const { Text, Link } = Typography;
const { TextArea } = Input;
const { Option } = Select;

export default function AddUser() {
    const [spinning, setSpinning] = React.useState(false);
    const [messageApi, contextHolder] = message.useMessage();
    const navigate = useNavigate();
    const emailInputRef = useRef(null);
    const [LocationListData, setLocationListData] = useState([]);


    const [UserDetails, setUserDetails] = useState({ Name: null, EMail: null, Location: null, Department: null, Password: null, ConfirmPassword: null });

    useEffect(() => {
        LocationDataLoad();
    }, []);

    const LocationDataLoad = () => {
        setSpinning(true);

        const data = { type: "LocationList" }

        axios.post(BASE_URL + '/CommonApi', data)
            .then(response => {
                setLocationListData(response.data.message);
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

    const handleBlur = () => {
        const email = UserDetails.EMail;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (email && !emailRegex.test(email)) {
            AlertMsg('error', 'Please enter a valid email address.', 1);
            if (emailInputRef.current) {
                emailInputRef.current.focus();
            }
        }
    };

    const AddBTNClick = () => {
        setSpinning(true);

        if (!UserDetails.Name || !UserDetails.EMail || !UserDetails.Location || !UserDetails.Password) {
            AlertMsg("warning", "Fill All Fields Before Add Button Click.!", 1);
            setSpinning(false);
            return false;
        }

        if (UserDetails.Password !== UserDetails.ConfirmPassword) {
            AlertMsg("warning", "Password and Confirm Password do not match.!", 2);
            setSpinning(false);
            return false;
        }

        const datas = {
            Name: UserDetails.Name,
            EMail: UserDetails.EMail,
            Location: UserDetails.Location,
            Department: UserDetails.Department,
            Password: UserDetails.Password,
            ConfirmPasssword: UserDetails.ConfirmPassword,
            type: "UserCreate"
        }

        axios.post(BASE_URL + '/CommonApi', datas)
            .then(response => {
                setUserDetails({ Name: null, EMail: null, Location: null, Department: null, Password: null, ConfirmPassword: null });
                AlertMsg('success', 'User Created Successfully.!', 2);
                navigate('/User');
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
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
                        <h6><b>Add User</b></h6>
                    </b>
                </Divider>
                <div className='row'>
                    <div className="col-md-4 mt-3">
                        <Text>Name <b className="text-danger">*</b></Text>
                        <Input
                            placeholder="Name"
                            value={UserDetails.Name}
                            onChange={(e) => setUserDetails({ ...UserDetails, Name: e.target.value.toUpperCase() })}
                            allowClear='true'
                        />
                    </div>
                    <div className="col-md-4 mt-3">
                        <Text>Email <b className="text-danger">*</b></Text>
                        <Input
                            ref={emailInputRef}
                            placeholder="Email"
                            value={UserDetails.EMail}
                            onChange={(e) => {
                                const input = e.target.value;
                                setUserDetails({ ...UserDetails, EMail: input });
                            }}
                            onBlur={handleBlur}
                            allowClear={true}
                        />
                    </div>
                    <div className="col-md-4 mt-3">
                        <Text>Location <b className="text-danger">*</b></Text>
                        <Select
                            style={{ width: '100%' }}
                            placeholder="Location"
                            showSearch
                            optionFilterProp="label"
                            value={UserDetails.Location}
                            onChange={(value) => setUserDetails({ ...UserDetails, Location: value })}
                            onSearch={(value) => setUserDetails({ ...UserDetails, Location: value })}
                            allowClear='true'
                        >
                            {LocationListData && LocationListData.length > 0 ? (
                                LocationListData.map((row) => (
                                    <Option key={row.Value} value={row.Value} label={row.Label}>
                                        {row.Label}
                                    </Option>
                                ))
                            ) : (
                                <></>
                            )}
                        </Select>
                    </div>
                    <div className="col-md-4 mt-3">
                        <Text>Department <b className="text-danger">*</b></Text>
                        <Select
                            style={{ width: '100%' }}
                            placeholder="Department"
                            showSearch
                            optionFilterProp="label"
                            value={UserDetails.Department}
                            onChange={(value) => setUserDetails({ ...UserDetails, Department: value })}
                            onSearch={(value) => setUserDetails({ ...UserDetails, Department: value })}
                            allowClear='true'
                        >
                            <Option value="Purchase">Purchase</Option>
                            <Option value="Sales">Sales</Option>
                            <Option value="Accounts">Accounts</Option>
                            <Option value="Admin">Admin</Option>
                        </Select>
                    </div>
                    <div className="col-md-4 mt-3">
                        <Text>Password <b className="text-danger">*</b></Text>
                        <Input
                            placeholder="Password"
                            value={UserDetails.Password}
                            onChange={(e) => {
                                const input = e.target.value.toUpperCase();
                                setUserDetails({ ...UserDetails, Password: input });
                            }}
                            allowClear='true'
                        />
                    </div>
                    <div className="col-md-4 mt-3">
                        <Text>Confirm Password <b className="text-danger">*</b></Text>
                        <Input
                            placeholder="Confirm Password"
                            value={UserDetails.ConfirmPassword}
                            onChange={(e) => {
                                const input = e.target.value.toUpperCase();
                                setUserDetails({ ...UserDetails, ConfirmPassword: input });
                            }}
                            allowClear='true'
                        />
                    </div>
                    <div className='col-md-12 mt-3'>
                        <Button type="primary" block onClick={AddBTNClick}><b>Create User</b></Button>
                    </div>
                </div>
                <Divider style={{ borderColor: '#1677ff' }} />
                <div className='row'>
                    <div className="col-md-4 mt-3"></div>
                    <div className="col-md-4 mt-3">
                        <Button color="default" variant="filled" block onClick={() => { navigate(-1) }} icon={<ArrowLeftOutlined />}><b> Back </b></Button>
                    </div>
                    <div className="col-md-4 mt-3"></div>
                </div>
            </div>
        </>
    );
}