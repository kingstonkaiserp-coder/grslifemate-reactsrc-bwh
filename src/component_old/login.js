// SignUpPage.jsx

import React , { useEffect } from 'react';
import { Row, Col, Form, Input, Button, Typography, Tabs } from 'antd';
import { MailOutlined, LockOutlined, UserOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import 'antd/dist/reset.css';
import LoginImages from '../images/image_log.jpg';
import Logo from '../images/b.png';
import  axios  from 'axios';
import  { BASE_URL }  from '../App'; // Adjust the import path as necessary
import Swal from 'sweetalert2'

const { Title, Text } = Typography;
const { TabPane } = Tabs;

const SignUpPage = () => {
    const navigate = useNavigate();

    const Handlesubmit = (values) => {

       try {

         axios.post(`${BASE_URL}/login_che`, {
              email: values.username,
              password: values.password
            })
            .then((response) => {
                console.log(response.data);
                if (response.data.status === 'success') {
                    localStorage.setItem('id', response.data.data.id);
                    localStorage.setItem('emp_id', response.data.data.emp_id);
                    localStorage.setItem('name', response.data.data.name);
                    localStorage.setItem('email', response.data.data.email);
                    localStorage.setItem('location', response.data.data.location);
                    localStorage.setItem('access_group',response.data.data.access_group);
                    //alert('Login successful');
                    navigate('/dashboard');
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
        } catch (error) {
              //console.error("Login error:", error);
              Swal.fire({
                icon: 'error',
                title: 'Error',
                text: error.message,
              });
       }
     
    }

    useEffect(() => {
            document.title = "Login | St. Mary's Hospital";
    }, []);

  return (
    <div style={{ height: '100vh', background: 'rgb(255 250 249)' }}>
      <Row style={{ height: '100%', width: '100%' }}>
        {/* Left Section */}
        <Col xs={0} md={12} style={{
          background: `url(${LoginImages}) no-repeat center center`,
          backgroundSize: 'cover',
          borderTopLeftRadius: '20px',
          borderTopRightRadius: '20px',
          borderBottomLeftRadius: '20px',
          borderBottomRightRadius: '20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          {/* <div style={{ textAlign: 'center', padding: 30 }}>
            <img
              src={LoginImages}
              alt="Doctor"
              style={{ width: '90%', maxWidth: 400, borderRadius: '20px' }}
            />
            <Title level={4} style={{ color: '#fff', marginTop: 20 }}>My Discounted Labs</Title>
          </div> */}
        </Col>

        {/* Right Section */}
        <Col xs={24} md={12} style={{
          //backgroundColor: '#fff',
          //borderTopRightRadius: '20px',
          borderRadius: '20px',
         // borderBottomRightRadius: '20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 30,
         backgroundColor: 'rgb(255 250 249)'
        }}>
          <div style={{ width: '100%', maxWidth: 350  }}>
            <Tabs defaultActiveKey="1" centered>
              <TabPane tab="Sign In" key="1" style={{ fontSize: '20px', fontWeight: 'bold' }}>
                <Title level={3} style={{ textAlign: 'center', marginBottom: 20 }}>Welcome Back</Title>
                <Form layout="vertical" style={{ marginTop: 20 }} onFinish={Handlesubmit}>
                <Row justify="center">
                  <Col>
                    <img
                      src={Logo}
                      alt="Doctor"
                      style={{ width: '90%', maxWidth: 400, borderRadius: '20px' }}
                    />
                    </Col>
                    </Row>
                  <Form.Item label="Login Name" name="username" style={{ fontSize: '20px', fontWeight: 'bold' }} rules={[{ required: true, message: 'Please enter your login name' }]}>
                    <Input prefix={<UserOutlined />} size="large" variant="underlined" placeholder="Enter your Login Name" />
                  </Form.Item>
                  <Form.Item label="Password" name="password" style={{ fontSize: '20px', fontWeight: 'bold' }} rules={[{ required: true, message: 'Please enter your password' }]}>
                    <Input.Password prefix={<LockOutlined />} size="large" variant="underlined" placeholder="Enter your password" />
                  </Form.Item>
                  <Form.Item>
                    <Button type="success" block style={{ fontSize: '16px', backgroundColor: 'green', color: 'white' }} htmlType="submit">
                      Sign In
                    </Button>
                  </Form.Item>
                </Form>
              </TabPane>
               {/* <TabPane tab="Sign Up" key="2">
                <Form layout="vertical">
                  <Form.Item label="Full Name" name="fullname">
                    <Input prefix={<UserOutlined />} placeholder="Enter full name" />
                  </Form.Item>
                  <Form.Item label="Email" name="email">
                    <Input prefix={<MailOutlined />} placeholder="Enter your email" />
                  </Form.Item>
                  <Form.Item label="Password" name="password">
                    <Input.Password prefix={<LockOutlined />} placeholder="Enter your password" />
                  </Form.Item>
                  <Form.Item>
                    <Button type="primary" block>
                      Sign Up
                    </Button>
                  </Form.Item>
                </Form>
                <Text type="secondary">
                  I have an account? <a href="#">Sign In</a>
                </Text>
              </TabPane> */}
            </Tabs>

            {/* Contact Info */}
            <div style={{ marginTop: 40, textAlign: 'center', fontWeight: 'bold' }}>
              <Text>📞91 9597479054 | 📧 stmarshospitalcbe@gmail.com</Text>
              <div style={{ marginTop: 10 }}>
                <Text>🌐 Instagram | Facebook | Twitter</Text>
              </div>
            </div>
          </div>
        </Col>
      </Row>
    </div>
  );
};

export default SignUpPage;
