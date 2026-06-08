import React , { useRef, useEffect, useState, use } from "react";
import { Row, Col, Form, Input, Button, Typography } from "antd";
import { MailOutlined, LockOutlined, UserOutlined } from "@ant-design/icons";
import "antd/dist/reset.css";
import axios from "axios";
import { BASE_URL } from "../../App";
import { setPageMeta } from "../utils/setPageMeta";
import Swal from "sweetalert2";
import 'bootstrap/dist/css/bootstrap.min.css';
import { Table, Card } from 'react-bootstrap';

function PatientSearch() {
    const [form] = Form.useForm();
    const [datalist, setDatalist] = useState([]);

    useEffect(() => {
           setPageMeta("Patient Search");


          axios.get(`${BASE_URL}/patient_list`)
            .then((response) => {
                console.log(response.data);
                if (response.data.message === 'success') {
                    setDatalist(response.data.data);
                } else {
                    alert('Login failed');
                }
            })
            .catch((error) => {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: error.response.data.message,
                  })
            });

    }, []);

    const onChange = (pagination, filters, sorter, extra) => {
        console.log('params', pagination, filters, sorter, extra);
    };



    return (
        <div>
            <Row>
                <Col xs={0} md={24} sm={24} lg={24} xl={24}>
                    <Form
                        form={form}
                        name="patient_search"
                        layout="vertical"
                        initialValues={{ remember: true }}
                        style={{ maxWidth: 600, margin: "auto"}}
                    >
                        {/* <h2 style={{ textAlign: 'center', fontWeight: 'bold' }}>OP/IP REGISTRATION</h2> */}
                        <Row gutter={20}>
                            <Col xs={0} md={12} sm={12} lg={12} xl={12}>
                                <Form.Item
                                    name="patient_id"
                                    label="Patient ID"
                                    style={{ fontWeight: 'bold' }}
                                    // rules={[{ required: true, message: "Please input your Patient ID!" }]}
                                >
                                    <Input prefix={<UserOutlined />} maxLength={15} size="large" variant="underlined" placeholder="Enter Patient ID (or) Mobile" />
                                </Form.Item>
                            </Col>
                            <Col xs={0} md={12} sm={12} lg={12} xl={12} className="mt-4">
                               <Form.Item>
                                    <Button type="primary" htmlType="submit" style={{ width: "100%" }}>
                                        Search
                                    </Button>
                                </Form.Item>
                            </Col>
                        </Row>
                    </Form>
                </Col>
                <br/>
                <br/>
                <Col xs={0} md={24} sm={24} lg={24} xl={24}>
                   <h5 className="fw-bold mb-4 text-center"><span style={{ fontSize: '40px' }}>🩺</span> Last Registered Patient History</h5>
                   {/* <div className="table-responsive mt-4"> */}
                        {/* <Table  className="table table-hover table-bordered table-striped align-middle text-nowrap">
                            <thead className="table-dark text-center">
                            <tr>
                                {datalist.length > 0 &&
                                Object.keys(datalist[0]).map((key) => (
                                    <th key={key}>{key.replace(/_/g, ' ')}</th>
                                ))}
                            </tr>
                            </thead>
                            <tbody className="text-center">
                            {datalist.map((item, index) => (
                              <tr key={index}>
                                {Object.keys(item).map((key) => (
                                    <td key={key}>{item[key]}</td>
                                ))}
                              </tr>
                            ))}
                         </tbody>
                      </Table> */}
                      <div className="table-responsive">
                        <Table striped bordered hover size="sm" className="mb-0">
                            <thead className="table-success text-center">
                            <tr>
                               {datalist.length > 0 &&
                                Object.keys(datalist[0]).map((key) => (
                                    <th key={key}>{key.replace(/_/g, ' ')}</th>
                                ))}
                            </tr>
                            </thead>
                            <tbody>
                            {datalist.map((item, index) => (
                              <tr key={index}>
                                {Object.keys(item).map((key) => (
                                    <td key={key}>{item[key]}</td>
                                ))}
                              </tr>
                            ))}
                            </tbody>
                        </Table>
                        </div>
                  {/* </div> */}
                </Col>
            </Row>
        </div>
    );
}

export default PatientSearch;