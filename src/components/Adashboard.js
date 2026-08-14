import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Box, Grid, Paper, Typography, Avatar } from '@mui/material';
import { message, Spin, DatePicker, Button, Select, Input } from 'antd';
import 'antd/dist/reset.css';
import axios from 'axios';
import { BASE_URL } from '../App';
import dayjs from 'dayjs';


const { Option } = Select;
export default function AdminControls() {
    const navigate = useNavigate();
    const [messageApi, contextHolder] = message.useMessage();
    const [ShowLoader, setShowLoader] = React.useState(false);

    const AlertMsg = (type, msg, duration) => {
        messageApi.open({
            type: type,
            content: msg,
            duration: duration,
        });
    };

    const [ShowReversEntryBTN, setShowReversEntryBTN] = useState(false);
    const [subscriptionYears, setSubscriptionYears] = useState(null);
    const [subscriptionDate, setSubscriptionDate] = useState(null);
    const [subscriptionUpdaterName, setSubscriptionUpdaterName] = useState(null);

    const handleYearChange = (value) => {
        setSubscriptionYears(value);
        if (value) {
            const newDate = dayjs().add(value, 'year');
            setSubscriptionDate(newDate);
        } else {
            setSubscriptionDate(null);
        }
    };

    const handleDateChange = (date) => {
        setSubscriptionDate(date);
    };

    const handleSubmit = async () => {
        setShowLoader(true);

        if (!subscriptionDate) {
            AlertMsg("warning", "Enter The Subscription Date.!", 3);
            setShowLoader(false);
            return false;
        } else if (!subscriptionUpdaterName) {
            AlertMsg("warning", "Enter The Updater Name.!", 3);
            setShowLoader(false);
            return false;
        }

        const data = {
            type: "UpdateSD",
            Date: subscriptionDate.format('YYYY-MM-DD'),
            Name: subscriptionUpdaterName,
            User: "GRSADMIN"
        }

        axios.post(BASE_URL + '/CommonApi', data)
            .then(response => {
                AlertMsg("success", "Subscription Updated", 3);

                setShowReversEntryBTN(true);
                setSubscriptionYears(null);
                setSubscriptionDate(null);
                setSubscriptionUpdaterName(null);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setShowLoader(false);
            });
    };

    const ReverseAllEntryBTNClick = () => {
        setShowLoader(true);

        const data = { type: "CommonTR" }

        axios.post(BASE_URL + '/CommonApi', data)
            .then(response => {
                AlertMsg("success", "All Entries Reversed. Successfully.!", 3);
            }).catch(error => {
                AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
            }).finally(() => {
                setShowLoader(false);
            });
    }


    return (
        <>
            {contextHolder}
            <br /><br /><br />
            <Spin spinning={ShowLoader}>
                <div className='m-4'>
                    <div className=''>
                        <Grid item xs={12} sm={6} md={3}>
                            <Paper elevation={3} sx={{ p: 3, borderRadius: 4, boxShadow: '0 4px 15px rgba(0,0,0,0.3)' }}>
                                <center><b>Update Subscription</b></center>
                                <div className="row">
                                    <div className="col-md-4 mt-3">
                                        <Select
                                            style={{ width: '100%' }}
                                            placeholder="Subscription Year"
                                            showSearch
                                            optionFilterProp="label"
                                            allowClear
                                            value={subscriptionYears}
                                            onChange={handleYearChange}
                                        >
                                            <Option value={1}>1 Year</Option>
                                            <Option value={2}>2 Years</Option>
                                            <Option value={3}>3 Years</Option>
                                        </Select>
                                    </div>
                                    <div className="col-md-4 mt-3">
                                        <DatePicker
                                            style={{ width: '100%' }}
                                            placeholder="Subscription Upto"
                                            allowClear
                                            value={subscriptionDate}
                                            onChange={handleDateChange}
                                        />
                                    </div>
                                    <div className="col-md-4 mt-3">
                                        <Input
                                            style={{ width: '100%' }}
                                            placeholder="Updater Name"
                                            value={subscriptionUpdaterName}
                                            onChange={(e) => setSubscriptionUpdaterName(e.target.value.toUpperCase())}
                                            allowClear='true'
                                        />
                                    </div>
                                    <div className="col-md-12 mt-3">
                                        <Button type="primary" block onClick={handleSubmit}>
                                            <b>Update</b>
                                        </Button>
                                    </div>
                                </div>
                            </Paper>
                        </Grid>
                        {/* {ShowReversEntryBTN && ( */}
                            <>
                                <br />
                                <Grid item xs={12} sm={6} md={3}>
                                    <Paper elevation={3} sx={{ p: 3, borderRadius: 4, boxShadow: '0 4px 15px rgba(0,0,0,0.3)' }}>
                                        <div className="row">
                                            <div className="col-md-12 mt-3">
                                                <Button type="primary" block onClick={ReverseAllEntryBTNClick}>
                                                    <b>Reverse All Entry's</b>
                                                </Button>
                                            </div>
                                        </div>
                                    </Paper>
                                </Grid>
                            </>
                        {/* )} */}
                    </div>
                </div>
            </Spin>
        </>
    );
};
