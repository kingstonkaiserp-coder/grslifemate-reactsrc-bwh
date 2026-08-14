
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
    
    const UserID = localStorage.getItem('UserID');
    const UserLocation = localStorage.getItem('UserLocation');

    const AlertMsg = (type, msg, duration) => {
        messageApi.open({
            type: type,
            content: msg,
            duration: duration,
        });
    };

    const Mailer = () => {
        setSpinning(true);

        const datas = {
            type: "MailSent"
        }

        axios.post(BASE_URL + '/CommonApi', datas)
            .then(response => {
                AlertMsg('success', response.data.message, 2);
                navigate('/Location');
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setSpinning(false);
            });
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
                        <h6><b>Mail Config's</b></h6>
                    </b>
                </Divider>
                <div className='row m-4'>
                    <Button
                        color="success"
                        variant="filled"
                        block
                        // onClick={() => { navigate(-1) }}
                        onClick={Mailer}
                        icon={<ArrowLeftOutlined />}
                    >
                        <b> SEND MAIL </b>
                    </Button>
                </div>
            </div>
        </>
    );
}