import React, { useEffect, useState } from 'react';
import { Form, Input, Button, Checkbox, Row, Col, Card, Typography, Spin, message } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { Backdrop, CircularProgress } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import bowser from "bowser";
import { BASE_URL } from '../App';
import axios from "axios";
import { browserName, osName, deviceType } from "react-device-detect";
// import { messaging, getToken, onMessage } from "../firebase-config";


const { Title, Text } = Typography;

const LoginPage = () => {
    const navigate = useNavigate();
    const [messageApi, contextHolder] = message.useMessage();
    const [spinning, setSpinning] = useState(false);
    const [loading, setLoading] = useState(false);
    const UserID = localStorage.getItem('UserID');
    const UserLocation = localStorage.getItem('UserLocation');
    const UserName = localStorage.getItem('UserName');
    const rememberMe = localStorage.getItem('rememberMe');

    useEffect(() => {
        if (rememberMe === 'true' && UserID && UserLocation) {
            setLoading(true);
            setTimeout(() => {
                navigate('/Dashboard');
            }, 3000);
        }
    }, [navigate]);

    const RememberMeChange = (e) => {
        if (e.target.checked) {
            localStorage.setItem('rememberMe', 'true');
        }
    };

    const AlertMsg = (type, msg, duration) => {
        messageApi.open({
            type: type,
            content: msg,
            duration: duration,
        });
    };
    // if (!document.fullscreenElement) {
    //     document.documentElement.requestFullscreen().catch((err) => {
    //         console.error("Error attempting to enable full-screen mode:", err);
    //     });
    // }

    const onFinish = async (values) => {
        setSpinning(true);

        try {
            // Get Public IP
            const ipRes = await axios.get("https://api.ipify.org?format=json");

            const data = {
                LoginId: values.username,
                Password: values.password,
                ip_address: ipRes.data.ip,
                browser: browserName,
                os: osName,
                device: deviceType || "Desktop"
            };

            const response = await axios.post(BASE_URL + "/GrsShopLogin", data);

            localStorage.setItem('CompanyName', response.data.CompanyName);
            localStorage.setItem('UserID', response.data.UserID);
            localStorage.setItem('UserLocation', response.data.Location);
            localStorage.setItem('UserName', response.data.Name);
            localStorage.setItem('UserType', response.data.UserType);
            localStorage.setItem('Base', response.data.Base);
            localStorage.setItem('ReOrderList', 0);
            localStorage.setItem('gstType', response.data.gstType);
            localStorage.setItem('Sales_layout', response.data.Sales_layout);

            navigate('/Dashboard');

        } catch (error) {
            AlertMsg(
                "warning",
                error?.response?.data?.message || "Error fetching data",
                2
            );
        } finally {
            setSpinning(false);
        }
    };


    // // // ---------------- WITH FCM TOKEN GENERATOR  ----------------------
    // const onFinish = (values) => {
    //     setSpinning(true);

    //     Notification.requestPermission().then(permission => {
    //         if (permission === "granted") {
    //             getToken(messaging, {
    //                 vapidKey: "BO7Q-xt__4bICcneZM5PsUFQ6n9E-GbG1JxdC_Jg3wpJlkivhHa19qktTym1z_R8mXg1Hw5fl7ezy3rFwr2aLW4",
    //             }).then(currentToken => {
    //                 if (currentToken) {
    //                     // console.log("FCM Token:", currentToken);
    //                     const browser = bowser.getParser(window.navigator.userAgent);
    //                     const data = {
    //                         LoginId: values.username,
    //                         Password: values.password,
    //                         FCMToken: currentToken,
    //                         BrowserName: browser.parsedResult.browser.name,
    //                         OsName: browser.parsedResult.os.name,
    //                     };

    //                     axios.post(BASE_URL + '/GrsShopLogin', data)
    //                         .then(response => {
    //                             localStorage.setItem('CompanyName', response.data.CompanyName);
    //                             localStorage.setItem('UserID', response.data.UserID);
    //                             localStorage.setItem('UserLocation', response.data.Location);
    //                             localStorage.setItem('UserName', response.data.Name);
    //                             localStorage.setItem('UserType', response.data.UserType);
    //                             localStorage.setItem('Base', response.data.Base);
    //                             localStorage.setItem('ReOrderList', 0);
    //                             navigate('/Dashboard');
    //                         })
    //                         .catch(error => {
    //                             AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
    //                         })
    //                         .finally(() => {
    //                             setSpinning(false);
    //                         });
    //                 } else {
    //                     AlertMsg("warning", "No registration token available", 2);
    //                 }
    //             }).catch(err => {
    //                 AlertMsg("warning", err?.message || "Error fetching data", 2);
    //             }).finally(() => {
    //                 setSpinning(false);
    //             });
    //         }
    //     });

    //     onMessage(messaging, (payload) => {
    //         console.log("Message received in foreground: ", payload);
    //         alert(payload.notification.title + ": " + payload.notification.body);
    //     });
    // };


    const css = `
        body {
            margin: 0;
            font-family: 'Poppins', sans-serif;
            height: 100vh;
            background-image: url('https://wallpaperxyz.com/wp-content/uploads/Picture-Website-Wallpaper-FHD-Free-Download-Laptop-Desktop-Macbook-2510-Wallpaperxyz.com-6.jpg');
            background-size: cover;
            background-position: center;
            background-attachment: fixed;
            display: flex;
            justify-content: center;
            align-items: center;
            position: relative;
        }

        .blur-background {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.6);
            backdrop-filter: blur(5px);
            z-index: -1;
        }

        .card {
            border-radius: 20px;
            box-shadow: 0 6px 20px rgba(0, 0, 0, 0.2);
            background: rgba(255, 255, 255, 0.5);
            padding: 10px;
            backdrop-filter: blur(10px);
            transition: transform 0.3s ease-in-out;
        }

        .ant-btn-primary {
            // background: linear-gradient(135deg, #667eea, #764ba2);
            background: '#1677ff';
            border: none;
            font-weight: bold;
        }

        .ant-btn-primary:hover {
            // background: linear-gradient(135deg, #5a67d8, #6b46c1);
            background: '#1677ff';
        }

        .login-title {
            text-align: center;
            color: #333;
        }

        @keyframes infiniteAnimation {
            0% {
                transform: scaleX(1);
            }
            50% {
                transform: scaleX(1.1);
            }
            100% {
                transform: scaleX(1);
            }
        }

        .animated-text {
            display: inline-block;
            animation: infiniteAnimation 2s infinite;
            transform-origin: bottom;
        }

        .ant-btn-default {
            background: rgba(255, 255, 255, 0.25);
            border: 1px solid rgba(255, 255, 255, 0.4);
            color: #fff;
            font-weight: 600;
            transition: all 0.3s ease-in-out;
            border-radius: 12px;
        }

        .ant-btn-default:hover {
            background: rgba(255, 255, 255, 0.45);
            border-color: #667eea;
            color: #667eea;
            transform: translateY(-2px);
        }
    `;

    return (
        <>{contextHolder}
            <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={spinning} >
                <CircularProgress color="inherit" />
            </Backdrop>
            <Row justify="center" align="middle" style={{ height: '100vh' }}>
                <Col>
                    <Card bordered={false} className="card">
                        {loading ? (
                            <>
                                <Title level={2} className="login-title">Welcome Back.!</Title>
                                <Title level={3}><center>{UserName}</center></Title>
                                <Spin size="large" style={{ display: 'block', margin: 'auto' }} />
                            </>

                        ) : (
                            <>
                                <Title level={2} className="login-title">Welcome</Title>
                                <Form name="login" onFinish={onFinish}>
                                    <Form.Item
                                        name="username"
                                        rules={[{ required: true, message: 'Please input your username!' }]}
                                    >
                                        <Input prefix={<UserOutlined />} placeholder="Username" size="large" />
                                    </Form.Item>
                                    <Form.Item
                                        name="password"
                                        rules={[{ required: true, message: 'Please input your password!' }]}
                                    >
                                        <Input.Password prefix={<LockOutlined />} placeholder="Password" size="large" />
                                    </Form.Item>
                                    <Form.Item name="remember" valuePropName="checked" onChange={RememberMeChange}>
                                        <Checkbox>Remember me</Checkbox>
                                    </Form.Item>
                                    <Form.Item>
                                        <Button type="primary" htmlType="submit" block size="large">
                                            Log in
                                        </Button>
                                    </Form.Item>
                                </Form>
                                <center>
                                    <Button
                                        type="default"
                                        block
                                        size="small"
                                        onClick={() => window.location.href = "https://apps.grssuite.com/grsshop/SYM/"}
                                        style={{ marginTop: '10px' }}
                                    >
                                        ← Back to Company Select
                                    </Button>
                                </center>
                                <br />
                                <span className="text-small" style={{ float: 'right', fontSize: '0.75rem', textAlign: 'right', marginRight: '-10px' }}>
                                    <b>
                                        Powered By &nbsp;
                                        <span style={{ cursor: 'pointer' }}>
                                            <a href='https://grsystems.co.in/' target='_blank'>
                                                <i className="animated-text">
                                                    <u style={{ color: '#004aff' }}>GR Systems</u>
                                                </i>
                                            </a>
                                        </span>
                                    </b>
                                </span>
                            </>
                        )}
                    </Card>
                </Col>
            </Row>
            <div className="blur-background"></div>
            <style>{css}</style>
        </>
    );
};

export default LoginPage;
