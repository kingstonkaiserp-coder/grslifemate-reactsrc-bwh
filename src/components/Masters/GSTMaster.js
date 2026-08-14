import React, { useState } from 'react';
import { useNavigate } from "react-router-dom";
import { message, Typography, Card, Switch, Tooltip } from 'antd';
import { Backdrop, CircularProgress } from '@mui/material';
import { CheckCircleTwoTone, CloseCircleTwoTone } from '@ant-design/icons';
import { BASE_URL } from "../../App.js";

const { Title, Text, Paragraph } = Typography;

export default function GSTMaster() {
    const navigate = useNavigate();
    const [spinning, setSpinning] = useState(false);
    const [messageApi, contextHolder] = message.useMessage();

    // Load from localStorage
    const [gstEnabled, setGstEnabled] = useState(
        localStorage.getItem("gstEnabled") === "true"
    );

    // Handle toggle
    const handleToggle = (checked) => {
        setGstEnabled(checked);
        localStorage.setItem("gstEnabled", checked);

        if (checked) {
            messageApi.success("GST Master API Enabled");
        } else {
            messageApi.info("GST Master API Disabled");
        }
    };

    return (
        <>
            {contextHolder}
            <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={spinning}>
                <CircularProgress color="inherit" />
            </Backdrop>
            <br />
            <br />
            {/* Full screen flex center */}
            <center className='mt-5'>
                <Card
                    bordered={true}
                    style={{
                        maxWidth: 500,
                        width: "100%",
                        borderRadius: "12px",
                        boxShadow: "0 6px 18px rgba(0,0,0,0.1)",
                        padding: "20px"
                    }}
                >
                    <Title level={3} style={{ textAlign: "center", marginBottom: "20px" }}>
                        <u>GST Master Settings</u>
                    </Title>

                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div>
                            <Text strong style={{ fontSize: "16px" }}>
                                Enable GST Master API
                            </Text>
                            <br />
                            <Tooltip title={gstEnabled ? "Enabled" : "Disabled"}>
                                <Switch
                                    checked={gstEnabled}
                                    onChange={handleToggle}
                                    checkedChildren={<CheckCircleTwoTone twoToneColor="#52c41a" />}
                                    unCheckedChildren={<CloseCircleTwoTone twoToneColor="#ff4d4f" />}
                                    style={{ backgroundColor: gstEnabled ? "#52c41a" : "#ff4d4f" }}
                                />
                            </Tooltip>
                            <Paragraph type="secondary" style={{ marginTop: "4px", fontSize: "13px" }}>
                                Turn this on to allow GST Master API calls for fetching and syncing data.
                            </Paragraph>
                        </div>


                    </div>
                </Card>
            </center>
        </>
    );
};
