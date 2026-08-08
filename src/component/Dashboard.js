import React , { useEffect } from "react";
import { Row, Col, Form, Input, Button, Typography } from "antd";
import { MailOutlined, LockOutlined, UserOutlined } from "@ant-design/icons";
import "antd/dist/reset.css";
import axios from "axios";
import LoginImages from "../images/image_log.jpg";
import { setPageMeta } from "./utils/setPageMeta";

function Dashboard() {

     useEffect(() => {
       // document.title = "Dashboard | St. Mary's Hospital";
        setPageMeta("Dashboard | St. Mary's Hospital");

     }, []);
    return (
        <div>
            <Row>
                <Col xs={0} md={24}>
                <h1 style={{ textAlign: "center", marginTop: "20px" }}>
                    Welcome to the Dashboard
                </h1>
                </Col>
            </Row>
        </div>
    );
}

export default Dashboard;