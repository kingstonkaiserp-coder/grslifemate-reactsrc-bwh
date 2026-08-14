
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

export default function AddLocation() {
    const [spinning, setSpinning] = React.useState(false);
    const [messageApi, contextHolder] = message.useMessage();
    const navigate = useNavigate();
    const [LocationDetails, setLocationDetails] = useState({ Name: null });
    const [branches, setBranches] = useState([]);
    const [selectedBranchId, setSelectedBranchId] = useState(null);

    const UserID = localStorage.getItem('UserID');
    const UserLocation = localStorage.getItem('UserLocation');

    useEffect(() => {
        setSpinning(true);
         axios.get(`${BASE_URL}/branches`)
            .then(response => {
                setBranches(response.data);
            })
            .catch(error => {
                console.error("Error fetching branches:", error);
                AlertMsg("error", "Failed to load branches list.");
            })
            .finally(() => {
                setSpinning(false);
            });
    }, []);

    const AlertMsg = (type, msg, duration) => {
        messageApi.open({
            type: type,
            content: msg,
            duration: duration,
        });
    };

    const AddBTNClick = () => {
        if (!selectedBranchId) {
            AlertMsg("warning", "Branch Is Required.!", 2);
            return false;
        }

        if (!LocationDetails.Name) {
            AlertMsg("warning", "Location Name Fields Is Required.!", 2);
            return false;
        }

        setSpinning(true);

        const datas = {
            name: LocationDetails.Name,
            branch_id: selectedBranchId
        }

        axios.post(`${BASE_URL}/Location`, datas)
            .then(response => {
                setLocationDetails({ Name: null });
                setSelectedBranchId(null);
                AlertMsg('success', 'Location Created Successfully.!', 2);
                navigate('/Location');
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error creating location", 2);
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
                        <h6><b>Add Location</b></h6>
                    </b>
                </Divider>
                <div className='row'>
                    <div className="col-md-12 mt-3">
                        <Text>Branch <b className="text-danger">*</b></Text>
                        <Select
                            placeholder="Select Branch"
                            value={selectedBranchId}
                            onChange={(value) => setSelectedBranchId(value)}
                            style={{ width: '100%' }}
                            options={branches.map(b => ({ label: b.name, value: b.id }))}
                        />
                    </div>
                    <div className="col-md-12 mt-3">
                        <Text>Location Name <b className="text-danger">*</b></Text>
                        <Input
                            placeholder="Name"
                            value={LocationDetails.Name}
                            onChange={(e) => setLocationDetails({ ...LocationDetails, Name: e.target.value.toUpperCase() })}
                            allowClear='true'
                        />
                    </div>
                    <div className='col-md-12 mt-3'>
                        <Button type="primary" block onClick={AddBTNClick}><b>Create Location</b></Button>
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